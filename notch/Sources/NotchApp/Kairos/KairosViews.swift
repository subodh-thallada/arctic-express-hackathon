import AppKit
import SwiftUI

/// The notch's colours in one place, from the design sheet (notch-states.html): black melting
/// into violet and indigo, one violet accent on black, green for a tick or a passing score.
enum KairosTone {
    static let violet = Color(red: 0x8B / 255, green: 0x7B / 255, blue: 0xFF / 255)
    static let violetTint = violet.opacity(0.30)
    /// The glow along the foot, left to right.
    static let glowViolet = Color(red: 0x62 / 255, green: 0x40 / 255, blue: 0xC8 / 255)
    static let glowIndigo = Color(red: 0x4D / 255, green: 0x44 / 255, blue: 0xCE / 255)
    static let glowBlue = Color(red: 0x3D / 255, green: 0x4C / 255, blue: 0xCB / 255)
    /// Approve's fill, top to bottom.
    static let approveTop = Color(red: 0x8A / 255, green: 0x79 / 255, blue: 0xFF / 255)
    static let approveBottom = Color(red: 0x5F / 255, green: 0x4B / 255, blue: 0xEC / 255)
    static let ok = Color(red: 0x3D / 255, green: 0xDC / 255, blue: 0x97 / 255)
    static let okWords = Color(red: 0x8F / 255, green: 0xF2 / 255, blue: 0xC6 / 255)
    static let low = Color(red: 0xFF / 255, green: 0xB4 / 255, blue: 0x54 / 255)
    static let markInk = Color(red: 0x17 / 255, green: 0x18 / 255, blue: 0x1C / 255)

    static let ink = Color.white
    static let muted = Color.white.opacity(0.66)
    static let dim = Color.white.opacity(0.34)
}

/// The open panel's measures: the design sheet's, slimmed by about a quarter (team, 2026-12-03:
/// "a little slimmer"): the pills share the timeline's row, the tile is 38, the pills 28.
enum KairosPanel {
    static let width: CGFloat = 508
    static let side: CGFloat = 20
    static let tile: CGFloat = 38
    static let tileGap: CGFloat = 12
    static let rowGap: CGFloat = 10
    static let bottom: CGFloat = 12
    /// The menu-bar band above the content, for placing the sheet's fade in content points.
    static let band: CGFloat = 32
    /// The pills sit inside the panel, on the timeline's row, not under it as in the reference
    /// (standing instruction: every button inside the notch). Flip here if that changes.
    static let pillsInside = true
}

// MARK: - Marks

/// The bundled brand marks, loaded once.
@MainActor
enum BrandImages {
    private static var cache: [String: NSImage] = [:]

    static func image(_ file: String) -> NSImage? {
        if let hit = cache[file] { return hit }
        let name = (file as NSString).deletingPathExtension
        let ext = (file as NSString).pathExtension
        guard let url = Bundle.module.url(forResource: name, withExtension: ext, subdirectory: "Brands"),
            let image = NSImage(contentsOf: url)
        else { return nil }
        cache[file] = image
        return image
    }

    static func image(for name: String) -> NSImage? {
        BrandMark.file(for: name).flatMap { image($0) }
    }
}

/// A brand mark as the sheet draws it: on a white disc, never recoloured; a plain glyph in ink
/// when no mark is bundled.
struct MarkDisc: View {
    let name: String
    var size: CGFloat = 26
    /// The server's logo, used when no mark is bundled.
    var logo: URL? = nil
    var ring = false
    var tick = false

    var body: some View {
        ZStack {
            Circle().fill(.white)
            if let image = BrandImages.image(for: name) {
                Image(nsImage: image).resizable().interpolation(.high).scaledToFit()
                    .frame(width: size * 0.56, height: size * 0.56)
            } else if let logo {
                AsyncImage(url: logo) { image in
                    image.resizable().interpolation(.high).scaledToFit()
                } placeholder: {
                    Color.clear
                }
                .frame(width: size * 0.62, height: size * 0.62)
                .clipShape(Circle())
            } else {
                Image(systemName: "globe")
                    .font(.system(size: size * 0.48, weight: .medium))
                    .foregroundStyle(KairosTone.markInk)
            }
        }
        .frame(width: size, height: size)
        .overlay { Circle().strokeBorder(.black, lineWidth: 2).padding(-2) }
        .overlay {
            if ring { SpinningRing().padding(-3) }
        }
        .overlay(alignment: .bottomTrailing) {
            if tick {
                Image(systemName: "checkmark")
                    .font(.system(size: 6, weight: .black))
                    .foregroundStyle(Color(red: 0.02, green: 0.16, blue: 0.10))
                    .frame(width: 11, height: 11)
                    .background(Circle().fill(KairosTone.ok))
                    .overlay(Circle().strokeBorder(.black, lineWidth: 1.5).padding(-1.5))
                    .offset(x: 3, y: 3)
                    .transition(.scale(scale: 0.5).combined(with: .opacity))
            }
        }
        .help(name)
    }
}

/// The sheet's busy ring: a quarter-and-a-bit of violet turning once every 0.9 s.
struct SpinningRing: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        TimelineView(.animation(paused: reduceMotion)) { context in
            let turn = context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 0.9) / 0.9
            Circle()
                .trim(from: 0, to: 0.3)
                .stroke(KairosTone.violet, style: StrokeStyle(lineWidth: 2, lineCap: .round))
                .rotationEffect(.degrees(reduceMotion ? -45 : turn * 360))
        }
    }
}

/// The company's logo on the white tile, or its initial when no mark is bundled.
struct CompanyTile: View {
    let name: String?
    var size: CGFloat = KairosPanel.tile
    var logo: URL? = nil

    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: size * 0.27, style: .continuous).fill(.white)
            if let name, let image = BrandImages.image(for: name) {
                Image(nsImage: image).resizable().interpolation(.high).scaledToFit()
                    .frame(width: size * 0.56, height: size * 0.56)
            } else if let logo {
                AsyncImage(url: logo) { image in
                    image.resizable().interpolation(.high).scaledToFit()
                } placeholder: {
                    Color.clear
                }
                .frame(width: size * 0.62, height: size * 0.62)
            } else if name == nil {
                Image(systemName: "globe")
                    .font(.system(size: size * 0.45, weight: .medium))
                    .foregroundStyle(KairosTone.markInk)
            } else {
                Text(String((name ?? "K").prefix(1)).uppercased())
                    .font(.system(size: size * 0.5, weight: .heavy))
                    .foregroundStyle(KairosTone.markInk)
            }
        }
        .frame(width: size, height: size)
        .shadow(color: .black.opacity(0.5), radius: 8, y: 6)
        .overlay {
            RoundedRectangle(cornerRadius: size * 0.27, style: .continuous)
                .strokeBorder(.white.opacity(0.16))
                .padding(-1)
        }
        .accessibilityHidden(true)
    }
}

/// The small mark before the sub-line: who does the work (Keenable, Higgsfield), or the news's
/// subject on a white disc.
struct WorkerMark: View {
    let name: String
    let onDisc: Bool

    var body: some View {
        if onDisc {
            MarkDisc(name: name, size: 16)
        } else if let image = BrandImages.image(for: name) {
            Image(nsImage: image).resizable().interpolation(.high).scaledToFill()
                .frame(width: 16, height: 16)
                .clipShape(RoundedRectangle(cornerRadius: 4, style: .continuous))
        }
    }
}

// MARK: - Collapsed

/// The collapsed notch's two wings, the same width so the pill stays centred on the camera: the
/// company's mark on the left, the tiny pulse on the right.
enum CollapsedWings {
    static let side: CGFloat = 26
}

struct WingLead: View {
    @ObservedObject var feed: KairosFeed

    var body: some View {
        HStack {
            if let company = feed.state.company {
                CompanyTile(name: company, size: 16, logo: feed.state.logoURL(for: company))
            }
            Spacer(minLength: 0)
        }
        .frame(width: CollapsedWings.side, height: 20)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text("Kairos: \(feed.state.headline)"))
    }
}

struct WingTrail: View {
    @ObservedObject var feed: KairosFeed

    var body: some View {
        HStack {
            Spacer(minLength: 0)
            Pulse()
        }
        .frame(width: CollapsedWings.side, height: 20)
    }
}

/// The tiny violet pulse that says Kairos is watching.
struct Pulse: View {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        TimelineView(.animation(paused: reduceMotion)) { context in
            let t = context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 2) / 2
            ZStack {
                Circle().fill(KairosTone.violet.opacity(reduceMotion ? 0.3 : 0.45 * (1 - t)))
                    .frame(width: 6 + 8 * t, height: 6 + 8 * t)
                Circle().fill(KairosTone.violet).frame(width: 6, height: 6)
            }
        }
        .frame(width: 14, height: 14)
        .accessibilityHidden(true)
    }
}

// MARK: - Expanded

/// The open panel. Full: the company tile, the headline (news, one line), the sub-line with who
/// does the work, the marks top right, and the timeline sharing its row with the pills. Watching,
/// it slims to one line: logo, headline, the tiny pulse.
struct KairosHome: View {
    @ObservedObject var feed: KairosFeed
    @State private var sweep: Date?

    var body: some View {
        let state = feed.state
        ZStack(alignment: .topLeading) {
            if state.phase.isSlim {
                SlimBar(feed: feed)
                    .transition(.opacity)
            } else {
                FullPanel(feed: feed)
                    .transition(.opacity)
            }
        }
        .frame(width: KairosPanel.width, alignment: .topLeading)
        .background { EdgeGlow(sweep: sweep, slim: state.phase.isSlim) }
        .nookRimGlow(KairosTone.glowIndigo)
        .animation(NotchMotion.chrome, value: state.phase.isSlim)
        .onChange(of: state.phase) { sweep = Date() }
        .onChange(of: state.seq) { sweep = Date() }
    }
}

struct SlimBar: View {
    @ObservedObject var feed: KairosFeed

    var body: some View {
        let state = feed.state
        HStack(spacing: 10) {
            CompanyTile(name: state.company, size: 24, logo: state.company.flatMap(state.logoURL(for:)))
            RiseText(text: state.headline, size: 14, weight: .semibold, color: KairosTone.ink)
            Text(state.stepLine)
                .font(.system(size: 12))
                .foregroundStyle(KairosTone.dim)
                .lineLimit(1)
            Spacer(minLength: 8)
            ModeToggle(feed: feed)
            if feed.presenting {
                SimulateControl(feed: feed)
            }
            Pulse()
        }
        .padding(.horizontal, KairosPanel.side)
        .padding(.top, 2)
        .padding(.bottom, 10)
    }
}

struct FullPanel: View {
    @ObservedObject var feed: KairosFeed

    var body: some View {
        let state = feed.state
        HStack(alignment: .top, spacing: 0) {
            Group {
                // At a decision the tile is the video Keenable found, the one the new video follows.
                if state.phase == .decision, let reference = state.reference {
                    ReferenceThumb(reference: reference, width: KairosPanel.tile)
                        .id("reference")
                } else {
                    CompanyTile(name: state.tileName, logo: state.tileName.flatMap(state.logoURL(for:)))
                        .id(state.tileName)
                }
            }
            .transition(.asymmetric(insertion: .flipIn, removal: .opacity))
            .animation(.easeOut(duration: 0.35), value: state.tileName)
            .animation(.easeOut(duration: 0.35), value: state.phase == .decision)
            .padding(.trailing, KairosPanel.tileGap)
            VStack(alignment: .leading, spacing: KairosPanel.rowGap) {
                HStack(alignment: .top, spacing: 10) {
                    VStack(alignment: .leading, spacing: 4) {
                        RiseText(text: state.headline, size: 17, weight: .semibold, color: KairosTone.ink)
                        if state.phase == .idle {
                            SampleRow(feed: feed)
                        } else {
                            SubLine(state: state)
                        }
                        if state.phase == .decision, let why = state.reason?.why, !why.isEmpty {
                            ReasonChips(reasons: why, found: state.reference?.foundLine)
                                .padding(.top, 3)
                        }
                    }
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .contentShape(Rectangle())
                    // The presenter's Next: a click on the words moves the demo on one stop.
                    .onTapGesture { if feed.presenting, state.phase != .idle { feed.simulate("next") } }
                    .layoutPriority(1)
                    SideCluster(state: state)
                        .fixedSize()
                }
                switch state.phase {
                    case .idle:
                        WebsiteField(feed: feed)
                    case .askContext:
                        AskContextRow(feed: feed)
                    case .askChannels:
                        ChannelPickerRow(feed: feed)
                    default:
                        HStack(spacing: 8) {
                            DotTimeline(state: state)
                            Spacer(minLength: 6)
                            PillRow(feed: feed)
                        }
                }
            }
            if state.phase == .ready || (state.yolo && state.phase == .posted) {
                VideoThumb(state: state)
                    .padding(.leading, 12)
                    .transition(.move(edge: .trailing).combined(with: .opacity))
            }
        }
        .padding(.horizontal, KairosPanel.side)
        .padding(.top, 2)
        .padding(.bottom, KairosPanel.bottom)
        .animation(.spring(response: 0.45, dampingFraction: 0.9), value: state.phase)
    }
}

/// Words that change with a soft crossfade and a 4 pt rise.
struct RiseText: View {
    let text: String
    let size: CGFloat
    let weight: Font.Weight
    let color: Color
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        ZStack(alignment: .leading) {
            Text(text)
                .font(.system(size: size, weight: weight))
                .tracking(-0.012 * size)
                .foregroundStyle(color)
                .lineLimit(1)
                .allowsTightening(true)
                .truncationMode(.tail)
                .id(text)
                .transition(
                    reduceMotion
                        ? .opacity
                        : .asymmetric(
                            insertion: .opacity.combined(with: .offset(y: 4)),
                            removal: .opacity.combined(with: .offset(y: -4))
                        )
                )
        }
        .animation(.easeOut(duration: 0.35), value: text)
    }
}

/// The sub-line: who does the work, then what Kairos is doing about the news, and the live counter.
struct SubLine: View {
    let state: KairosState

    var body: some View {
        HStack(spacing: 7) {
            if let worker = state.worker {
                WorkerMark(name: worker, onDisc: state.phase == .decision)
                    .id(worker)
                    .transition(.opacity)
            }
            RiseText(text: state.stepLine, size: 13, weight: .regular, color: KairosTone.muted)
                .layoutPriority(1)
        }
        .frame(height: 18)
        .animation(.easeOut(duration: 0.3), value: state.worker)
    }
}

/// Top right: the marks of what is being read or watched (shuffling as sources change), the score
/// ring in a decision, the channels with their ticks once posted, and a small caption.
struct SideCluster: View {
    let state: KairosState

    var body: some View {
        VStack(alignment: .trailing, spacing: 5) {
            switch state.phase {
                case .decision:
                    if let score = state.reason?.score {
                        ScoreRing(score: score, passes: state.reason?.passes ?? true)
                    }
                    if state.reason?.passes != false, !state.picked.isEmpty {
                        // Where the video goes: a channel that used this week's posts sits out.
                        HStack(spacing: 3) {
                            ForEach(state.picked, id: \.self) { channel in
                                let goes = state.goesTo.contains(channel)
                                MarkDisc(name: channel, size: 16, logo: state.logoURL(for: channel), ring: false, tick: false)
                                    .saturation(goes ? 1 : 0)
                                    .opacity(goes ? 1 : 0.35)
                                    .help(goes ? "Goes to \(channel)" : "\(channel): next week")
                            }
                        }
                    }
                case .posted:
                    HStack(spacing: 5) {
                        ForEach(state.channels, id: \.self) { channel in
                            let live = state.postedTo.contains(channel)
                            MarkDisc(name: channel, size: 24, logo: state.logoURL(for: channel), ring: !live, tick: live)
                        }
                    }
                    .animation(.easeOut(duration: 0.3), value: state.postedTo)
                case .generating:
                    if let reference = state.reference {
                        // The hand-over: the found video goes into Higgsfield to be remade.
                        HStack(spacing: 5) {
                            ReferenceThumb(reference: reference, width: 22)
                            Image(systemName: "arrow.right")
                                .font(.system(size: 9, weight: .bold))
                                .foregroundStyle(KairosTone.dim)
                            MarkDisc(name: "Higgsfield", size: 26, ring: true)
                        }
                    }
                case .ready:
                    EmptyView()
                default:
                    let shown = Array(state.jobs.suffix(3))
                    HStack(spacing: -7) {
                        ForEach(shown, id: \.name) { job in
                            MarkDisc(name: job.name, size: 24, logo: state.logoURL(for: job.name), ring: job.state == .active, tick: job.state == .done)
                                .transition(.asymmetric(
                                    insertion: .move(edge: .trailing).combined(with: .opacity),
                                    removal: .move(edge: .leading).combined(with: .opacity)
                                ))
                        }
                    }
                    .animation(.spring(response: 0.5, dampingFraction: 0.9), value: shown)
            }
            if let caption = state.caption {
                Text(caption)
                    .font(.system(size: 11).monospacedDigit())
                    .foregroundStyle(KairosTone.dim)
                    .contentTransition(.numericText())
                    .animation(.easeOut(duration: 0.3), value: caption)
            }
        }
    }
}

/// The confidence as a ring that draws itself while its number counts up: green at or above the
/// bar, amber below it.
struct ScoreRing: View {
    let score: Int
    let passes: Bool
    @State private var drawn = 0.0
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        CountingRing(target: Double(score), drawn: drawn, tone: passes ? KairosTone.ok : KairosTone.low)
            .frame(width: 38, height: 38)
            .onAppear {
                if reduceMotion { drawn = 1 } else { withAnimation(.easeOut(duration: 1.4).delay(0.15)) { drawn = 1 } }
            }
            .accessibilityLabel(Text("Confidence \(score) percent"))
    }
}

/// The ring and its number at `drawn` of the way to `target`, animatable so both count together.
struct CountingRing: View, Animatable {
    let target: Double
    var drawn: Double
    let tone: Color

    nonisolated var animatableData: Double {
        get { drawn }
        set { drawn = newValue }
    }

    var body: some View {
        ZStack {
            Circle().stroke(.white.opacity(0.14), lineWidth: 4)
            Circle()
                .trim(from: 0, to: min(1, max(0, target / 100)) * drawn)
                .stroke(tone, style: StrokeStyle(lineWidth: 4, lineCap: .round))
                .rotationEffect(.degrees(-90))
            Text("\(Int((target * drawn).rounded()))")
                .font(.system(size: 14, weight: .bold).monospacedDigit())
                .foregroundStyle(.white)
        }
    }
}

/// Why it might blow up: three short reasons as quiet chips.
struct ReasonChips: View {
    let reasons: [String]
    /// "Found by Keenable · 412k views", first, when there is a reference video.
    var found: String? = nil

    var body: some View {
        HStack(spacing: 5) {
            if let found {
                HStack(spacing: 4) {
                    MarkDisc(name: "Keenable", size: 13)
                    Text(found).font(.system(size: 11, weight: .semibold)).lineLimit(1)
                }
                .foregroundStyle(.white.opacity(0.9))
                .padding(.leading, 3)
                .padding(.trailing, 7)
                .frame(height: 19)
                .background(Capsule().fill(KairosTone.violet.opacity(0.22)))
                .overlay(Capsule().strokeBorder(KairosTone.violet.opacity(0.5)))
                .fixedSize()
            }
            ForEach(Array(reasons.prefix(found == nil ? 3 : 2).enumerated()), id: \.offset) { index, reason in
                Text(reason)
                    .font(.system(size: 11, weight: .medium))
                    .foregroundStyle(.white.opacity(0.78))
                    .lineLimit(1)
                    .padding(.horizontal, 7)
                    .frame(height: 19)
                    .background(Capsule().fill(.white.opacity(0.08)))
                    .overlay(Capsule().strokeBorder(.white.opacity(0.12)))
                    .transition(.opacity.combined(with: .offset(y: 4)).animation(.easeOut(duration: 0.35).delay(0.5 + 0.15 * Double(index))))
            }
        }
    }
}

/// Review | Yolo, two small segments: a hand waits for the click, a bolt posts without asking.
struct ModeToggle: View {
    @ObservedObject var feed: KairosFeed

    var body: some View {
        HStack(spacing: 2) {
            segment(.review, symbol: "hand.raised.fill", label: "Review")
            segment(.autopilot, symbol: "bolt.fill", label: "Yolo")
        }
        .padding(2)
        .background(Capsule().fill(.white.opacity(0.07)))
        .overlay(Capsule().strokeBorder(.white.opacity(0.1)))
        .fixedSize()
    }

    private func segment(_ mode: KairosMode, symbol: String, label: String) -> some View {
        let on = feed.state.mode == mode
        return Button { feed.setMode(mode) } label: {
            HStack(spacing: 4) {
                Image(systemName: symbol).font(.system(size: 9, weight: .bold))
                Text(label).font(.system(size: 11, weight: .semibold))
            }
            .foregroundStyle(on ? .white : .white.opacity(0.5))
            .padding(.horizontal, 7)
            .frame(height: 18)
            .background(Capsule().fill(on ? KairosTone.violet.opacity(0.55) : .clear))
            .contentShape(Capsule())
        }
        .buttonStyle(.plain)
        .animation(.easeOut(duration: 0.2), value: on)
        .accessibilityLabel(Text(label))
        .accessibilityAddTraits(on ? .isSelected : [])
    }
}

/// The presenter's quiet Simulate control in watching: a click makes something happen; a long
/// press (or Option-click) offers the next step and a restart.
struct SimulateControl: View {
    @ObservedObject var feed: KairosFeed

    var body: some View {
        Menu {
            Button("Something happens") { feed.simulate("event") }
            Button("Next step") { feed.simulate("next") }
            Divider()
            Button("Restart") { feed.simulate("restart") }
        } label: {
            Image(systemName: "bolt.fill")
                .font(.system(size: 9.5, weight: .bold))
                .foregroundStyle(.white.opacity(0.6))
        } primaryAction: {
            if NSEvent.modifierFlags.contains(.option) { return }
            feed.simulate("event")
        }
        .menuStyle(.button)
        .buttonStyle(.plain)
        .menuIndicator(.hidden)
        .fixedSize()
        .frame(width: 24, height: 20)
        .background(Capsule().fill(.white.opacity(0.08)))
        .help("Simulate: click for something happens, hold for more")
        .accessibilityLabel(Text("Simulate"))
    }
}

/// The phases as six discs joined by connectors: done tinted violet, current ringed with a soft
/// pulsing halo, the rest dim. A connector fills like a liquid toward the next disc as a phase ends.
struct DotTimeline: View {
    let state: KairosState

    static let disc: CGFloat = 22
    static let connector: CGFloat = 10

    var body: some View {
        HStack(spacing: 0) {
            ForEach(Array(TimelineStop.allCases.enumerated()), id: \.element) { index, stop in
                let status = state.status(of: stop)
                if index > 0 {
                    Connector(filled: status != .upcoming)
                }
                StopDisc(stop: stop, status: status)
                    .help(stop.name)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text("Step \(TimelineStop.allCases.firstIndex(of: state.phase.stop)! + 1) of \(TimelineStop.allCases.count): \(state.phase.stop.name)"))
    }
}

struct Connector: View {
    let filled: Bool

    var body: some View {
        ZStack(alignment: .leading) {
            Capsule().fill(.white.opacity(0.14))
            Capsule()
                .fill(LinearGradient(colors: [KairosTone.violet.opacity(0.6), KairosTone.violet], startPoint: .leading, endPoint: .trailing))
                .frame(width: filled ? DotTimeline.connector : 0)
        }
        .frame(width: DotTimeline.connector, height: 1.5)
        .animation(.easeInOut(duration: 0.6), value: filled)
    }
}

struct StopDisc: View {
    let stop: TimelineStop
    let status: StopStatus
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        ZStack {
            if status == .current {
                TimelineView(.animation(paused: reduceMotion)) { context in
                    let t = context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 1.6) / 1.6
                    let halo = reduceMotion ? 4.5 : 4.5 + 3 * t
                    Circle()
                        .fill(KairosTone.violet.opacity(reduceMotion ? 0.22 : 0.22 * (1 - t)))
                        .padding(-halo)
                }
            }
            Circle().fill(fill)
            if status == .current {
                Circle().strokeBorder(KairosTone.violet, lineWidth: 1.5)
            }
            Image(systemName: stop.symbol)
                .font(.system(size: 10, weight: .semibold))
                .foregroundStyle(ink)
        }
        .frame(width: DotTimeline.disc, height: DotTimeline.disc)
        .animation(.easeOut(duration: 0.4), value: status)
    }

    private var fill: Color {
        switch status {
            case .done: KairosTone.violetTint
            case .current: KairosTone.violet.opacity(0.22)
            case .upcoming: .white.opacity(0.07)
        }
    }

    private var ink: Color {
        switch status {
            case .done: .white.opacity(0.92)
            case .current: .white
            case .upcoming: KairosTone.dim
        }
    }
}

/// The one video, portrait as it will be posted: its thumbnail when the server sends one, else a
/// still in the panel's colours with a play sign.
struct VideoThumb: View {
    let state: KairosState

    var body: some View {
        ZStack {
            LinearGradient(colors: [Color(white: 0.2), KairosTone.glowViolet.opacity(0.7), Color(white: 0.75)], startPoint: .top, endPoint: .bottom)
            if let url = state.thumbnailURL {
                AsyncImage(url: url) { image in
                    image.resizable().scaledToFill()
                } placeholder: {
                    Color.clear
                }
            } else if let subject = state.subject, BrandImages.image(for: subject) != nil {
                MarkDisc(name: subject, size: 22).offset(y: -14)
            }
            Image(systemName: "play.fill")
                .font(.system(size: 9, weight: .bold))
                .foregroundStyle(KairosTone.markInk)
                .frame(width: 20, height: 20)
                .background(Circle().fill(.white.opacity(0.94)))
                .offset(y: 12)
        }
        .frame(width: 44, height: 76)
        .clipShape(RoundedRectangle(cornerRadius: 9, style: .continuous))
        .overlay(RoundedRectangle(cornerRadius: 9, style: .continuous).strokeBorder(.white.opacity(0.22)))
        .shadow(color: .black.opacity(0.55), radius: 10, y: 8)
        .accessibilityLabel(Text(state.title ?? "Video"))
    }
}

/// The video Keenable found, as a 9:16 still: its thumbnail, or a neutral gradient (demo copy never
/// shows a person), the mark of where it was posted in the corner, and a play glyph.
struct ReferenceThumb: View {
    let reference: KairosReference
    let width: CGFloat

    var body: some View {
        let height = width * 16 / 9
        ZStack(alignment: .topTrailing) {
            ZStack {
                LinearGradient(colors: [Color(white: 0.32), Color(white: 0.16)], startPoint: .top, endPoint: .bottom)
                if let url = reference.thumbURL {
                    AsyncImage(url: url) { image in
                        image.resizable().scaledToFill()
                    } placeholder: {
                        Color.clear
                    }
                }
                Image(systemName: "play.fill")
                    .font(.system(size: width * 0.2, weight: .bold))
                    .foregroundStyle(.white.opacity(0.85))
            }
            .frame(width: width, height: height)
            .clipShape(RoundedRectangle(cornerRadius: width * 0.22, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: width * 0.22, style: .continuous).strokeBorder(.white.opacity(0.25)))
            if let source = reference.source {
                MarkDisc(name: source, size: max(11, width * 0.38), logo: reference.sourceLogo)
                    .offset(x: width * 0.12, y: -width * 0.12)
            }
        }
        .frame(width: width, height: width * 16 / 9)
        .help([reference.foundLine, reference.format].compactMap { $0 }.joined(separator: " · "))
        .accessibilityLabel(Text(reference.foundLine))
    }
}

// MARK: - Pills

/// The pills on the timeline's row: Reject and the filled violet Approve on a ready video, the
/// verdict in a decision, the one ask (drop context) while working, and Open.
struct PillRow: View {
    @ObservedObject var feed: KairosFeed

    var body: some View {
        let state = feed.state
        HStack(spacing: 7) {
            switch state.phase {
                case .ready:
                    Pill(symbol: "xmark", label: "Reject", style: .quiet, enabled: !feed.approving) { feed.reject() }
                    Pill(symbol: "checkmark", label: "Approve", style: .primary, enabled: !feed.approving) { feed.approve() }
                case .decision:
                    Pill(symbol: "forward.end", label: "Skip", style: .quiet, enabled: true) { feed.skipEvent() }
                    Pill(symbol: "film", label: "Make a video", style: .primary, enabled: true) { feed.makeVideo() }
                case .posted where state.yolo:
                    Pill(symbol: "arrow.up.right", label: "Open", style: .quiet, enabled: true) { feed.openCanvas() }
                    Pill(symbol: "arrow.uturn.down", label: "Take down", style: .quiet, enabled: true) { feed.takeDown() }
                case .posted:
                    Pill(symbol: "arrow.up.right", label: "Open", style: .quiet, enabled: true) { feed.openCanvas() }
                default:
                    DropPill(status: feed.drop)
                    Pill(symbol: "arrow.up.right", label: "Open", style: .quiet, enabled: true) { feed.openCanvas() }
            }
        }
        .fixedSize()
        .transition(.opacity)
    }
}

/// A pill of the sheet, slimmed: 28 high, radius 14, 12.5 semibold.
struct Pill: View {
    enum Style { case primary, quiet }

    static let height: CGFloat = 28

    let symbol: String
    let label: String
    let style: Style
    let enabled: Bool
    let action: () -> Void
    @State private var hovering = false

    var body: some View {
        Button(action: action) {
            HStack(spacing: 5) {
                Image(systemName: symbol).font(.system(size: 10.5, weight: .bold))
                Text(label).font(.system(size: 12.5, weight: .semibold))
            }
            .foregroundStyle(.white.opacity(enabled ? 1 : 0.4))
            .padding(.leading, 10)
            .padding(.trailing, 12)
            .frame(height: Self.height)
            .background { background }
            .contentShape(Capsule())
        }
        .buttonStyle(NotchPressStyle())
        .disabled(!enabled)
        .onHover { hovering = $0 }
        .accessibilityLabel(Text(label))
    }

    @ViewBuilder private var background: some View {
        switch style {
            case .primary:
                Capsule()
                    .fill(LinearGradient(colors: [KairosTone.approveTop, KairosTone.approveBottom], startPoint: .top, endPoint: .bottom))
                    .brightness(hovering ? 0.06 : 0)
                    .overlay(Capsule().strokeBorder(.white.opacity(0.18)))
                    .overlay(alignment: .top) {
                        Capsule().fill(.white.opacity(0.35)).frame(height: 1).padding(.horizontal, 8).offset(y: 0.5)
                    }
                    .shadow(color: Color(red: 18 / 255, green: 10 / 255, blue: 70 / 255).opacity(0.55), radius: 8, y: 6)
            case .quiet:
                Capsule()
                    .fill(.white.opacity(hovering ? 0.18 : 0.13))
                    .overlay(Capsule().strokeBorder(.white.opacity(0.22)))
        }
    }
}

/// The notch's one ask, as a dashed pill: drop a file on the notch to give Kairos more context.
struct DropPill: View {
    let status: KairosFeed.DropStatus
    /// The context question's large zone, rather than the small pill.
    var wide = false

    var body: some View {
        HStack(spacing: 5) {
            switch status {
                case .idle:
                    Image(systemName: "doc.badge.plus")
                    Text("Drop context")
                case .sending(let name):
                    ProgressView().controlSize(.mini).tint(.white)
                    Text(name).lineLimit(1).truncationMode(.middle)
                case .added(let name):
                    Image(systemName: "checkmark.circle.fill").foregroundStyle(KairosTone.ok)
                    Text(name).lineLimit(1).truncationMode(.middle)
                case .failed(let name):
                    Image(systemName: "exclamationmark.triangle.fill").foregroundStyle(KairosTone.low)
                    Text(name).lineLimit(1).truncationMode(.middle)
            }
        }
        .font(.system(size: 12.5, weight: .semibold))
        .foregroundStyle(.white.opacity(0.9))
        .padding(.leading, 10)
        .padding(.trailing, 12)
        .frame(maxWidth: wide ? .infinity : 150)
        .frame(height: wide ? 34 : Pill.height)
        .background {
            Capsule().strokeBorder(.white.opacity(0.5), style: StrokeStyle(lineWidth: 1, dash: [3, 2.5]))
        }
        .animation(NotchMotion.enter, value: status)
    }
}

// MARK: - Start and ask

/// Idle: the website field inside the panel. Return or the arrow sends it; a pasted or dragged
/// address works the same.
/// Two samples on the idle sub-line row: the real mark and the domain on a quiet dark glass pill.
/// A click starts Kairos on that site, as Return would. Pulled into the row's own height, so the
/// panel is no taller than with the sub-line.
struct SampleRow: View {
    @ObservedObject var feed: KairosFeed
    static let samples = ["creem.io", "keenable.ai"]

    var body: some View {
        HStack(spacing: 6) {
            Text("Paste yours, or try")
                .font(.system(size: 13))
                .foregroundStyle(KairosTone.muted)
            ForEach(Self.samples, id: \.self) { domain in
                SampleChip(domain: domain) { feed.startKairos(website: domain) }
            }
        }
        .padding(.vertical, -3)
    }
}

struct SampleChip: View {
    let domain: String
    let action: () -> Void
    @State private var hovering = false

    var body: some View {
        Button(action: action) {
            HStack(spacing: 5) {
                MarkDisc(name: domain, size: 15, logo: nil, ring: false, tick: false)
                Text(domain).font(.system(size: 11.5, weight: .semibold))
            }
            .foregroundStyle(.white.opacity(hovering ? 0.95 : 0.7))
            .padding(.leading, 3)
            .padding(.trailing, 8)
            .frame(height: 22)
            .background(Capsule().fill(.white.opacity(hovering ? 0.14 : 0.07)))
            .overlay(Capsule().strokeBorder(.white.opacity(hovering ? 0.28 : 0.12)))
            .contentShape(Capsule())
        }
        .buttonStyle(NotchPressStyle())
        .onHover { hovering = $0 }
        .animation(.easeOut(duration: 0.15), value: hovering)
        .accessibilityLabel(Text("Try \(domain)"))
    }
}

struct WebsiteField: View {
    @ObservedObject var feed: KairosFeed
    @State private var text = ""
    @FocusState private var focused: Bool

    var body: some View {
        HStack(spacing: 8) {
            Image(systemName: "globe")
                .font(.system(size: 12, weight: .semibold))
                .foregroundStyle(KairosTone.dim)
            TextField("", text: $text, prompt: Text("yourcompany.com").foregroundStyle(KairosTone.dim))
                .textFieldStyle(.plain)
                .font(.system(size: 13.5, weight: .medium))
                .foregroundStyle(.white)
                .focused($focused)
                .onSubmit(send)
            Button(action: send) {
                Image(systemName: "arrow.right")
                    .font(.system(size: 11, weight: .bold))
                    .foregroundStyle(.white)
                    .frame(width: 24, height: 24)
                    .background(
                        Circle().fill(LinearGradient(colors: [KairosTone.approveTop, KairosTone.approveBottom], startPoint: .top, endPoint: .bottom))
                    )
                    .opacity(text.isEmpty ? 0.45 : 1)
            }
            .buttonStyle(NotchPressStyle())
            .disabled(text.isEmpty)
            .accessibilityLabel(Text("Start"))
        }
        .padding(.leading, 12)
        .padding(.trailing, 3)
        .frame(height: 30)
        .background(Capsule().fill(.white.opacity(0.1)))
        .overlay(Capsule().strokeBorder(focused ? KairosTone.violet.opacity(0.8) : .white.opacity(0.22)))
        .onAppear { focused = true }
    }

    private func send() {
        feed.startKairos(website: text)
        text = ""
    }
}

/// "Where, and how often?": the four channels as logo chips, none picked in Review and all in
/// Yolo. Picking a chip connects it: a short "Connecting" shimmer, then a tick and the account
/// handle, no other step. A picked chip carries its posts a week (1x, 2x, 3x, 5x; a tap cycles);
/// Done once at least one is picked.
struct ChannelPickerRow: View {
    @ObservedObject var feed: KairosFeed
    @State private var picked: [String: Int] = [:]
    @State private var connecting: Set<String> = []

    static let connectSeconds = 0.6

    init(feed: KairosFeed) {
        self.feed = feed
        let state = feed.state
        let names = state.picked.isEmpty ? (state.yolo ? DemoLoop.offered : []) : state.picked
        _picked = State(initialValue: Dictionary(names.map { ($0, state.perWeek[$0] ?? 1) }, uniquingKeysWith: { $1 }))
    }

    var body: some View {
        HStack(spacing: 6) {
            ForEach(DemoLoop.offered, id: \.self) { channel in
                chip(channel)
            }
            Spacer(minLength: 4)
            Pill(symbol: "checkmark", label: "Done", style: .primary, enabled: !picked.isEmpty) {
                feed.pickChannels(DemoLoop.offered.compactMap { name in picked[name].map { (name: name, perWeek: $0) } })
            }
            .fixedSize()
        }
    }

    private func chip(_ channel: String) -> some View {
        let count = picked[channel]
        let on = count != nil
        return HStack(spacing: 0) {
            Button {
                if on {
                    picked[channel] = nil
                    connecting.remove(channel)
                } else {
                    picked[channel] = feed.state.perWeek[channel] ?? 1
                    connecting.insert(channel)
                    Task {
                        try? await Task.sleep(for: .seconds(Self.connectSeconds))
                        connecting.remove(channel)
                    }
                }
            } label: {
                let busy = connecting.contains(channel)
                HStack(spacing: 6) {
                    MarkDisc(name: channel, size: 18, logo: feed.state.logoURL(for: channel), ring: busy, tick: on && !busy)
                        .saturation(on ? 1 : 0)
                        .opacity(on ? 1 : 0.55)
                    if busy {
                        Shimmer(text: "Connecting")
                    } else if on {
                        VStack(alignment: .leading, spacing: 0) {
                            Text(channel).font(.system(size: 11, weight: .semibold))
                            Text(feed.state.handles[channel] ?? "Connected")
                                .font(.system(size: 9.5, weight: .medium))
                                .foregroundStyle(.white.opacity(0.6))
                        }
                        .transition(.opacity.combined(with: .offset(y: 3)))
                    } else {
                        Text(channel).font(.system(size: 11.5, weight: .semibold))
                    }
                }
                .padding(.leading, 5)
                .padding(.trailing, on ? 4 : 9)
                .frame(height: 30)
                .contentShape(Rectangle())
                .animation(.easeOut(duration: 0.25), value: busy)
            }
            .buttonStyle(.plain)
            .accessibilityLabel(Text(channel))
            .accessibilityAddTraits(on ? .isSelected : [])
            if let count {
                Button {
                    let all = DemoLoop.cadences
                    picked[channel] = all[((all.firstIndex(of: count) ?? 0) + 1) % all.count]
                } label: {
                    Text("\(count)x/wk")
                        .font(.system(size: 11, weight: .bold).monospacedDigit())
                        .contentTransition(.numericText())
                        .padding(.horizontal, 6)
                        .frame(height: 18)
                        .background(Capsule().fill(.white.opacity(0.14)))
                        .padding(.trailing, 4)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .help("Posts a week: tap to change")
                .accessibilityLabel(Text("\(channel), \(count) a week"))
            }
        }
        .foregroundStyle(on ? .white : .white.opacity(0.55))
        .background(Capsule().fill(on ? KairosTone.violet.opacity(0.35) : .white.opacity(0.05)))
        .overlay(Capsule().strokeBorder(on ? KairosTone.violet.opacity(0.8) : .white.opacity(0.12)))
        .animation(.easeOut(duration: 0.18), value: count)
    }
}

/// A word with a soft light running through it, for a short wait.
struct Shimmer: View {
    let text: String
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        TimelineView(.animation(paused: reduceMotion)) { context in
            let t = context.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 0.9) / 0.9
            Text(text)
                .font(.system(size: 11, weight: .semibold))
                .foregroundStyle(.white.opacity(0.45))
                .overlay(
                    LinearGradient(colors: [.clear, .white, .clear], startPoint: .leading, endPoint: .trailing)
                        .frame(width: 30)
                        .offset(x: -40 + 110 * t)
                        .mask(Text(text).font(.system(size: 11, weight: .semibold)))
                )
        }
        .accessibilityLabel(Text(text))
    }
}

/// The one question once the insights are in: a large drop zone and Skip. It waits for one or the
/// other (team, 2026-12-03: the presenter is in control).
struct AskContextRow: View {
    @ObservedObject var feed: KairosFeed

    var body: some View {
        HStack(spacing: 8) {
            DropPill(status: feed.drop, wide: true)
            Pill(symbol: "forward.end", label: "Skip", style: .quiet, enabled: true) { feed.proceed() }
                .fixedSize()
        }
    }
}

// MARK: - Transitions

extension AnyTransition {
    /// A tiny flip: the new mark turns in from 70° about its vertical axis as it fades in.
    static var flipIn: AnyTransition {
        .modifier(active: FlipModifier(angle: 70, opacity: 0), identity: FlipModifier(angle: 0, opacity: 1))
    }
}

struct FlipModifier: ViewModifier {
    let angle: Double
    let opacity: Double

    func body(content: Content) -> some View {
        content
            .rotation3DEffect(.degrees(angle), axis: (x: 0, y: 1, z: 0), perspective: 0.6)
            .opacity(opacity)
    }
}
