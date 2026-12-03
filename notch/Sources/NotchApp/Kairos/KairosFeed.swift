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

    /// Called when a video turns ready (open the panel) and when it stops being ready (fold it).
    var onReadyChanged: ((Bool) -> Void)?

    private var demo = DemoLoop(now: Date().timeIntervalSinceReferenceDate)
    private var served: KairosState?
    private var dismissed: String?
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

    func approve() {
        guard state.phase == .ready, let videoId = state.videoId, !approving else { return }
        switch source {
            case .demo:
                demo.approve(now: Date().timeIntervalSinceReferenceDate)
                show(demo.state)
            case .live(let port):
                approving = true
                Task {
                    var request = URLRequest(url: URL(string: "http://localhost:\(port)/api/notch/approve")!)
                    request.httpMethod = "POST"
                    request.setValue("application/json", forHTTPHeaderField: "Content-Type")
                    request.httpBody = try? JSONSerialization.data(withJSONObject: ["videoId": videoId])
                    _ = try? await session.data(for: request)
                    // The server moves the state on; the next poll shows it.
                    approving = false
                    poll()
                }
        }
    }

    func reject() {
        guard state.phase == .ready else { return }
        switch source {
            case .demo:
                demo.reject(now: Date().timeIntervalSinceReferenceDate)
                show(demo.state)
            case .live:
                dismissed = state.videoId
                show(served ?? state)
        }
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

    private func show(_ next: KairosState) {
        let shown = next.shown(dismissed: dismissed)
        guard shown != state else { return }
        let wasReady = state.phase == .ready
        state = shown
        let isReady = shown.phase == .ready
        if wasReady != isReady { onReadyChanged?(isReady) }
    }
}
