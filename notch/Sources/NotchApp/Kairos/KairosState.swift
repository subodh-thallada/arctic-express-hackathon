import Foundation

/// Where Kairos is in its one loop, the same flow the canvas shows: research first and longest,
/// then monitors, a calm watch, a decision with its reason, one video at a time, approval, posted.
enum KairosPhase: String, CaseIterable, Equatable, Sendable {
    case research
    case monitors
    case watching
    case decision
    case generating
    /// A video is ready: the panel opens with its thumbnail and the Approve and Reject pills.
    case ready
    case posted

    /// The older `state` values a server may still send in place of `phase`.
    init?(legacy: String) {
        switch legacy {
            case "watching": self = .watching
            case "generating": self = .generating
            case "ready": self = .ready
            case "posted": self = .posted
            default: return nil
        }
    }

    /// The stop on the dot timeline: generating and ready are both the video's stop.
    var stop: TimelineStop {
        switch self {
            case .research: .research
            case .monitors: .monitors
            case .watching: .watching
            case .decision: .decision
            case .generating, .ready: .video
            case .posted: .posted
        }
    }

    /// When nothing needs the person, the panel slims to one line: logo, headline, a tiny pulse.
    var isSlim: Bool { self == .watching }

    /// The small icon before the muted step line, an SF Symbol.
    var symbol: String {
        switch self {
            case .research: "magnifyingglass"
            case .monitors: "dot.radiowaves.left.and.right"
            case .watching: "eye"
            case .decision: "sparkles"
            case .generating: "film.stack"
            case .ready: "play.rectangle"
            case .posted: "paperplane"
        }
    }
}

/// The six dots of the timeline, left to right.
enum TimelineStop: String, CaseIterable, Equatable, Sendable {
    case research, monitors, watching, decision, video, posted

    var name: String { rawValue.capitalized }

    var symbol: String {
        switch self {
            case .research: "magnifyingglass"
            case .monitors: "scope"
            case .watching: "eye"
            case .decision: "gauge.with.needle"
            case .video: "movieclapper"
            case .posted: "paperplane"
        }
    }
}

/// How a dot sits against the current one: finished filled, current ringed, the rest hollow.
enum StopStatus: Equatable, Sendable {
    case done, current, upcoming
}

struct KairosProgress: Equatable, Sendable {
    var done: Int
    var total: Int

    var fraction: Double { total > 0 ? min(1, max(0, Double(done) / Double(total))) : 0 }
}

/// Why Kairos acts: what happened in the world, how strong the open-web signal is, and the angle.
/// Traction is several sources picking a story up (`signals`), never a view count.
struct KairosReason: Equatable, Sendable {
    enum Kind: String, Sendable {
        /// Something a company did: "Polar shipped usage billing".
        case event
        /// A topic many are talking about: "AI pricing in credits".
        case trend
    }

    var event: String
    var score: Int?
    var angle: String?
    var kind: Kind = .event
    /// Whether it clears the bar for a video. The server decides; absent means it does.
    var passes: Bool = true
    /// How many open-web sources are picking it up.
    var signals: Int?
    /// The score a video needs, shown under the score ring.
    var needs: Int?
}

/// One of the things Kairos works on side by side: a source read, a monitor set, a channel posted.
struct KairosJob: Equatable, Sendable {
    enum State: String, Sendable { case done, active, queued }

    var name: String
    var state: State
}

/// One read of `GET /api/notch/state`. Only `phase` (or the older `state`) is required; the rest
/// fills the panel when the server sends it. The notch speaks in news: the headline is what
/// happened in the world, the sub-line what Kairos is doing about it. With only a phase, the
/// templates below say it.
struct KairosState: Equatable, Sendable {
    var phase: KairosPhase
    /// The headline, as the server words it.
    var sentence: String?
    /// The sub-line, as the server words it.
    var detail: String?
    var title: String?
    var videoId: String?
    var channels: [String]
    /// The source being read right now, such as `creem.io/pricing`.
    var source: String?
    /// The person's company, such as `creem.io`: the tile's mark when nothing else is in the news.
    var company: String?
    var competitors: [String]
    /// Who or what the news is about, such as `Polar`: the tile's mark from the decision on.
    var subject: String?
    /// Who is doing the work right now, such as `Keenable` or `Higgsfield`.
    var agent: String?
    var monitors: Int?
    var topics: Int?
    var pages: Int?
    var findings: Int?
    var reason: KairosReason?
    var progress: KairosProgress?
    var thumbnailURL: URL?
    /// The sources being read or monitors being set, side by side, for the marks top right.
    var jobs: [KairosJob]
    /// The channels the video is live on so far; the rest of `channels` are still uploading.
    var postedTo: [String]
    /// The video's length in seconds.
    var duration: Int?

    static let watching = KairosState(phase: .watching)

    init(
        phase: KairosPhase,
        sentence: String? = nil,
        detail: String? = nil,
        title: String? = nil,
        videoId: String? = nil,
        channels: [String] = [],
        source: String? = nil,
        company: String? = nil,
        competitors: [String] = [],
        subject: String? = nil,
        agent: String? = nil,
        monitors: Int? = nil,
        topics: Int? = nil,
        pages: Int? = nil,
        findings: Int? = nil,
        reason: KairosReason? = nil,
        progress: KairosProgress? = nil,
        thumbnailURL: URL? = nil,
        jobs: [KairosJob] = [],
        postedTo: [String]? = nil,
        duration: Int? = nil
    ) {
        self.phase = phase
        self.sentence = sentence
        self.detail = detail
        self.title = title
        self.videoId = videoId
        self.channels = channels
        self.source = source
        self.company = company
        self.competitors = competitors
        self.subject = subject
        self.agent = agent
        self.monitors = monitors
        self.topics = topics
        self.pages = pages
        self.findings = findings
        self.reason = reason
        self.progress = progress
        self.thumbnailURL = thumbnailURL
        self.jobs = jobs
        self.postedTo = postedTo ?? (phase == .posted ? channels : [])
        self.duration = duration
    }

    func status(of stop: TimelineStop) -> StopStatus {
        let all = TimelineStop.allCases
        let mine = all.firstIndex(of: stop)!
        let current = all.firstIndex(of: phase.stop)!
        if mine == current { return .current }
        return mine < current ? .done : .upcoming
    }

    /// The headline: the server's, else what happened, in at most eight words.
    var headline: String {
        if let sentence { return sentence }
        switch phase {
            case .research:
                return competitors.isEmpty ? "Learning your market" : "Found your competitors: \(Self.list(Array(competitors.prefix(3)), and: ","))"
            case .monitors:
                let names = Array(competitors.prefix(2))
                if names.isEmpty { return monitors.map { "Now watching \($0) sources" } ?? "Now watching your market" }
                guard let topics, topics > 0 else { return "Now watching \(Self.list(names))" }
                return "Now watching \(names.joined(separator: ", ")) and \(topics) topic\(topics == 1 ? "" : "s")"
            case .watching:
                return "All quiet"
            case .decision, .generating:
                guard let reason else { return phase == .decision ? "Something moved" : "Making your video" }
                if reason.kind == .trend { return "“\(reason.event)” is going off" }
                let event = Self.stripped(reason.event)
                if !reason.passes { return "\(event). Not worth a video." }
                return "\(event). It is getting traction."
            case .ready:
                return subject.map { "Your video on \($0) is ready" } ?? "Your video is ready"
            case .posted:
                let live = postedTo.isEmpty ? channels : postedTo
                return live.isEmpty ? "Your video is live" : "Live on \(Self.list(live))"
        }
    }

    /// The sub-line: the server's, else what Kairos is doing about it.
    var stepLine: String {
        if let detail { return detail }
        switch phase {
            case .research:
                return source.map { "Reading \($0)" } ?? "Reading how they talk"
            case .monitors:
                return monitors.map { "\($0) monitors set up" } ?? "Monitors set up"
            case .watching:
                return monitors.map { "Watching \($0) monitors" } ?? "Watching"
            case .decision:
                if reason?.passes == false { return "Below the bar · still watching" }
                if let angle = reason?.angle { return angle }
                let signals = reason?.signals.map { "\($0) sources picking it up · " } ?? ""
                return "\(signals)starting a video"
            case .generating:
                let by = (agent ?? "Higgsfield")
                return progress.map { "Generating with \(by) · \($0.done) of \($0.total)" } ?? "Generating with \(by)"
            case .ready:
                let by = "Made with \(agent ?? "Higgsfield")"
                return duration.map { "\(by) · \($0 / 60):\(String(format: "%02d", $0 % 60))" } ?? by
            case .posted:
                let waiting = channels.filter { !postedTo.contains($0) }
                return waiting.isEmpty ? "Back to watching" : "\(Self.list(waiting)) uploading"
        }
    }

    /// The live counter after the sub-line while researching: "12 pages · 3 findings".
    var counter: String? {
        guard phase == .research else { return nil }
        var parts: [String] = []
        if let pages { parts.append("\(pages) page\(pages == 1 ? "" : "s")") }
        if let findings { parts.append("\(findings) finding\(findings == 1 ? "" : "s")") }
        return parts.isEmpty ? nil : parts.joined(separator: " · ")
    }

    /// Who does the work in this phase, for the small mark beside the sub-line: the server's, else
    /// Keenable for web research and Higgsfield for the video.
    var worker: String? {
        switch phase {
            case .research, .monitors, .watching: return agent ?? "Keenable"
            case .generating, .ready: return agent ?? "Higgsfield"
            case .decision: return subject
            case .posted: return nil
        }
    }

    /// The small caption under the marks top right.
    var caption: String? {
        switch phase {
            case .research:
                // The live counter ticks here, beside the marks of what is being read.
                return counter ?? (jobs.isEmpty ? nil : "\(jobs.filter { $0.state != .done }.count) jobs in parallel")
            case .monitors:
                guard !jobs.isEmpty else { return nil }
                return "\(jobs.filter { $0.state == .done }.count) of \(jobs.count) set"
            case .watching: return "all quiet"
            case .decision: return reason?.needs.map { "needs \($0)" }
            case .posted:
                return channels.isEmpty ? nil : "\(postedTo.count) of \(channels.count)"
            default: return nil
        }
    }

    /// What the big tile shows a mark of: the source being read, the subject of the news, or the
    /// company.
    var tileName: String? {
        switch phase {
            case .research: source ?? company
            case .decision, .generating, .ready: subject ?? company
            default: company
        }
    }

    /// Reads a response body. Nil when it is not that shape, so the caller treats the endpoint as
    /// not answering rather than showing a state nobody sent.
    static func decode(_ data: Data) -> KairosState? {
        guard let wire = try? JSONDecoder().decode(Wire.self, from: data) else { return nil }
        let phase = wire.phase.flatMap(KairosPhase.init(rawValue:)) ?? wire.state.flatMap(KairosPhase.init(legacy:))
        guard let phase else { return nil }
        let progress = wire.progress.flatMap { $0.total > 0 ? KairosProgress(done: $0.done, total: $0.total) : nil }
        var channels = (wire.channels ?? []).compactMap(nonEmpty)
        if channels.isEmpty, let one = wire.channel.flatMap(nonEmpty) { channels = [one] }
        let reason = wire.reason.flatMap { reason in
            reason.event.flatMap(nonEmpty).map {
                KairosReason(
                    event: $0,
                    score: reason.score,
                    angle: reason.angle.flatMap(nonEmpty),
                    kind: reason.kind.flatMap(KairosReason.Kind.init(rawValue:)) ?? .event,
                    passes: reason.passes ?? true,
                    signals: reason.signals.flatMap(positive),
                    needs: reason.needs.flatMap(positive)
                )
            }
        }
        return KairosState(
            phase: phase,
            sentence: wire.sentence.flatMap(nonEmpty),
            detail: wire.detail.flatMap(nonEmpty),
            title: wire.title.flatMap(nonEmpty),
            videoId: wire.videoId.flatMap(nonEmpty),
            channels: channels,
            source: wire.source.flatMap(nonEmpty),
            company: wire.company.flatMap(nonEmpty),
            competitors: (wire.competitors ?? []).compactMap(nonEmpty),
            subject: wire.subject.flatMap(nonEmpty),
            agent: wire.agent.flatMap(nonEmpty),
            monitors: wire.monitors.flatMap(positive),
            topics: wire.topics.flatMap(positive),
            pages: wire.pages.flatMap(positive),
            findings: wire.findings.flatMap { $0 >= 0 ? $0 : nil },
            reason: reason,
            progress: progress,
            thumbnailURL: wire.thumbnailUrl.flatMap(nonEmpty).flatMap(URL.init(string:)),
            jobs: (wire.jobs ?? []).compactMap { job in
                job.name.flatMap(nonEmpty).map { KairosJob(name: $0, state: job.state.flatMap(KairosJob.State.init(rawValue:)) ?? .active) }
            },
            postedTo: wire.postedTo.map { $0.compactMap(nonEmpty) },
            duration: wire.duration.flatMap(positive)
        )
    }

    /// What the notch shows after a choice made here: a rejected video stays quiet until another
    /// is ready, and an approval the server did not take still reads as approved on this Mac.
    func shown(dismissed: String?, approved: String? = nil) -> KairosState {
        guard phase == .ready, let videoId else { return self }
        if videoId == dismissed {
            return KairosState(phase: .watching, company: company, monitors: monitors)
        }
        if videoId == approved {
            var local = self
            local.phase = .posted
            local.sentence = "Approved. It goes live when Kairos answers."
            local.detail = "Approved on this Mac"
            return local
        }
        return self
    }

    private struct Wire: Decodable {
        struct Progress: Decodable {
            var done: Int
            var total: Int
        }

        struct Reason: Decodable {
            var event: String?
            var score: Int?
            var angle: String?
            var kind: String?
            var passes: Bool?
            var signals: Int?
            var needs: Int?
        }

        struct Job: Decodable {
            var name: String?
            var state: String?
        }

        var phase: String?
        var state: String?
        var sentence: String?
        var detail: String?
        var title: String?
        var videoId: String?
        var channel: String?
        var channels: [String]?
        var source: String?
        var company: String?
        var competitors: [String]?
        var subject: String?
        var agent: String?
        var monitors: Int?
        var topics: Int?
        var pages: Int?
        var findings: Int?
        var reason: Reason?
        var progress: Progress?
        var thumbnailUrl: String?
        var jobs: [Job]?
        var postedTo: [String]?
        var duration: Int?
    }

    private static func nonEmpty(_ text: String) -> String? {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        return trimmed.isEmpty ? nil : trimmed
    }

    private static func positive(_ number: Int) -> Int? { number > 0 ? number : nil }

    /// An event without its closing full stop, so the template can add its own sentence.
    private static func stripped(_ text: String) -> String {
        text.hasSuffix(".") ? String(text.dropLast()) : text
    }

    private static func list(_ items: [String], and joiner: String = " and") -> String {
        switch items.count {
            case 0: return ""
            case 1: return items[0]
            default:
                let last = joiner == "," ? ", \(items.last!)" : "\(joiner) \(items.last!)"
                return items.dropLast().joined(separator: ", ") + last
        }
    }
}

/// The bundled brand marks (`Resources/Brands`, sources in its SOURCES.md), found by a name or a
/// domain anywhere in a string: "Polar", "polar.sh/changelog", "LinkedIn".
enum BrandMark {
    static let names: [(match: [String], file: String)] = [
        (["keenable"], "keenable.png"),
        (["higgsfield"], "higgsfield.png"),
        (["creem"], "creem.svg"),
        (["polar"], "polar.png"),
        (["paddle"], "paddle.svg"),
        (["stripe"], "stripe.svg"),
        (["notion"], "notion.svg"),
        (["linkedin"], "linkedin.svg"),
        (["instagram"], "instagram.svg"),
        (["youtube", "youtu.be"], "youtube.svg"),
        (["reddit"], "reddit.svg"),
        (["ycombinator", "hacker news", "hackernews"], "hackernews.svg"),
        (["x.com", "twitter"], "x.svg"),
    ]

    /// The mark's file for `text`, or nil when none is bundled.
    static func file(for text: String) -> String? {
        // A URL's path names other things ("x.com/polar_sh"): only its host says whose mark it is.
        let t = String(text.lowercased().trimmingCharacters(in: .whitespaces).split(separator: "/").first ?? "")
        if t == "x" { return "x.svg" }
        return names.first { entry in entry.match.contains { t.contains($0) } }?.file
    }
}

/// SF Symbols for channels without a bundled mark.
enum KairosGlyph {
    static func channel(_ name: String) -> String {
        let n = name.lowercased()
        if n.contains("tiktok") { return "music.note" }
        if n.contains("linkedin") { return "person.2.fill" }
        if n.contains("instagram") { return "camera.fill" }
        if n.contains("youtube") { return "play.rectangle.fill" }
        if n == "x" || n.contains("twitter") { return "at" }
        return "paperplane.fill"
    }
}

/// The built-in loop the notch plays when no Kairos server answers, so it can be shown alone. One
/// round walks the whole flow in about half a minute, an event that does not make the bar
/// included; Approve or Reject on the ready video moves it on sooner. Rounds alternate between a
/// company's news and a trend. Plainly demo copy, not data from any source.
struct DemoLoop: Equatable, Sendable {
    struct Frame: Equatable, Sendable {
        var phase: KairosPhase
        var source: String? = nil
        var detail: String? = nil
        var pages: Int? = nil
        var findings: Int? = nil
        var namesCompetitors = false
        /// Shows the event that does not make the bar, in place of the round's news.
        var belowBar = false
        var progress: KairosProgress? = nil
        /// The sources read or monitors set side by side, the marks top right.
        var jobs: [KairosJob] = []
        /// How many of the channels are live, once posted.
        var live = 0
        var seconds: TimeInterval
    }

    static let company = "creem.io"
    static let competitors = ["Polar", "Paddle", "Stripe"]
    static let monitors = 5
    static let topics = 3
    static let channels = ["LinkedIn", "X", "YouTube"]
    static let belowBar = KairosReason(event: "Paddle changed its docs", score: 31, passes: false, needs: 80)
    static let duration = 18

    private static func jobs(_ done: [String], _ active: [String]) -> [KairosJob] {
        done.map { KairosJob(name: $0, state: .done) } + active.map { KairosJob(name: $0, state: .active) }
    }

    /// The news of round `round`: Polar's launch, then a trend, in turn.
    static func news(round: Int) -> (reason: KairosReason, subject: String, title: String) {
        round.isMultiple(of: 2)
            ? (KairosReason(event: "Polar shipped usage billing", score: 86, signals: 4, needs: 80), "Polar", "Usage billing, in 30 seconds")
            : (KairosReason(event: "AI pricing in credits", score: 81, kind: .trend, signals: 6, needs: 80), "credit pricing", "Credits are the new seats")
    }

    static let frames: [Frame] = [
        Frame(phase: .research, source: "creem.io/pricing", pages: 4, findings: 0, jobs: jobs([], ["creem.io", "notion.so"]), seconds: 1.5),
        Frame(phase: .research, source: "polar.sh/changelog", pages: 9, findings: 1, jobs: jobs(["creem.io"], ["notion.so", "polar.sh"]), seconds: 1.5),
        Frame(phase: .research, source: "paddle.com/pricing", pages: 13, findings: 3, namesCompetitors: true, jobs: jobs(["notion.so"], ["polar.sh", "paddle.com"]), seconds: 1.5),
        Frame(phase: .research, source: "reddit.com/r/SaaS", detail: "Reading how they talk on Reddit", pages: 18, findings: 4, namesCompetitors: true, jobs: jobs(["paddle.com"], ["stripe.com", "reddit.com"]), seconds: 1.5),
        Frame(phase: .research, source: "x.com/polar_sh", detail: "Reading how they talk on X", pages: 22, findings: 5, namesCompetitors: true, jobs: jobs(["stripe.com"], ["reddit.com", "x.com"]), seconds: 1.5),
        Frame(phase: .monitors, jobs: jobs(["polar.sh", "paddle.com"], ["reddit.com"]), seconds: 2.5),
        Frame(phase: .watching, seconds: 2.5),
        Frame(phase: .decision, belowBar: true, seconds: 3),
        Frame(phase: .watching, seconds: 1.5),
        Frame(phase: .decision, seconds: 3.5),
        Frame(phase: .generating, progress: .init(done: 1, total: 3), seconds: 1.8),
        Frame(phase: .generating, progress: .init(done: 2, total: 3), seconds: 1.8),
        Frame(phase: .generating, progress: .init(done: 3, total: 3), seconds: 1.8),
        Frame(phase: .ready, seconds: 4),
        Frame(phase: .posted, live: 2, seconds: 1.5),
        Frame(phase: .posted, live: 3, seconds: 1.5),
    ]

    static var roundSeconds: TimeInterval { frames.reduce(0) { $0 + $1.seconds } }

    private(set) var index = 0
    private(set) var since: TimeInterval
    private(set) var round = 0

    init(now: TimeInterval) {
        since = now
    }

    var frame: Frame { Self.frames[index] }

    var state: KairosState {
        let phase = frame.phase
        let order = KairosPhase.allCases
        let past = { (later: KairosPhase) in order.firstIndex(of: phase)! >= order.firstIndex(of: later)! }
        let news = Self.news(round: round)
        let named = frame.namesCompetitors || past(.monitors)
        let carriesVideo = past(.generating)
        let reason: KairosReason? = frame.belowBar ? Self.belowBar : (past(.decision) ? news.reason : nil)
        return KairosState(
            phase: phase,
            detail: frame.detail,
            title: carriesVideo ? news.title : nil,
            videoId: carriesVideo ? "demo-\(round)" : nil,
            channels: phase == .posted ? Self.channels : [],
            source: frame.source,
            company: Self.company,
            competitors: named ? Self.competitors : [],
            subject: frame.belowBar ? "Paddle" : (past(.decision) ? news.subject : nil),
            monitors: past(.monitors) ? Self.monitors : nil,
            topics: past(.monitors) ? Self.topics : nil,
            pages: frame.pages,
            findings: frame.findings,
            reason: reason,
            progress: frame.progress,
            jobs: frame.jobs,
            postedTo: phase == .posted ? Array(Self.channels.prefix(frame.live)) : [],
            duration: carriesVideo ? Self.duration : nil
        )
    }

    mutating func tick(now: TimeInterval) {
        guard now - since >= frame.seconds else { return }
        advance(now: now)
    }

    mutating func approve(now: TimeInterval) {
        guard frame.phase == .ready else { return }
        advance(now: now)
    }

    /// A rejected video goes back to watching: only one video at a time, and the next waits for
    /// the next event.
    mutating func reject(now: TimeInterval) {
        guard frame.phase == .ready else { return }
        round += 1
        index = Self.frames.firstIndex { $0.phase == .watching }!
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
