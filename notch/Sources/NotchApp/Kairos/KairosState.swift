import Foundation

/// Where Kairos is in its one loop, the same flow the canvas shows: research first and longest,
/// then monitors, a calm watch, a decision with its reason, one video at a time, approval, posted.
enum KairosPhase: String, CaseIterable, Equatable, Sendable {
    /// Nothing started: the panel asks for the website.
    case idle
    /// Right after the website, while research already runs: where should the videos go?
    case askChannels = "ask_channels"
    case research
    /// The insights are in: one question, any file to add, then Kairos goes on by itself.
    case askContext = "ask_context"
    case monitors
    case watching
    case decision
    case generating
    /// A video is ready: the panel opens with its thumbnail and the Approve and Reject pills.
    case ready
    case posted

    /// The stop on the dot timeline: generating and ready are both the video's stop.
    var stop: TimelineStop {
        switch self {
            case .idle, .askChannels, .research, .askContext: .research
            case .monitors: .monitors
            case .watching: .watching
            case .decision: .decision
            case .generating, .ready: .video
            case .posted: .posted
        }
    }

    /// The questions only the website asks: the site, the channels, a file. The notch takes no
    /// input (team, 2026-12-03, D-017); in these it points at the website.
    var asksOnWebsite: Bool { self == .idle || self == .askChannels || self == .askContext }

    /// When nothing here needs the person, the panel slims to one line: logo, headline, a tiny pulse.
    var isSlim: Bool { self == .watching || asksOnWebsite }

    /// The small icon before the muted step line, an SF Symbol.
    var symbol: String {
        switch self {
            case .idle: "globe"
            case .askChannels: "paperplane.circle"
            case .research: "magnifyingglass"
            case .askContext: "doc.badge.plus"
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
    /// Why it might blow up, in three short lines.
    var why: [String] = []
    /// The event's id, for Make a video and Skip.
    var id: String? = nil
}

/// The video Keenable found that the new one is modelled on: shown at the decision, handed to
/// Higgsfield while generating (team, 2026-12-03).
struct KairosReference: Equatable, Sendable {
    var thumbURL: URL?
    /// Where it was posted: LinkedIn, Instagram, TikTok.
    var source: String?
    var sourceLogo: URL?
    /// "412k", as the server gives it, or a count shortened here.
    var views: String?
    var age: String?
    /// "founder to camera, 18s".
    var format: String?
    var url: URL?

    /// "Found by Keenable · 412k views · 2 days".
    var foundLine: String {
        var parts = ["Found by Keenable"]
        if let views { parts.append("\(views) views") }
        if let age { parts.append(age) }
        return parts.joined(separator: " · ")
    }
}

/// Review or Yolo (the canvas calls it Autopilot), switched on the notch or the canvas and kept in
/// step through `POST /api/notch/mode`. Review waits for the click at every button; Yolo asks
/// nothing and speaks up only once something is posted (team, 2026-12-03).
enum KairosMode: String, Equatable, Sendable {
    case review
    case autopilot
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
    /// The channels picked at the start; posting goes to these, and nothing is asked later.
    var picked: [String]
    /// Posts a week each picked channel takes, and how many it has had this week: a real limit.
    var perWeek: [String: Int]
    var usedThisWeek: [String: Int]
    /// The connected account on each channel, by channel: "@creem_io".
    var handles: [String: String]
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
    /// Review waits at every button; Yolo shows none before posting.
    var mode: KairosMode
    /// The server's change counter: a new value is a new moment to animate.
    var seq: Int?
    /// The server's live counter, such as "12 pages · 3 findings".
    var counterText: String?
    /// Logos the server links, by the name or domain they belong to, for marks not bundled here.
    var logos: [String: URL]
    /// A demo run: the presenter's Simulate control shows.
    var demo: Bool
    var reference: KairosReference?

    static let watching = KairosState(phase: .watching)

    init(
        phase: KairosPhase,
        sentence: String? = nil,
        detail: String? = nil,
        title: String? = nil,
        videoId: String? = nil,
        channels: [String] = [],
        picked: [String] = [],
        perWeek: [String: Int] = [:],
        usedThisWeek: [String: Int] = [:],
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
        duration: Int? = nil,
        mode: KairosMode = .review,
        seq: Int? = nil,
        counterText: String? = nil,
        logos: [String: URL] = [:],
        demo: Bool = false,
        reference: KairosReference? = nil,
        handles: [String: String] = [:]
    ) {
        self.phase = phase
        self.sentence = sentence
        self.detail = detail
        self.title = title
        self.videoId = videoId
        self.channels = channels
        self.picked = picked
        self.perWeek = perWeek
        self.usedThisWeek = usedThisWeek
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
        self.mode = mode
        self.seq = seq
        self.counterText = counterText
        self.logos = logos
        self.demo = demo
        self.reference = reference
        self.handles = handles
    }

    /// The logo the server linked for `name`, when no mark is bundled for it.
    func logoURL(for name: String) -> URL? {
        logos[name] ?? logos[name.lowercased()]
    }

    func status(of stop: TimelineStop) -> StopStatus {
        if phase == .idle { return .upcoming }
        let all = TimelineStop.allCases
        let mine = all.firstIndex(of: stop)!
        let current = all.firstIndex(of: phase.stop)!
        if mine == current { return .current }
        return mine < current ? .done : .upcoming
    }

    /// The headline: the server's, else what happened, in at most eight words.
    var headline: String {
        // The server's words in these are the website's own question, which the notch cannot take.
        if let sentence, !phase.asksOnWebsite { return sentence }
        switch phase {
            case .idle:
                return "Start on the website"
            case .askChannels:
                return "Pick your channels on the website"
            case .askContext:
                return "Add a file on the website"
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
                // The question is the decision's; once making, the news alone leaves room for the
                // hand-over beside it.
                return phase == .decision ? "\(event). This might blow up." : event
            case .ready:
                return subject.map { "Your video on \($0) is ready" } ?? "Your video is ready"
            case .posted:
                if yolo, let what = reason?.event ?? title { return "Posted: \(Self.stripped(what))" }
                let live = postedTo.isEmpty ? channels : postedTo
                return live.isEmpty ? "Your video is live" : "Live on \(Self.list(live))"
        }
    }

    var yolo: Bool { mode == .autopilot }

    /// The picked channels a found event's video goes to: those with a post left this week.
    var goesTo: [String] { picked.filter { (usedThisWeek[$0] ?? 0) < (perWeek[$0] ?? 1) } }

    /// The picked channels that used this week's posts: "next week".
    var nextWeek: [String] { picked.filter { !goesTo.contains($0) } }

    /// The panel opens by itself only for a yes it needs (Review: a decision, a ready video) and
    /// for a post; everything else stays folded (D-017). Yolo needs no yes, so only a post opens it.
    var quiet: Bool {
        switch phase {
            case .posted: false
            case .decision, .ready: yolo
            default: true
        }
    }

    /// The video's length as "0:18".
    var length: String? { duration.map { "\($0 / 60):\(String(format: "%02d", $0 % 60))" } }

    /// The sub-line: the server's, else what Kairos is doing about it.
    var stepLine: String {
        if phase.asksOnWebsite { return "The notch opens when a video needs your yes" }
        if let detail { return detail }
        switch phase {
            case .idle, .askChannels, .askContext:
                return ""
            case .research:
                return source.map { "Reading \($0)" } ?? "Reading how they talk"
            case .monitors:
                return monitors.map { "\($0) monitors set up" } ?? "Monitors set up"
            case .watching:
                return monitors.map { "Watching \($0) monitors" } ?? "Watching"
            case .decision:
                if let score = reason?.score {
                    return "Confidence \(score)%" + (reason?.needs.map { " · needs \($0)" } ?? "")
                }
                return reason?.angle ?? "Starting a video"
            case .generating:
                let by = (agent ?? "Higgsfield")
                return progress.map { "Generating with \(by) · \($0.done) of \($0.total)" } ?? "Generating with \(by)"
            case .ready:
                let by = "Made with \(agent ?? "Higgsfield")"
                return length.map { "\(by) · \($0)" } ?? by
            case .posted:
                if yolo {
                    let live = postedTo.isEmpty ? channels : postedTo
                    var parts = [live.isEmpty ? "Live" : "Live on \(Self.list(live))"]
                    if let length { parts.append(length) }
                    if let score = reason?.score { parts.append("score \(score)") }
                    return parts.joined(separator: " · ")
                }
                let waiting = channels.filter { !postedTo.contains($0) }
                return waiting.isEmpty ? "Back to watching" : "\(Self.list(waiting)) uploading"
        }
    }

    /// The live counter after the sub-line while researching: "12 pages · 3 findings".
    var counter: String? {
        guard phase == .research else { return nil }
        if let counterText { return counterText }
        var parts: [String] = []
        if let pages { parts.append("\(pages) page\(pages == 1 ? "" : "s")") }
        if let findings { parts.append("\(findings) finding\(findings == 1 ? "" : "s")") }
        return parts.isEmpty ? nil : parts.joined(separator: " · ")
    }

    /// Who does the work in this phase, for the small mark beside the sub-line: the server's, else
    /// Keenable for web research and Higgsfield for the video.
    var worker: String? {
        switch phase {
            case .idle, .askChannels, .askContext: return nil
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
            case .generating: return reference == nil ? nil : "Remaking in your brand"
            case .decision:
                if reason?.passes != false, !nextWeek.isEmpty {
                    return nextWeek.count == 1 ? "\(nextWeek[0]) next week" : "\(nextWeek.count) next week"
                }
                return reason?.needs.map { "needs \($0)" }
            case .askContext: return counter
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

    /// Reads a response body in the contract's shape (README "Endpoints"). Nil when it is not that
    /// shape, so the caller treats the endpoint as not answering rather than showing a state nobody
    /// sent.
    static func decode(_ data: Data) -> KairosState? {
        guard let wire = try? JSONDecoder().decode(Wire.self, from: data),
            let phase = KairosPhase(rawValue: wire.phase)
        else { return nil }
        var logos: [String: URL] = [:]
        func logo(_ name: String?, _ url: String?) {
            guard let name = name.flatMap(nonEmpty), let url = url.flatMap(nonEmpty).flatMap(URL.init(string:)) else { return }
            logos[name] = url
            logos[name.lowercased()] = url
        }
        let company = wire.company.flatMap { $0.domain.flatMap(nonEmpty) ?? $0.name.flatMap(nonEmpty) }
        logo(company, wire.company?.logoUrl)
        logo(wire.company?.name, wire.company?.logoUrl)
        let sources = (wire.sources ?? []).compactMap { source -> String? in
            logo(source.name, source.logoUrl)
            return source.name.flatMap(nonEmpty)
        }
        let channels = (wire.channels ?? []).compactMap { channel in
            channel.name.flatMap(nonEmpty).map { ($0, channel.state == "posted") }
        }
        let pickedWire = (wire.channels ?? []).filter { $0.picked == true }
        let picked = pickedWire.compactMap { $0.name.flatMap(nonEmpty) }
        var perWeek: [String: Int] = [:]
        var usedThisWeek: [String: Int] = [:]
        var handles: [String: String] = [:]
        // The cadence of every channel offered, picked or not, so a chip picked here starts there.
        for channel in wire.channels ?? [] {
            guard let name = channel.name.flatMap(nonEmpty) else { continue }
            if let count = channel.perWeek.flatMap(positive) { perWeek[name] = count }
            if let used = channel.usedThisWeek, used >= 0 { usedThisWeek[name] = used }
            if let handle = channel.handle.flatMap(nonEmpty) { handles[name] = handle }
        }
        let reason = wire.reason.flatMap { reason in
            reason.event.flatMap(nonEmpty).map { event in
                KairosReason(
                    event: event,
                    score: reason.score,
                    angle: reason.angle.flatMap(nonEmpty),
                    passes: zip2(reason.score, reason.threshold).map { $0 >= $1 } ?? true,
                    needs: reason.threshold.flatMap(positive),
                    why: (reason.reasons ?? []).compactMap(nonEmpty),
                    id: reason.id.flatMap(nonEmpty)
                )
            }
        }
        // The marks top right: the sources the server lists, the newest one still being read.
        let jobs = sources.enumerated().map { index, name in
            KairosJob(name: name, state: index == sources.count - 1 && phase == .research ? .active : .done)
        }
        return KairosState(
            phase: phase,
            sentence: wire.headline.flatMap(nonEmpty),
            detail: wire.subline.flatMap(nonEmpty),
            videoId: wire.video?.id.flatMap(nonEmpty),
            channels: channels.map(\.0),
            picked: picked,
            perWeek: perWeek,
            usedThisWeek: usedThisWeek,
            source: sources.last,
            company: company,
            subject: reason == nil ? nil : sources.last,
            reason: reason,
            thumbnailURL: wire.video?.thumbUrl.flatMap(nonEmpty).flatMap(URL.init(string:)),
            jobs: jobs,
            postedTo: channels.filter(\.1).map(\.0),
            duration: wire.video?.durationSec.flatMap(positive),
            mode: wire.mode.flatMap(KairosMode.init(rawValue:)) ?? .review,
            seq: wire.seq,
            // The frontend counts findings here as a number; words are used as they are.
            counterText: wire.counter.flatMap { $0.number.map { $0 > 0 ? "\($0) finding\($0 == 1 ? "" : "s")" : "" } ?? $0.text }.flatMap(nonEmpty),
            logos: logos,
            demo: wire.demo ?? false,
            reference: (wire.reference ?? wire.reason?.reference).flatMap { ref in
                let found = KairosReference(
                    thumbURL: ref.thumbUrl.flatMap(nonEmpty).flatMap(URL.init(string:)),
                    source: ref.sourceName.flatMap(nonEmpty),
                    sourceLogo: ref.sourceLogo.flatMap(nonEmpty).flatMap(URL.init(string:)),
                    views: ref.views?.text,
                    age: ref.ageLabel.flatMap(nonEmpty),
                    format: ref.format.flatMap(nonEmpty),
                    url: ref.url.flatMap(nonEmpty).flatMap(URL.init(string:))
                )
                return found == KairosReference() ? nil : found
            },
            handles: handles
        )
    }

    /// What the notch shows after a choice made here: a rejected video stays quiet until another
    /// is ready, and an approval the server did not take still reads as approved on this Mac.
    func shown(dismissed: String?, approved: String? = nil) -> KairosState {
        // Only what is worth a video is shown: below the bar the notch stays in calm watching
        // (team, 2026-12-03).
        if phase == .decision, reason?.passes == false { return calm }
        guard phase == .ready, let videoId else { return self }
        if videoId == dismissed { return calm }
        if videoId == approved {
            var local = self
            local.phase = .posted
            local.sentence = "Approved. It goes live when Kairos answers."
            local.detail = "Approved on this Mac"
            return local
        }
        return self
    }

    /// This state as calm watching: the event, its video and the server's words gone.
    var calm: KairosState {
        var watching = self
        watching.phase = .watching
        watching.sentence = nil
        watching.detail = nil
        watching.reason = nil
        watching.videoId = nil
        watching.title = nil
        watching.subject = nil
        watching.progress = nil
        watching.jobs = []
        return watching
    }

    private struct Wire: Decodable {
        struct Company: Decodable {
            @Lenient var name: String?
            @Lenient var domain: String?
            @Lenient var logoUrl: String?
        }

        struct Source: Decodable {
            @Lenient var name: String?
            @Lenient var logoUrl: String?
        }

        struct Reason: Decodable {
            @Lenient var event: String?
            @Lenient var score: Int?
            @Lenient var threshold: Int?
            @Lenient var angle: String?
            @Lenient var reasons: [String]?
            @Lenient var id: String?
            @Lenient var reference: Reference?
        }

        struct Reference: Decodable {
            @Lenient var thumbUrl: String?
            @Lenient var sourceName: String?
            @Lenient var sourceLogo: String?
            @Lenient var views: Words?
            @Lenient var ageLabel: String?
            @Lenient var format: String?
            @Lenient var url: String?
        }

        struct Video: Decodable {
            @Lenient var id: String?
            @Lenient var thumbUrl: String?
            @Lenient var durationSec: Int?
        }

        struct Channel: Decodable {
            @Lenient var name: String?
            @Lenient var state: String?
            @Lenient var picked: Bool?
            @Lenient var perWeek: Int?
            @Lenient var usedThisWeek: Int?
            @Lenient var handle: String?
        }

        var phase: String
        @Lenient var headline: String?
        @Lenient var subline: String?
        @Lenient var company: Company?
        @Lenient var sources: [Source]?
        @Lenient var counter: Words?
        @Lenient var reason: Reason?
        @Lenient var video: Video?
        @Lenient var channels: [Channel]?
        @Lenient var mode: String?
        @Lenient var seq: Int?
        @Lenient var demo: Bool?
        @Lenient var reference: Reference?
    }

    private static func nonEmpty(_ text: String) -> String? {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        return trimmed.isEmpty ? nil : trimmed
    }

    private static func positive(_ number: Int) -> Int? { number > 0 ? number : nil }

    private static func zip2(_ a: Int?, _ b: Int?) -> (Int, Int)? {
        guard let a, let b else { return nil }
        return (a, b)
    }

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
        (["reddit"], "reddit.svg"),
        (["ycombinator", "hacker news", "hackernews"], "hackernews.svg"),
    ]

    /// The mark's file for `text`, or nil when none is bundled.
    static func file(for text: String) -> String? {
        // A URL's path names other things ("linkedin.com/company/polar-sh"): only its host says
        // whose mark it is.
        let t = String(text.lowercased().trimmingCharacters(in: .whitespaces).split(separator: "/").first ?? "")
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
        return "paperplane.fill"
    }
}

/// The built-in demo the notch plays when the frontend does not answer, so it can be shown end to
/// end alone. The same stops as the canvas, with the presenter in control (team, 2026-12-03):
/// idle waits for a website; research runs by itself and longest; the context question waits for
/// a drop or Skip; monitors run by themselves; watching stays calm until the presenter makes
/// something happen; then
/// the decision, the video, the ready video waiting for Approve or Reject, and posting. Next moves
/// any stop on at once.
struct DemoLoop: Equatable, Sendable {
    struct Frame: Equatable, Sendable {
        var phase: KairosPhase
        var source: String? = nil
        var detail: String? = nil
        var pages: Int? = nil
        var findings: Int? = nil
        var namesCompetitors = false
        var progress: KairosProgress? = nil
        /// The sources read or monitors set side by side, the marks top right.
        var jobs: [KairosJob] = []
        /// How many of the channels are live, once posted.
        var live = 0
        /// Seconds the stop lasts by itself; nil waits for the presenter.
        var seconds: TimeInterval?
        /// The stop after this one; nil is the next in the list.
        var then: Int? = nil
    }

    static let monitors = 5
    static let topics = 3
    /// Two channels only (team, 2026-12-03): LinkedIn and Instagram.
    static let channels = ["LinkedIn", "Instagram"]
    /// What the start offers to post to, and the posts a week the stepper cycles through.
    static let offered = ["LinkedIn", "Instagram"]
    static let cadences = [1, 2, 3, 5]
    /// The team's sample cadence, what Next picks.
    static let sampleCadence: [(String, Int)] = [("LinkedIn", 3), ("Instagram", 1)]
    static let duration = 18

    static func jobs(_ done: [String], _ active: [String]) -> [KairosJob] {
        done.map { KairosJob(name: $0, state: .done) } + active.map { KairosJob(name: $0, state: .active) }
    }

    let script: DemoScript
    let frames: [Frame]
    /// Where the stops the presenter jumps to sit in `frames`.
    let watchingIndex: Int
    let eventIndex: Int

    /// The news of round `round`: the script's stories, in turn.
    func news(round: Int) -> DemoScript.Story { script.stories[round % script.stories.count] }

    private(set) var index = 0
    private(set) var since: TimeInterval
    private(set) var round = 0
    /// When watching began, for its "last check" line.
    private(set) var lastCheck: Date?
    private(set) var mode: KairosMode = .review
    private(set) var picked: [String] = []
    private(set) var perWeek: [String: Int] = [:]
    private(set) var used: [String: Int] = [:]

    /// Yolo makes the video and posts it without asking, this long at each would-be button.
    static let yoloBeat: TimeInterval = 2

    init(now: TimeInterval, script: DemoScript = .creem) {
        since = now
        self.script = script
        let frames = script.frames
        self.frames = frames
        watchingIndex = frames.firstIndex { $0.phase == .watching }!
        eventIndex = frames.firstIndex { $0.phase == .decision }!
    }

    var frame: Frame { frames[index] }

    /// One round's seconds when every stop that waits is moved on at once.
    var runningSeconds: TimeInterval { frames.reduce(0) { $0 + ($1.seconds ?? 0) } }

    var state: KairosState {
        let phase = frame.phase
        let order = KairosPhase.allCases
        let past = { (later: KairosPhase) in order.firstIndex(of: phase)! >= order.firstIndex(of: later)! }
        let news = news(round: round)
        let named = frame.namesCompetitors || past(.monitors)
        let carriesVideo = past(.generating)
        var reason: KairosReason? = past(.decision) ? news.reason : nil
        reason?.id = "demo-event-\(round)"
        var detail = frame.detail
        if phase == .watching, let lastCheck {
            detail = "Last check \(Self.clock.string(from: lastCheck))"
        }
        return KairosState(
            phase: phase,
            detail: detail,
            title: carriesVideo ? news.title : nil,
            videoId: carriesVideo ? "demo-\(round)" : nil,
            channels: phase == .posted ? posting : [],
            picked: picked,
            perWeek: perWeek,
            usedThisWeek: used,
            source: frame.source,
            company: phase == .idle ? nil : script.company,
            competitors: named ? script.competitors : [],
            subject: past(.decision) ? news.subject : nil,
            monitors: past(.monitors) ? Self.monitors : nil,
            topics: past(.monitors) ? Self.topics : nil,
            pages: frame.pages,
            findings: frame.findings,
            reason: reason,
            progress: frame.progress,
            jobs: frame.jobs,
            postedTo: phase == .posted ? Array(posting.prefix(max(1, posting.count - 3 + frame.live))) : [],
            duration: carriesVideo ? Self.duration : nil,
            mode: mode,
            demo: true,
            reference: past(.decision) ? news.reference : nil,
            handles: Dictionary(uniqueKeysWithValues: Self.offered.map { ($0, script.handle) })
        )
    }

    private static let clock: DateFormatter = {
        let formatter = DateFormatter()
        formatter.dateFormat = "HH:mm"
        return formatter
    }()

    mutating func tick(now: TimeInterval) {
        let yoloGoesOn = mode == .autopilot && [.decision, .ready].contains(frame.phase)
        guard let seconds = frame.seconds ?? (yoloGoesOn ? Self.yoloBeat : nil), now - since >= seconds else { return }
        go(to: frame.then ?? index + 1, now: now)
    }

    /// Where this round's video goes: the picked channels with a post left this week.
    var posting: [String] { picked.filter { (used[$0] ?? 0) < (perWeek[$0] ?? 1) } }

    /// Done on "Where, and how often?": research has run meanwhile and goes on from where it is.
    mutating func pick(_ channels: [(name: String, perWeek: Int)], now: TimeInterval) {
        guard frame.phase == .askChannels, !channels.isEmpty else { return }
        picked = channels.map(\.name)
        perWeek = Dictionary(channels.map { ($0.name, $0.perWeek) }, uniquingKeysWith: { $1 })
        let reads = frames.filter { $0.phase == .research }.count
        let ran = Int((now - since) / (frames[index + 1].seconds ?? 2.4))
        go(to: index + 1 + min(max(ran, 0), reads - 1), now: now)
    }

    mutating func setMode(_ mode: KairosMode) {
        self.mode = mode
    }

    /// Take down, on a posted video: it comes off, back to watching.
    mutating func takeDown(now: TimeInterval) {
        guard frame.phase == .posted else { return }
        go(to: watchingIndex, now: now)
    }

    /// The website pasted into the idle panel: research starts.
    mutating func start(now: TimeInterval) {
        guard frame.phase == .idle else { return }
        go(to: index + 1, now: now)
    }

    /// The presenter's Next: any stop moves on at once; at a decision it is Make a video, at a
    /// ready video Approve.
    mutating func next(now: TimeInterval) {
        switch frame.phase {
            case .watching: event(now: now)
            case .askChannels: pick(Self.sampleCadence.map { (name: $0.0, perWeek: $0.1) }, now: now)
            default: go(to: frame.then ?? index + 1, now: now)
        }
    }

    /// Make a video, on the decision that clears the bar.
    mutating func make(now: TimeInterval) {
        guard frame.phase == .decision else { return }
        go(to: index + 1, now: now)
    }

    /// Skip on that decision: no video, back to watching.
    mutating func skipEvent(now: TimeInterval) {
        guard frame.phase == .decision else { return }
        go(to: watchingIndex, now: now)
    }

    /// Something happens that clears the bar: from watching, the decision and a video.
    mutating func event(now: TimeInterval) {
        guard frame.phase == .watching else { return }
        go(to: eventIndex, now: now)
    }

    mutating func restart(now: TimeInterval) {
        round = 0
        picked = []
        perWeek = [:]
        used = [:]
        lastCheck = nil
        go(to: 0, now: now)
    }

    mutating func approve(now: TimeInterval) {
        guard frame.phase == .ready else { return }
        go(to: index + 1, now: now)
    }

    /// Skip on the context question, or a file dropped there: the flow goes on.
    mutating func proceed(now: TimeInterval) {
        guard frame.phase == .askContext else { return }
        go(to: index + 1, now: now)
    }

    /// A rejected video goes back to watching: only one video at a time, and the next waits for
    /// the next event.
    mutating func reject(now: TimeInterval) {
        guard frame.phase == .ready else { return }
        round += 1
        go(to: watchingIndex, now: now)
    }

    private mutating func go(to next: Int, now: TimeInterval) {
        if frames[index].phase == .posted, frames[next].phase == .watching {
            for channel in posting { used[channel, default: 0] += 1 }
            round += 1
        }
        index = next >= frames.count ? watchingIndex : next
        since = now
        if frames[index].phase == .watching { lastCheck = Date(timeIntervalSinceReferenceDate: now) }
    }
}

/// What the fallback loop plays, by company: `KAIROS_DEMO=creem|keenable`, creem by default. Plainly
/// demo copy for a run without the frontend, not data from any source; the live notch takes every
/// name, logo and headline from `/api/notch/state`.
struct DemoScript: Equatable, Sendable {
    struct Read: Equatable, Sendable {
        var source: String
        var detail: String? = nil
        var jobs: [KairosJob]
        var namesCompetitors = false
    }

    struct Story: Equatable, Sendable {
        var reason: KairosReason
        var subject: String
        var title: String
        /// The video Keenable found. No thumbnail: demo copy draws a neutral still, never a person.
        var reference = KairosReference(source: "LinkedIn", views: "412k", age: "2 days", format: "founder to camera, 18s")
    }

    var company: String
    /// The sample account a picked channel connects to: "@creem_io".
    var handle: String { "@" + company.replacingOccurrences(of: ".", with: "_") }
    var competitors: [String]
    var reads: [Read]
    var monitorJobs: [KairosJob]
    var stories: [Story]

    static func named(_ name: String?) -> DemoScript {
        name?.lowercased() == "keenable" ? .keenable : .creem
    }

    static var fromEnvironment: DemoScript { named(ProcessInfo.processInfo.environment["KAIROS_DEMO"]) }

    var frames: [DemoLoop.Frame] {
        typealias Frame = DemoLoop.Frame
        var frames = [Frame(phase: .idle, seconds: nil), Frame(phase: .askChannels, seconds: nil)]
        // Research runs by itself and longest: about twelve seconds.
        frames += reads.enumerated().map { index, read in
            Frame(
                phase: .research, source: read.source, detail: read.detail,
                pages: 4 + 5 * index, findings: min(index + index / 2, 5),
                namesCompetitors: read.namesCompetitors, jobs: read.jobs, seconds: 2.4
            )
        }
        frames += [
            Frame(phase: .askContext, namesCompetitors: true, seconds: nil),
            Frame(phase: .monitors, jobs: monitorJobs, seconds: 3),
        ]
        let watching = frames.count
        frames += [
            Frame(phase: .watching, seconds: nil),
            // Review waits here for Make a video or Skip: nothing is made unasked.
            Frame(phase: .decision, seconds: nil),
            Frame(phase: .generating, progress: .init(done: 1, total: 3), seconds: 1.6),
            Frame(phase: .generating, progress: .init(done: 2, total: 3), seconds: 1.6),
            Frame(phase: .generating, progress: .init(done: 3, total: 3), seconds: 1.6),
            Frame(phase: .ready, seconds: nil),
            Frame(phase: .posted, live: 2, seconds: 1.5),
            // About six seconds posted in all: Yolo's one notification lasts this long.
            Frame(phase: .posted, live: 3, seconds: 4.5, then: watching),
        ]
        return frames
    }

    static let creem: DemoScript = {
        let jobs = DemoLoop.jobs
        return DemoScript(
            company: "creem.io",
            competitors: ["Polar", "Paddle", "Stripe"],
            reads: [
                Read(source: "creem.io/pricing", jobs: jobs([], ["creem.io", "notion.so"])),
                Read(source: "polar.sh/changelog", jobs: jobs(["creem.io"], ["notion.so", "polar.sh"])),
                Read(source: "paddle.com/pricing", jobs: jobs(["notion.so"], ["polar.sh", "paddle.com"]), namesCompetitors: true),
                Read(source: "reddit.com/r/SaaS", detail: "Reading how they talk on Reddit", jobs: jobs(["paddle.com"], ["stripe.com", "reddit.com"]), namesCompetitors: true),
                Read(source: "linkedin.com/company/polar-sh", detail: "Reading how they talk on LinkedIn", jobs: jobs(["stripe.com"], ["reddit.com", "linkedin.com"]), namesCompetitors: true),
            ],
            monitorJobs: jobs(["polar.sh", "paddle.com"], ["reddit.com"]),
            stories: [
                Story(reason: KairosReason(event: "Polar shipped usage billing", score: 87, signals: 4, needs: 80, why: ["4 sources picked it up in an hour", "Your buyers ask about usage billing", "Creem can answer it today"]), subject: "Polar", title: "Usage billing, in 30 seconds"),
                Story(reason: KairosReason(event: "AI pricing in credits", score: 81, kind: .trend, signals: 6, needs: 80, why: ["6 sources in two days", "Founders argue about it on LinkedIn", "Creem prices this way already"]), subject: "credit pricing", title: "Credits are the new seats", reference: KairosReference(source: "Instagram", views: "1.2M", age: "5 days", format: "screen recording, 15s")),
            ]
        )
    }()

    static let keenable: DemoScript = {
        let jobs = DemoLoop.jobs
        return DemoScript(
            company: "keenable.ai",
            competitors: ["Exa", "Tavily", "Brave Search"],
            reads: [
                Read(source: "keenable.ai", jobs: jobs([], ["keenable.ai", "notion.so"])),
                Read(source: "exa.ai/pricing", jobs: jobs(["keenable.ai"], ["notion.so", "exa.ai"])),
                Read(source: "tavily.com", jobs: jobs(["notion.so"], ["exa.ai", "tavily.com"]), namesCompetitors: true),
                Read(source: "news.ycombinator.com", detail: "Reading how they talk on Hacker News", jobs: jobs(["exa.ai"], ["tavily.com", "news.ycombinator.com"]), namesCompetitors: true),
                Read(source: "reddit.com/r/LocalLLaMA", detail: "Reading how they talk on Reddit", jobs: jobs(["tavily.com"], ["news.ycombinator.com", "reddit.com"]), namesCompetitors: true),
            ],
            monitorJobs: jobs(["exa.ai", "tavily.com"], ["news.ycombinator.com"]),
            stories: [
                Story(reason: KairosReason(event: "Search APIs for agents", score: 84, kind: .trend, signals: 5, needs: 80, why: ["5 sources in a day", "Agent builders ask which to use", "Keenable is built for this"]), subject: "search for agents", title: "Your agent needs its own search"),
                Story(reason: KairosReason(event: "Web search inside every agent", score: 82, kind: .trend, signals: 4, needs: 80, why: ["4 sources this week", "Rising on Hacker News", "Keenable answers it directly"]), subject: "agent search", title: "Search is the agent's eyes", reference: KairosReference(source: "Instagram", views: "1.2M", age: "5 days", format: "screen recording, 15s")),
            ]
        )
    }()
}

/// A field the notch reads when it can: a missing field, or one of an unexpected type (a number
/// where words were expected), is nil rather than the end of the whole state.
@propertyWrapper
struct Lenient<Value: Decodable>: Decodable {
    var wrappedValue: Value?

    init(wrappedValue: Value?) {
        self.wrappedValue = wrappedValue
    }

    init(from decoder: Decoder) throws {
        wrappedValue = try? decoder.singleValueContainer().decode(Value.self)
    }
}

extension KeyedDecodingContainer {
    func decode<Value>(_ type: Lenient<Value>.Type, forKey key: Key) throws -> Lenient<Value> {
        (try? decodeIfPresent(type, forKey: key)) ?? Lenient(wrappedValue: nil)
    }
}

/// Words, or a number where words might be: a count of views, of findings.
struct Words: Decodable, Equatable {
    var text: String
    var number: Int?

    init(from decoder: Decoder) throws {
        let container = try decoder.singleValueContainer()
        if let text = try? container.decode(String.self) {
            self.text = text
        } else {
            let number = try container.decode(Double.self)
            self.number = Int(number)
            text = Self.short(number)
        }
    }

    /// 412000 as "412k", 1200000 as "1.2M".
    static func short(_ n: Double) -> String {
        func trim(_ x: Double) -> String {
            let text = String(format: "%.1f", x)
            return text.hasSuffix(".0") ? String(text.dropLast(2)) : text
        }
        if n >= 1_000_000 { return trim(n / 1_000_000) + "M" }
        if n >= 1_000 { return trim(n / 1_000) + "k" }
        return String(Int(n))
    }
}
