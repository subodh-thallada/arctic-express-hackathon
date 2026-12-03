import Foundation

/// Where Kairos is with the next video, as `GET /api/notch/state` serves it.
enum KairosPhase: String, Equatable, Sendable {
    case watching
    case generating
    /// A video is ready: the panel opens with its thumbnail and the approve buttons.
    case ready
    case posted
}

/// Kairos's five steps, left to right in the collapsed notch.
enum KairosStep: String, CaseIterable, Equatable, Sendable {
    case company, intelligence, monitor, generation, distribution

    /// SF Symbols only (the team's note).
    var symbol: String {
        switch self {
            case .company: "building.2.fill"
            case .intelligence: "brain.head.profile"
            case .monitor: "dot.radiowaves.left.and.right"
            case .generation: "film.stack.fill"
            case .distribution: "paperplane.fill"
        }
    }

    var name: String { rawValue.capitalized }
}

/// How a step sits against the active one.
enum StepStatus: Equatable, Sendable {
    case done, active, upcoming
}

struct KairosProgress: Equatable, Sendable {
    var done: Int
    var total: Int

    var fraction: Double { total > 0 ? min(1, max(0, Double(done) / Double(total))) : 0 }
}

/// One read of `GET /api/notch/state`. Only `state` is required; the rest fills the live view
/// when the server sends it, and is derived from `state` when it does not.
struct KairosState: Equatable, Sendable {
    var phase: KairosPhase
    var title: String?
    var videoId: String?
    var channel: String?
    var step: KairosStep
    var lines: [KairosStep: String]
    /// The source being read right now, such as `notion.com`.
    var source: String?
    var progress: KairosProgress?
    var thumbnailURL: URL?

    static let watching = KairosState(phase: .watching)

    init(
        phase: KairosPhase,
        title: String? = nil,
        videoId: String? = nil,
        channel: String? = nil,
        step: KairosStep? = nil,
        lines: [KairosStep: String] = [:],
        source: String? = nil,
        progress: KairosProgress? = nil,
        thumbnailURL: URL? = nil
    ) {
        self.phase = phase
        self.title = title
        self.videoId = videoId
        self.channel = channel
        self.step = step ?? Self.step(for: phase)
        self.lines = lines
        self.source = source
        self.progress = progress
        self.thumbnailURL = thumbnailURL
    }

    /// The step a bare `state` points at, for a server that sends no `step`.
    static func step(for phase: KairosPhase) -> KairosStep {
        switch phase {
            case .watching: .monitor
            case .generating, .ready: .generation
            case .posted: .distribution
        }
    }

    func status(of step: KairosStep) -> StepStatus {
        let all = KairosStep.allCases
        let mine = all.firstIndex(of: step)!
        let active = all.firstIndex(of: self.step)!
        if mine == active { return phase == .posted ? .done : .active }
        return mine < active ? .done : .upcoming
    }

    /// The step's one short line: the server's, else what the state alone says, else nil.
    func line(for step: KairosStep) -> String? {
        if let line = lines[step] { return line }
        switch step {
            case .company: return nil
            case .intelligence: return title
            case .monitor: return self.step == .monitor ? "watching" : nil
            case .generation:
                switch phase {
                    case .generating:
                        if let progress { return "generating \(progress.done) of \(progress.total)" }
                        return "generating"
                    case .ready: return "video ready"
                    default: return nil
                }
            case .distribution:
                guard phase == .posted else { return nil }
                return channel.map { "posted to \($0)" } ?? "posted"
        }
    }

    /// Reads a response body. Nil when it is not that shape, so the caller treats the endpoint as
    /// not answering rather than showing a state nobody sent.
    static func decode(_ data: Data) -> KairosState? {
        guard let wire = try? JSONDecoder().decode(Wire.self, from: data),
            let phase = KairosPhase(rawValue: wire.state)
        else { return nil }
        var lines: [KairosStep: String] = [:]
        for (key, value) in wire.lines ?? [:] {
            if let step = KairosStep(rawValue: key), let text = nonEmpty(value) { lines[step] = text }
        }
        let progress = wire.progress.flatMap { $0.total > 0 ? KairosProgress(done: $0.done, total: $0.total) : nil }
        return KairosState(
            phase: phase,
            title: wire.title.flatMap(nonEmpty),
            videoId: wire.videoId.flatMap(nonEmpty),
            channel: wire.channel.flatMap(nonEmpty),
            step: wire.step.flatMap(KairosStep.init(rawValue:)),
            lines: lines,
            source: wire.source.flatMap(nonEmpty),
            progress: progress,
            thumbnailURL: wire.thumbnailUrl.flatMap(nonEmpty).flatMap(URL.init(string:))
        )
    }

    /// What the notch shows: a ready video the person rejected here stays quiet until another one
    /// is ready. Reject has no endpoint yet, so the dismissal lives on this Mac only.
    func shown(dismissed: String?) -> KairosState {
        guard phase == .ready, let dismissed, videoId == dismissed else { return self }
        return KairosState(phase: .watching, lines: lines.filter { $0.key != .generation })
    }

    private struct Wire: Decodable {
        struct Progress: Decodable {
            var done: Int
            var total: Int
        }

        var state: String
        var title: String?
        var videoId: String?
        var channel: String?
        var step: String?
        var lines: [String: String]?
        var source: String?
        var progress: Progress?
        var thumbnailUrl: String?
    }

    private static func nonEmpty(_ text: String) -> String? {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        return trimmed.isEmpty ? nil : trimmed
    }
}

/// SF Symbols for sources and channels. There are no brand marks in SF Symbols, so each gets the
/// nearest plain glyph.
enum KairosGlyph {
    static func source(_ domain: String) -> String {
        let d = domain.lowercased()
        if d.contains("notion") { return "doc.text.fill" }
        if d.contains("linkedin") { return "person.2.fill" }
        if d.contains("youtube") { return "play.rectangle.fill" }
        if d.contains("reddit") { return "bubble.left.and.bubble.right.fill" }
        if d.contains("x.com") || d.contains("twitter") { return "at" }
        if d.contains("news") || d.contains("yle") || d.contains("hs.fi") { return "newspaper.fill" }
        return "globe"
    }

    static func channel(_ name: String) -> String {
        let n = name.lowercased()
        if n.contains("linkedin") { return "person.2.fill" }
        if n.contains("tiktok") { return "music.note" }
        if n.contains("instagram") { return "camera.fill" }
        if n.contains("youtube") { return "play.rectangle.fill" }
        if n.contains("x") || n.contains("twitter") { return "at" }
        return "paperplane.fill"
    }
}

/// The built-in loop the notch plays when no Kairos server answers, so it can be shown alone. It
/// walks the five steps, holds at a ready video until Approve or Reject, posts, and goes round.
struct DemoLoop: Equatable, Sendable {
    struct Frame: Equatable, Sendable {
        var phase: KairosPhase
        var step: KairosStep
        var line: String
        var source: String?
        var progress: KairosProgress?
        /// Seconds the frame lasts; nil waits for the person.
        var seconds: TimeInterval?
    }

    /// Plainly demo copy, not data from any source.
    static let title = "Sauna etiquette for first-timers"
    static let channel = "LinkedIn"

    static let frames: [Frame] = [
        Frame(phase: .watching, step: .company, line: "reading notion.com", source: "notion.com", seconds: 2),
        Frame(phase: .watching, step: .company, line: "reading linkedin.com", source: "linkedin.com", seconds: 2),
        Frame(phase: .watching, step: .intelligence, line: "trend 84", seconds: 2.5),
        Frame(phase: .watching, step: .monitor, line: "watching 12 sources", seconds: 2.5),
        Frame(phase: .generating, step: .generation, line: "generating 1 of 3", progress: .init(done: 1, total: 3), seconds: 2),
        Frame(phase: .generating, step: .generation, line: "generating 2 of 3", progress: .init(done: 2, total: 3), seconds: 2),
        Frame(phase: .generating, step: .generation, line: "generating 3 of 3", progress: .init(done: 3, total: 3), seconds: 2),
        Frame(phase: .ready, step: .generation, line: "video ready", seconds: nil),
        Frame(phase: .posted, step: .distribution, line: "posted to \(channel)", seconds: 3),
    ]

    private(set) var index = 0
    private(set) var since: TimeInterval
    private(set) var round = 0

    init(now: TimeInterval) {
        since = now
    }

    var frame: Frame { Self.frames[index] }

    var state: KairosState {
        // Each step keeps the last line it showed, so the open panel reads as a log of this round.
        var lines: [KairosStep: String] = [:]
        for earlier in Self.frames[...index] { lines[earlier.step] = earlier.line }
        let carriesVideo = frame.phase != .watching
        return KairosState(
            phase: frame.phase,
            title: lines[.intelligence] == nil ? nil : Self.title,
            videoId: carriesVideo ? "demo-\(round)" : nil,
            channel: carriesVideo ? Self.channel : nil,
            step: frame.step,
            lines: lines,
            source: frame.source,
            progress: frame.progress
        )
    }

    mutating func tick(now: TimeInterval) {
        guard let seconds = frame.seconds, now - since >= seconds else { return }
        advance(now: now)
    }

    mutating func approve(now: TimeInterval) {
        guard frame.phase == .ready else { return }
        advance(now: now)
    }

    mutating func reject(now: TimeInterval) {
        guard frame.phase == .ready else { return }
        round += 1
        index = 0
        since = now
    }

    private mutating func advance(now: TimeInterval) {
        index += 1
        if index == Self.frames.count {
            index = 0
            round += 1
        }
        since = now
    }
}

/// The body of `POST /api/notch/context`: multipart/form-data with the dropped file in a `file`
/// field.
enum ContextUpload {
    static func body(fileName: String, mimeType: String, data: Data, boundary: String) -> Data {
        let safeName = fileName.replacingOccurrences(of: "\"", with: "'")
        var body = Data()
        body.append(Data("--\(boundary)\r\n".utf8))
        body.append(Data("Content-Disposition: form-data; name=\"file\"; filename=\"\(safeName)\"\r\n".utf8))
        body.append(Data("Content-Type: \(mimeType)\r\n\r\n".utf8))
        body.append(data)
        body.append(Data("\r\n--\(boundary)--\r\n".utf8))
        return body
    }
}
