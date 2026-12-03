import Foundation

/// Where Kairos is with the next video, as `GET /api/notch/state` serves it.
enum KairosPhase: String, Equatable, Sendable {
    /// Collapsed, a quiet pulse: Kairos is watching for a trend.
    case watching
    /// Collapsed, working: a video for a trend is being made.
    case generating
    /// Expanded: a video is ready and waits for Approve.
    case ready
    /// A short done beat after the video went out.
    case posted
}

/// One read of `GET /api/notch/state`: `{"state","title","videoId","channel"}`.
struct KairosState: Equatable, Sendable {
    var phase: KairosPhase
    var title: String?
    var videoId: String?
    var channel: String?

    static let watching = KairosState(phase: .watching)

    init(phase: KairosPhase, title: String? = nil, videoId: String? = nil, channel: String? = nil) {
        self.phase = phase
        self.title = title
        self.videoId = videoId
        self.channel = channel
    }

    /// Reads a response body. Nil when it is not that shape, so the caller treats the endpoint as
    /// not answering rather than showing a state nobody sent.
    static func decode(_ data: Data) -> KairosState? {
        guard let wire = try? JSONDecoder().decode(Wire.self, from: data),
            let phase = KairosPhase(rawValue: wire.state)
        else { return nil }
        return KairosState(
            phase: phase,
            title: wire.title.flatMap(Self.nonEmpty),
            videoId: wire.videoId.flatMap(Self.nonEmpty),
            channel: wire.channel.flatMap(Self.nonEmpty)
        )
    }

    /// What the notch shows: a ready video the person rejected here stays quiet until another one
    /// is ready. Reject has no endpoint yet, so the dismissal lives on this Mac only.
    func shown(dismissed: String?) -> KairosState {
        guard phase == .ready, let dismissed, videoId == dismissed else { return self }
        return .watching
    }

    private struct Wire: Decodable {
        var state: String
        var title: String?
        var videoId: String?
        var channel: String?
    }

    private static func nonEmpty(_ text: String) -> String? {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        return trimmed.isEmpty ? nil : trimmed
    }
}

/// The built-in loop the notch plays when no Kairos server answers, so it can be shown alone:
/// watching, generating, ready (held until Approve or Reject), posted, and round again.
struct DemoLoop: Equatable, Sendable {
    /// Seconds each timed phase lasts. Ready has no timer: it waits for the person.
    static let watchingSeconds: TimeInterval = 4
    static let generatingSeconds: TimeInterval = 6
    static let postedSeconds: TimeInterval = 3

    /// Sample trends the loop cycles through; plainly demo copy, not data from any source.
    static let samples: [(title: String, channel: String)] = [
        ("Sauna etiquette for first-timers", "TikTok"),
        ("Helsinki tram lines ranked by view", "Instagram"),
        ("Why everyone is ice swimming this week", "YouTube Shorts"),
    ]

    private(set) var phase: KairosPhase = .watching
    private(set) var since: TimeInterval
    private(set) var round = 0

    init(now: TimeInterval) {
        since = now
    }

    var state: KairosState {
        let sample = Self.samples[round % Self.samples.count]
        switch phase {
            case .watching: return .watching
            case .generating, .ready, .posted:
                return KairosState(phase: phase, title: sample.title, videoId: "demo-\(round)", channel: sample.channel)
        }
    }

    /// Moves on any timed phase whose time is up.
    mutating func tick(now: TimeInterval) {
        let elapsed = now - since
        switch phase {
            case .watching where elapsed >= Self.watchingSeconds: move(to: .generating, now: now)
            case .generating where elapsed >= Self.generatingSeconds: move(to: .ready, now: now)
            case .posted where elapsed >= Self.postedSeconds:
                round += 1
                move(to: .watching, now: now)
            default: break
        }
    }

    mutating func approve(now: TimeInterval) {
        guard phase == .ready else { return }
        move(to: .posted, now: now)
    }

    mutating func reject(now: TimeInterval) {
        guard phase == .ready else { return }
        round += 1
        move(to: .watching, now: now)
    }

    private mutating func move(to next: KairosPhase, now: TimeInterval) {
        phase = next
        since = now
    }
}
