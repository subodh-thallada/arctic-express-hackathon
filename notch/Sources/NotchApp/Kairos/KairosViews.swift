import SwiftUI

/// The lit colour of the active step, by phase.
enum KairosTone {
    static func color(_ phase: KairosPhase) -> Color {
        switch phase {
            case .watching: Color(red: 0.45, green: 0.80, blue: 1.0)
            case .generating: Color(red: 1.0, green: 0.72, blue: 0.28)
            case .ready: Color(red: 0.66, green: 0.60, blue: 1.0)
            case .posted: Color(red: 0.36, green: 0.86, blue: 0.52)
        }
    }
}

/// A slow breath, 0 to 1, about one every two seconds; still under Reduce Motion.
private func breath(_ date: Date, reduceMotion: Bool) -> Double {
    reduceMotion ? 1 : 0.5 + 0.5 * sin(date.timeIntervalSinceReferenceDate * .pi)
}

// MARK: - Collapsed

/// The collapsed notch's two wings either side of the camera, as many-minions lays them out, both
/// the same width so the pill stays centred on the notch: the five steps on the left, the source
/// being read or the progress on the right.
enum CollapsedWings {
    static let icon: CGFloat = 14
    static let spacing: CGFloat = 4
    static var side: CGFloat { CGFloat(KairosStep.allCases.count) * icon + CGFloat(KairosStep.allCases.count - 1) * spacing }
}

struct WingLead: View {
    @ObservedObject var feed: KairosFeed
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        let state = feed.state
        TimelineView(.animation(paused: reduceMotion)) { context in
            HStack(spacing: CollapsedWings.spacing) {
                ForEach(KairosStep.allCases, id: \.self) { step in
                    let status = state.status(of: step)
                    Image(systemName: step.symbol)
                        .font(.system(size: 9.5, weight: .semibold))
                        .foregroundStyle(stepColor(status, phase: state.phase))
                        .opacity(status == .active ? 0.55 + 0.45 * breath(context.date, reduceMotion: reduceMotion) : 1)
                        .frame(width: CollapsedWings.icon, height: CollapsedWings.icon)
                        .shadow(color: status == .active ? KairosTone.color(state.phase).opacity(0.7) : .clear, radius: 3)
                }
            }
        }
        .frame(width: CollapsedWings.side, height: 20)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(Text("Kairos: \(state.step.name)"))
    }
}

func stepColor(_ status: StepStatus, phase: KairosPhase) -> Color {
    switch status {
        case .active: KairosTone.color(phase)
        case .done: .white.opacity(0.62)
        case .upcoming: .white.opacity(0.22)
    }
}

struct WingTrail: View {
    @ObservedObject var feed: KairosFeed

    var body: some View {
        HStack(spacing: 6) {
            Spacer(minLength: 0)
            if let source = feed.flashingSource {
                Image(systemName: KairosGlyph.source(source))
                    .font(.system(size: 10, weight: .semibold))
                    .foregroundStyle(.white.opacity(0.85))
                    .transition(.opacity.combined(with: .scale(scale: 0.7)))
            }
            TrailSign(state: feed.state)
        }
        .frame(width: CollapsedWings.side, height: 20)
        .animation(NotchMotion.enter, value: feed.flashingSource)
    }
}

/// The right wing's sign: a progress ring with its count while generating, a lit dot for a ready
/// video, a check once posted, a quiet dot otherwise.
struct TrailSign: View {
    let state: KairosState

    var body: some View {
        let tone = KairosTone.color(state.phase)
        ZStack {
            switch state.phase {
                case .generating:
                    Circle().stroke(.white.opacity(0.15), lineWidth: 2)
                    Circle().trim(from: 0, to: state.progress?.fraction ?? 0.25)
                        .stroke(tone, style: StrokeStyle(lineWidth: 2, lineCap: .round))
                        .rotationEffect(.degrees(-90))
                    if let progress = state.progress {
                        Text("\(progress.done)").font(.system(size: 7.5, weight: .bold)).foregroundStyle(tone)
                    }
                case .ready:
                    Image(systemName: "play.circle.fill").font(.system(size: 13)).foregroundStyle(tone)
                case .posted:
                    Image(systemName: "checkmark.circle.fill").font(.system(size: 13)).foregroundStyle(tone)
                case .watching:
                    Circle().fill(.white.opacity(0.3)).frame(width: 5, height: 5)
            }
        }
        .frame(width: 14, height: 14)
    }
}

// MARK: - Expanded

/// The open panel: the five steps larger with one short line each, the video when one is ready,
/// and the notch's one ask, a drop zone for extra context. Everything sits inside the notch's
/// black outline; nothing is drawn beside or below it.
struct KairosHome: View {
    @ObservedObject var feed: KairosFeed

    var body: some View {
        let state = feed.state
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .top, spacing: 12) {
                VStack(alignment: .leading, spacing: 5) {
                    ForEach(KairosStep.allCases, id: \.self) { step in
                        StepRow(step: step, state: state)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                if state.phase == .ready || state.phase == .posted {
                    VideoTile(feed: feed)
                        .transition(NotchMotion.pop(scale: 0.9, reduceMotion: false))
                }
            }
            DropZone(status: feed.drop)
        }
        .frame(width: PanelShape.columnWidth - 2 * 14, alignment: .leading)
        .padding(.horizontal, 14)
        .padding(.top, 4)
        .padding(.bottom, 14)
        .padding(.horizontal, PanelShape.edgeInset)
        .overlay(alignment: .topTrailing) {
            if feed.source == .demo {
                Text("DEMO")
                    .font(.system(size: 8, weight: .bold))
                    .foregroundStyle(.white.opacity(0.35))
                    .padding(.trailing, 22)
            }
        }
        .animation(NotchMotion.animation, value: state)
    }
}

struct StepRow: View {
    let step: KairosStep
    let state: KairosState
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        let status = state.status(of: step)
        let tone = KairosTone.color(state.phase)
        HStack(spacing: 8) {
            TimelineView(.animation(paused: reduceMotion || status != .active)) { context in
                ZStack {
                    Circle()
                        .fill(status == .active ? tone.opacity(0.22) : .white.opacity(status == .done ? 0.08 : 0.04))
                    if status == .active {
                        Circle().stroke(tone.opacity(0.5 * breath(context.date, reduceMotion: reduceMotion)), lineWidth: 1.5)
                    }
                    Image(systemName: step.symbol)
                        .font(.system(size: 10, weight: .semibold))
                        .foregroundStyle(stepColor(status, phase: state.phase))
                }
            }
            .frame(width: 22, height: 22)
            if let line = state.line(for: step) {
                if step == .company, status == .active, let source = state.source {
                    Image(systemName: KairosGlyph.source(source))
                        .font(.system(size: 9.5, weight: .semibold))
                        .foregroundStyle(.white.opacity(0.7))
                }
                Text(line)
                    .font(.system(size: 11.5, weight: status == .active ? .semibold : .regular))
                    .foregroundStyle(.white.opacity(status == .upcoming ? 0.3 : status == .active ? 0.95 : 0.6))
                    .lineLimit(1)
                    .truncationMode(.tail)
                if step == .distribution, let channel = state.channel, state.phase == .posted {
                    Image(systemName: KairosGlyph.channel(channel))
                        .font(.system(size: 9.5, weight: .semibold))
                        .foregroundStyle(KairosTone.color(.posted))
                }
            } else {
                Text(step.rawValue)
                    .font(.system(size: 11))
                    .foregroundStyle(.white.opacity(0.22))
            }
        }
        .accessibilityElement(children: .combine)
    }
}

/// The ready video: its thumbnail (or a plain tile when the server sends none) and three small icon
/// buttons, approve filled.
struct VideoTile: View {
    @ObservedObject var feed: KairosFeed

    var body: some View {
        let state = feed.state
        VStack(spacing: 7) {
            ZStack {
                RoundedRectangle(cornerRadius: 10, style: .continuous).fill(.white.opacity(0.07))
                if let url = state.thumbnailURL {
                    AsyncImage(url: url) { image in
                        image.resizable().scaledToFill()
                    } placeholder: {
                        Color.clear
                    }
                }
                Image(systemName: state.phase == .posted ? "checkmark" : "play.fill")
                    .font(.system(size: 14, weight: .bold))
                    .foregroundStyle(.white.opacity(0.9))
                    .padding(7)
                    .background(Circle().fill(.black.opacity(0.45)))
            }
            .frame(width: 104, height: 62)
            .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 10, style: .continuous).strokeBorder(PanelShape.cardEdge))
            if state.phase == .ready {
                HStack(spacing: 6) {
                    IconButton(symbol: "checkmark", label: "Approve", primary: true, enabled: !feed.approving) { feed.approve() }
                    IconButton(symbol: "xmark", label: "Reject", primary: false, enabled: !feed.approving) { feed.reject() }
                    IconButton(symbol: "arrow.up.right", label: "Open", primary: false, enabled: true) { feed.openCanvas() }
                }
            }
        }
    }
}

/// A small round icon button. The primary wears many-minions' white wash (`NotchPrimary`).
struct IconButton: View {
    let symbol: String
    let label: String
    let primary: Bool
    let enabled: Bool
    let action: () -> Void
    @State private var hovering = false

    var body: some View {
        Button(action: action) {
            Image(systemName: symbol)
                .font(.system(size: 10.5, weight: .bold))
                .foregroundStyle(primary ? NotchPrimary.label(isEnabled: enabled) : .white.opacity(enabled ? 0.7 : 0.3))
                .frame(width: 28, height: 24)
                .background {
                    Capsule().fill(
                        primary
                            ? NotchPrimary.fill(isEnabled: enabled, isHovering: hovering)
                            : .white.opacity(hovering ? 0.1 : 0.04)
                    )
                }
                .contentShape(Capsule())
        }
        .buttonStyle(NotchPressStyle())
        .disabled(!enabled)
        .onHover { hovering = $0 }
        .help(label)
        .accessibilityLabel(Text(label))
    }
}

/// The notch's one ask: drop a file here to give Kairos more context. OpenNook opens the notch as
/// a file is dragged onto it and hands the drop to `KairosFeed.dropContext`.
struct DropZone: View {
    let status: KairosFeed.DropStatus

    var body: some View {
        HStack(spacing: 7) {
            switch status {
                case .idle:
                    Image(systemName: "doc.badge.plus")
                    Text("Drop context")
                case .sending(let name):
                    ProgressView().controlSize(.mini).tint(.white)
                    Text(name).lineLimit(1).truncationMode(.middle)
                case .added(let name):
                    Image(systemName: "checkmark.circle.fill").foregroundStyle(KairosTone.color(.posted))
                    Text(name).lineLimit(1).truncationMode(.middle)
                case .failed(let name):
                    Image(systemName: "exclamationmark.triangle.fill").foregroundStyle(KairosTone.color(.generating))
                    Text(name).lineLimit(1).truncationMode(.middle)
            }
        }
        .font(.system(size: 11.5, weight: .medium))
        .foregroundStyle(.white.opacity(0.6))
        .frame(maxWidth: .infinity)
        .frame(height: 32)
        .background {
            RoundedRectangle(cornerRadius: 10, style: .continuous)
                .strokeBorder(.white.opacity(0.18), style: StrokeStyle(lineWidth: 1, dash: [4, 3]))
        }
        .animation(NotchMotion.enter, value: status)
    }
}
