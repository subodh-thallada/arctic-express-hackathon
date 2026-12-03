import AppKit
import Combine
import Foundation

/// Polls the frontend (the source of truth) every 700 ms and holds what the notch shows. When the
/// frontend does not answer, the built-in `DemoLoop` plays instead, with nothing on the panel saying
/// so. Every press (a yes, a no, a take-down) posts to the frontend's `/api/notch/*` routes (README "Endpoints").
@MainActor
final class KairosFeed: ObservableObject {
    enum Source: Equatable {
        case live(URL)
        case demo
    }

    /// The frontend's base URL: `KAIROS_FRONTEND_URL`, else the Kairos dev server.
    static let base: URL = {
        if let text = ProcessInfo.processInfo.environment["KAIROS_FRONTEND_URL"], let url = URL(string: text) { return url }
        return URL(string: "http://localhost:3100")!
    }()

    static let interval: TimeInterval = 0.7

    @Published private(set) var state: KairosState = .watching
    @Published private(set) var source: Source = .demo
    @Published private(set) var approving = false

    /// Called on the first state and on every new moment after it (a new phase or `seq`): true
    /// opens the panel, which happens only for a yes it needs and for a post (`KairosState.quiet`,
    /// D-017); false folds it. A post folds again after `postSeconds`.
    var onPresence: ((Bool) -> Void)?

    static let postSeconds: TimeInterval = 6
    private var foldTask: Task<Void, Never>?

    private var demo = DemoLoop(now: Date().timeIntervalSinceReferenceDate, script: .fromEnvironment)
    private var served: KairosState?
    private var dismissed: String?
    /// A video approved here that the server did not take: it reads as approved on this Mac.
    private var approvedLocally: String?
    private var timer: Timer?
    private var polling = false
    private var misses = 0
    static let missesBeforeDemo = 3
    private let session: URLSession

    init() {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.timeoutIntervalForRequest = 0.6
        session = URLSession(configuration: configuration)
    }

    func start() {
        guard timer == nil else { return }
        poll()
        let timer = Timer(timeInterval: Self.interval, repeats: true) { [weak self] _ in
            MainActor.assumeIsolated { self?.poll() }
        }
        RunLoop.main.add(timer, forMode: .common)
        self.timer = timer
    }

    var canvasURL: URL { Self.base.appending(path: "canvas") }

    func openCanvas() {
        NSWorkspace.shared.open(canvasURL)
    }

    // MARK: Presses

    /// `POST /api/notch/takedown {videoId}`: Take down, on Yolo's post notification.
    func takeDown() {
        guard state.phase == .posted, let videoId = state.videoId else { return }
        switch source {
            case .demo:
                demo.takeDown(now: Date().timeIntervalSinceReferenceDate)
                show(demo.state)
            case .live(let base):
                Task {
                    _ = await post(base, "takedown", ["videoId": videoId])
                    poll()
                }
        }
    }

    /// `POST /api/notch/make {eventId}`: Make a video on the decision. Nothing is made unasked.
    func makeVideo() { decide("make") }

    /// `POST /api/notch/skip {eventId}`: Skip on the decision. Back to watching.
    func skipEvent() { decide("skip") }

    private func decide(_ action: String) {
        guard state.phase == .decision else { return }
        switch source {
            case .demo:
                let now = Date().timeIntervalSinceReferenceDate
                if action == "make" { demo.make(now: now) } else { demo.skipEvent(now: now) }
                show(demo.state)
            case .live(let base):
                let id = state.reason?.id ?? ""
                Task {
                    _ = await post(base, action, ["eventId": id])
                    poll()
                }
        }
    }

    /// The presenter's Simulate control: `POST /api/notch/simulate {kind}`, one of event (something
    /// happens that clears the bar), next (the next stop now) and restart. The built-in demo takes
    /// the same three.
    func simulate(_ kind: String) {
        switch source {
            case .demo:
                let now = Date().timeIntervalSinceReferenceDate
                switch kind {
                    case "event": demo.event(now: now)
                    case "restart": demo.restart(now: now)
                    default: demo.next(now: now)
                }
                show(demo.state)
            case .live(let base):
                Task {
                    _ = await post(base, "simulate", ["kind": kind])
                    poll()
                }
        }
    }

    /// Whether the presenter's controls show: in the built-in demo, or when the server says demo.
    var presenting: Bool { source == .demo || state.demo }

    /// `POST /api/notch/approve {videoId}`. A server that does not take it leaves the approval on
    /// this Mac, so the press is never lost to a dead endpoint.
    func approve() {
        guard state.phase == .ready, let videoId = state.videoId, !approving else { return }
        switch source {
            case .demo:
                demo.approve(now: Date().timeIntervalSinceReferenceDate)
                show(demo.state)
            case .live(let base):
                approving = true
                Task {
                    let taken = await post(base, "approve", ["videoId": videoId])
                    if !taken { approvedLocally = videoId }
                    approving = false
                    show(served ?? state)
                    poll()
                }
        }
    }

    /// `POST /api/notch/reject {videoId, reason}`. The video is hidden here at once either way.
    func reject(reason: String? = nil) {
        guard state.phase == .ready, let videoId = state.videoId else { return }
        switch source {
            case .demo:
                demo.reject(now: Date().timeIntervalSinceReferenceDate)
                show(demo.state)
            case .live(let base):
                dismissed = videoId
                show(served ?? state)
                var body = ["videoId": videoId]
                if let reason { body["reason"] = reason }
                let payload = body
                Task { _ = await post(base, "reject", payload) }
        }
    }

    private func post(_ base: URL, _ action: String, _ body: [String: String]) async -> Bool {
        await post(base, action, json: (try? JSONSerialization.data(withJSONObject: body)) ?? Data())
    }

    private func post(_ base: URL, _ action: String, json body: Data) async -> Bool {
        var request = URLRequest(url: base.appending(path: "api/notch/\(action)"))
        request.httpMethod = "POST"
        request.timeoutInterval = 15
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = body
        guard let (_, response) = try? await session.data(for: request),
            let status = (response as? HTTPURLResponse)?.statusCode
        else { return false }
        return (200..<300).contains(status)
    }

    // MARK: Polling

    private func poll() {
        guard !polling else { return }
        polling = true
        Task {
            defer { polling = false }
            if let read = await read() {
                misses = 0
                source = .live(Self.base)
                served = read
                show(read)
            } else {
                misses += 1
                // One slow or odd answer mid-flow keeps the last state; only a frontend that is
                // gone for about two seconds hands over to the built-in demo.
                if source != .demo, misses < Self.missesBeforeDemo { return }
                if source != .demo {
                    source = .demo
                    demo = DemoLoop(now: Date().timeIntervalSinceReferenceDate, script: .fromEnvironment)
                }
                demo.tick(now: Date().timeIntervalSinceReferenceDate)
                show(demo.state)
            }
        }
    }

    private func read() async -> KairosState? {
        let url = Self.base.appending(path: "api/notch/state")
        guard let (data, response) = try? await session.data(from: url),
            (response as? HTTPURLResponse)?.statusCode == 200
        else { return nil }
        return KairosState.decode(data)
    }

    private var shownOnce = false

    private func show(_ next: KairosState) {
        let shown = next.shown(dismissed: dismissed, approved: approvedLocally)
        let moment = !shownOnce || shown.phase != state.phase || shown.seq != state.seq || shown.mode != state.mode
        shownOnce = true
        if shown != state { state = shown }
        guard moment else { return }
        foldTask?.cancel()
        onPresence?(!shown.quiet)
        if shown.phase == .posted {
            foldTask = Task {
                try? await Task.sleep(for: .seconds(Self.postSeconds))
                if !Task.isCancelled { onPresence?(false) }
            }
        }
    }
}
