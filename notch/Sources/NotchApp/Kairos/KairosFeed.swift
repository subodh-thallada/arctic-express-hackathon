import AppKit
import Combine
import Foundation
import PDFKit

/// Polls the frontend (the source of truth) every 700 ms and holds what the notch shows. When the
/// frontend does not answer, the built-in `DemoLoop` plays instead, with nothing on the panel saying
/// so. Every press posts to the frontend's `/api/notch/*` routes (README "Endpoints").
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
    @Published private(set) var drop: DropStatus = .idle

    enum DropStatus: Equatable {
        case idle
        case sending(String)
        case added(String)
        case failed(String)
    }

    private var dropTask: Task<Void, Never>?

    /// Called on the first state and on every new moment after it (a new phase or `seq`): true
    /// opens the panel, so what Kairos does can be watched (watching slims it to one line); false
    /// folds it. Yolo folds it while it works and opens it only for a post, for `yoloPostSeconds`.
    var onPresence: ((Bool) -> Void)?

    static let yoloPostSeconds: TimeInterval = 6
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

    /// `POST /api/notch/start {url}`: the website pasted into the idle panel.
    func startKairos(website: String) {
        let url = website.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !url.isEmpty else { return }
        switch source {
            case .demo:
                // The site picks the demo's script when it names one; otherwise the launch's.
                let named = url.lowercased().contains("keenable") ? DemoScript.keenable
                    : url.lowercased().contains("creem") ? DemoScript.creem : DemoScript.fromEnvironment
                let now = Date().timeIntervalSinceReferenceDate
                let mode = demo.mode
                demo = DemoLoop(now: now, script: named)
                demo.setMode(mode)
                demo.start(now: now)
                show(demo.state)
            case .live(let base):
                Task {
                    _ = await post(base, "start", ["url": url])
                    poll()
                }
        }
    }

    /// `POST /api/notch/channels {picked: [{name, perWeek}]}`: Done on "Where, and how often?".
    func pickChannels(_ picked: [(name: String, perWeek: Int)]) {
        guard state.phase == .askChannels, !picked.isEmpty else { return }
        switch source {
            case .demo:
                demo.pick(picked, now: Date().timeIntervalSinceReferenceDate)
                show(demo.state)
            case .live(let base):
                let list = picked.map { ["name": $0.name, "perWeek": $0.perWeek] as [String: Any] }
                let body = (try? JSONSerialization.data(withJSONObject: ["picked": list])) ?? Data()
                Task {
                    _ = await post(base, "channels", json: body)
                    poll()
                }
        }
    }

    /// `POST /api/notch/mode {mode}`: the Review | Yolo toggle, kept in step with the canvas.
    func setMode(_ mode: KairosMode) {
        guard mode != state.mode else { return }
        switch source {
            case .demo:
                demo.setMode(mode)
                show(demo.state)
            case .live(let base):
                Task {
                    _ = await post(base, "mode", ["mode": mode.rawValue])
                    poll()
                }
        }
    }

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

    /// `POST /api/notch/continue`: Skip on the context question, or its wait running out.
    func proceed() {
        guard state.phase == .askContext else { return }
        switch source {
            case .demo:
                demo.proceed(now: Date().timeIntervalSinceReferenceDate)
                show(demo.state)
            case .live(let base):
                Task {
                    _ = await post(base, "continue", [:])
                    poll()
                }
        }
    }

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

    /// A drop on the notch. Idle, a dragged web address starts Kairos; otherwise each file goes to
    /// `POST /api/notch/context {name, text}`, and on the context question the flow then goes on.
    /// With no server answering, the demo takes the drop. Returns whether the drop is taken.
    func dropContext(_ urls: [URL]) -> Bool {
        if state.phase == .idle, let web = urls.first(where: { $0.scheme == "http" || $0.scheme == "https" }) {
            startKairos(website: web.absoluteString)
            return true
        }
        let files = urls.filter(\.isFileURL)
        guard !files.isEmpty else { return false }
        let label = files.count == 1 ? files[0].lastPathComponent : "\(files.count) files"
        drop = .sending(label)
        let source = source
        let asking = state.phase == .askContext
        dropTask?.cancel()
        dropTask = Task {
            var ok = true
            if case .live(let base) = source {
                for file in files {
                    guard let text = Self.text(of: file) else {
                        ok = false
                        continue
                    }
                    ok = await post(base, "context", ["name": file.lastPathComponent, "text": text]) && ok
                }
            }
            drop = ok ? .added(label) : .failed(label)
            if ok, asking { proceed() }
            try? await Task.sleep(for: .seconds(4))
            if !Task.isCancelled { drop = .idle }
        }
        return true
    }

    /// A dropped file as text: plain text as it is, a PDF's text; nil for anything else.
    nonisolated static func text(of file: URL) -> String? {
        if file.pathExtension.lowercased() == "pdf" {
            return PDFDocument(url: file)?.string.flatMap { $0.isEmpty ? nil : $0 }
        }
        guard let data = try? Data(contentsOf: file), data.count <= 2_000_000 else { return nil }
        return String(data: data, encoding: .utf8)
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
        if shown.yolo, shown.phase == .posted {
            foldTask = Task {
                try? await Task.sleep(for: .seconds(Self.yoloPostSeconds))
                if !Task.isCancelled { onPresence?(false) }
            }
        }
    }
}
