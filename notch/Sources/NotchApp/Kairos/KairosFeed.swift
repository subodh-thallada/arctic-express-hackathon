import AppKit
import Combine
import Foundation

/// Polls the Kairos server once a second and holds what the notch shows. When no server answers on
/// either port, the built-in `DemoLoop` plays instead, so the notch can be shown on its own.
@MainActor
final class KairosFeed: ObservableObject {
    enum Source: Equatable {
        case live(port: Int)
        case demo
    }

    /// The frontend's dev ports, the Kairos one first.
    static let ports = [3100, 3000]
    static let interval: TimeInterval = 1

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

    /// Called once, with the first state: the panel opens and stays open so what Kairos does can
    /// be watched; watching slims it to one line rather than folding it away.
    var onOpenChanged: ((Bool) -> Void)?

    private var demo = DemoLoop(now: Date().timeIntervalSinceReferenceDate)
    private var served: KairosState?
    private var dismissed: String?
    /// A video approved here that the server did not take: it reads as approved on this Mac.
    private var approvedLocally: String?
    private var lastPort = ports[0]
    private var timer: Timer?
    private let session: URLSession

    init() {
        let configuration = URLSessionConfiguration.ephemeral
        configuration.timeoutIntervalForRequest = 0.8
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

    /// The canvas page on the port that answered last, or the Kairos port.
    var canvasURL: URL {
        URL(string: "http://localhost:\(lastPort)/canvas")!
    }

    /// `POST /api/notch/approve`. A server that does not take it leaves the approval on this Mac,
    /// so the press is never lost to a dead endpoint.
    func approve() {
        guard state.phase == .ready, let videoId = state.videoId, !approving else { return }
        switch source {
            case .demo:
                demo.approve(now: Date().timeIntervalSinceReferenceDate)
                show(demo.state)
            case .live(let port):
                approving = true
                Task {
                    let taken = await Self.post("approve", videoId: videoId, port: port, session: session)
                    if !taken { approvedLocally = videoId }
                    approving = false
                    // The server moves the state on; the next poll shows it.
                    show(served ?? state)
                    poll()
                }
        }
    }

    /// `POST /api/notch/reject`. The video is hidden here at once either way, until another one
    /// is ready.
    func reject() {
        guard state.phase == .ready, let videoId = state.videoId else { return }
        switch source {
            case .demo:
                demo.reject(now: Date().timeIntervalSinceReferenceDate)
                show(demo.state)
            case .live(let port):
                dismissed = videoId
                show(served ?? state)
                let session = session
                Task { _ = await Self.post("reject", videoId: videoId, port: port, session: session) }
        }
    }

    private static func post(_ action: String, videoId: String, port: Int, session: URLSession) async -> Bool {
        guard let url = URL(string: "http://localhost:\(port)/api/notch/\(action)") else { return false }
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        request.httpBody = try? JSONSerialization.data(withJSONObject: ["videoId": videoId])
        guard let (_, response) = try? await session.data(for: request),
            let status = (response as? HTTPURLResponse)?.statusCode
        else { return false }
        return (200..<300).contains(status)
    }

    /// Sends each dropped file to `POST /api/notch/context` as multipart (`file` field). With no
    /// server answering, the demo takes the drop as added. Returns whether the drop is taken.
    func dropContext(_ urls: [URL]) -> Bool {
        let files = urls.filter(\.isFileURL)
        guard !files.isEmpty else { return false }
        let label = files.count == 1 ? files[0].lastPathComponent : "\(files.count) files"
        drop = .sending(label)
        let source = source
        let port = lastPort
        let session = session
        dropTask?.cancel()
        dropTask = Task {
            var ok = true
            if case .live = source {
                for file in files {
                    ok = await Self.upload(file, port: port, session: session) && ok
                }
            }
            drop = ok ? .added(label) : .failed(label)
            try? await Task.sleep(for: .seconds(4))
            if !Task.isCancelled { drop = .idle }
        }
        return true
    }

    private static func upload(_ file: URL, port: Int, session: URLSession) async -> Bool {
        guard let data = try? Data(contentsOf: file),
            let url = URL(string: "http://localhost:\(port)/api/notch/context")
        else { return false }
        let boundary = "kairos-\(UUID().uuidString)"
        let mime = (try? file.resourceValues(forKeys: [.contentTypeKey]).contentType?.preferredMIMEType) ?? nil
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.timeoutInterval = 15
        request.setValue("multipart/form-data; boundary=\(boundary)", forHTTPHeaderField: "Content-Type")
        request.httpBody = ContextUpload.body(
            fileName: file.lastPathComponent,
            mimeType: mime ?? "application/octet-stream",
            data: data,
            boundary: boundary
        )
        guard let (_, response) = try? await session.data(for: request),
            let status = (response as? HTTPURLResponse)?.statusCode
        else { return false }
        return (200..<300).contains(status)
    }

    func openCanvas() {
        NSWorkspace.shared.open(canvasURL)
    }

    private func poll() {
        Task {
            if let (port, read) = await read() {
                lastPort = port
                source = .live(port: port)
                served = read
                show(read)
            } else {
                if source != .demo {
                    source = .demo
                    demo = DemoLoop(now: Date().timeIntervalSinceReferenceDate)
                }
                demo.tick(now: Date().timeIntervalSinceReferenceDate)
                show(demo.state)
            }
        }
    }

    /// The first port that answers with the state's shape, the last good one tried first.
    private func read() async -> (Int, KairosState)? {
        let order = [lastPort] + Self.ports.filter { $0 != lastPort }
        for port in order {
            guard let url = URL(string: "http://localhost:\(port)/api/notch/state"),
                let (data, response) = try? await session.data(from: url),
                (response as? HTTPURLResponse)?.statusCode == 200,
                let state = KairosState.decode(data)
            else { continue }
            return (port, state)
        }
        return nil
    }

    private var opened: Bool?

    private func show(_ next: KairosState) {
        let shown = next.shown(dismissed: dismissed, approved: approvedLocally)
        if shown != state { state = shown }
        if opened == nil {
            opened = true
            onOpenChanged?(true)
        }
    }
}
