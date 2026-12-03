import SwiftUI

/// The colour of each phase's dot and its glow.
enum KairosTone {
    static func color(_ phase: KairosPhase) -> Color {
        switch phase {
            case .watching: .white.opacity(0.55)
            case .generating: Color(red: 1.0, green: 0.72, blue: 0.28)
            case .ready: Color(red: 0.62, green: 0.56, blue: 1.0)
            case .posted: Color(red: 0.36, green: 0.86, blue: 0.52)
        }
    }
}

/// The collapsed notch's two wings, either side of the camera, as in many-minions: a small sign
/// on the left where the minion stood, nothing on the right, both the same width so the collapsed
/// panel stays centred on the notch.
enum CollapsedWings {
    static let side: CGFloat = 20
}

/// The left wing: one dot in the phase's colour. Watching breathes slowly; generating carries a
/// turning arc; ready holds still and lit; posted shows a check.
struct WingLead: View {
    @ObservedObject var feed: KairosFeed

    var body: some View {
        KairosSign(phase: feed.state.phase)
            .frame(width: CollapsedWings.side, height: CollapsedWings.side)
            .accessibilityLabel(Text(KairosCopy.headline(feed.state.phase)))
    }
}

struct WingTrail: View {
    var body: some View {
        Color.clear.frame(width: CollapsedWings.side, height: CollapsedWings.side)
    }
}

struct KairosSign: View {
    let phase: KairosPhase
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        let tone = KairosTone.color(phase)
        TimelineView(.animation(paused: reduceMotion)) { context in
            let t = context.date.timeIntervalSinceReferenceDate
            ZStack {
                switch phase {
                    case .watching:
                        // A slow breath, about one every three seconds.
                        let breath = 0.5 + 0.5 * sin(t * 2 * .pi / 3)
                        Circle().fill(tone.opacity(0.35 * breath)).frame(width: 14, height: 14).blur(radius: 3)
                        Circle().fill(tone).frame(width: 6, height: 6).opacity(0.55 + 0.45 * breath)
                    case .generating:
                        Circle().stroke(tone.opacity(0.2), lineWidth: 2).frame(width: 13, height: 13)
                        Circle().trim(from: 0, to: 0.3)
                            .stroke(tone, style: StrokeStyle(lineWidth: 2, lineCap: .round))
                            .frame(width: 13, height: 13)
                            .rotationEffect(.degrees(reduceMotion ? 0 : (t * 360).truncatingRemainder(dividingBy: 360)))
                        Circle().fill(tone).frame(width: 4, height: 4)
                    case .ready:
                        Circle().fill(tone.opacity(0.45)).frame(width: 15, height: 15).blur(radius: 4)
                        Circle().fill(tone).frame(width: 8, height: 8)
                    case .posted:
                        Image(systemName: "checkmark.circle.fill")
                            .font(.system(size: 13, weight: .semibold))
                            .foregroundStyle(tone)
                }
            }
        }
    }
}

enum KairosCopy {
    static func headline(_ phase: KairosPhase) -> String {
        switch phase {
            case .watching: "Kairos is watching"
            case .generating: "Generating video"
            case .ready: "Video ready"
            case .posted: "Posted"
        }
    }

    static func detail(_ state: KairosState) -> String {
        if let title = state.title { return title }
        switch state.phase {
            case .watching: return "Looking for the next trend"
            case .generating: return "Making a video for a trend"
            case .ready: return "A video waits for your approval"
            case .posted: return "The video went out"
        }
    }
}

/// The open panel: everything, buttons included, sits inside the notch's black outline. Nothing is
/// drawn beside or below it (the team's note), which is why many-minions' companion bar is gone.
struct KairosHome: View {
    @ObservedObject var feed: KairosFeed

    var body: some View {
        let state = feed.state
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 8) {
                KairosSign(phase: state.phase).frame(width: 16, height: 16)
                Text(KairosCopy.headline(state.phase))
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(.white.opacity(0.92))
                Spacer(minLength: 8)
                if let channel = state.channel {
                    Text(channel)
                        .font(.system(size: 11, weight: .medium))
                        .foregroundStyle(.white.opacity(0.55))
                        .lineLimit(1)
                }
                if feed.source == .demo {
                    Text("Demo")
                        .font(.system(size: 10, weight: .semibold))
                        .foregroundStyle(.white.opacity(0.5))
                        .padding(.horizontal, 6)
                        .padding(.vertical, 2)
                        .background(Capsule().fill(.white.opacity(0.08)))
                }
            }
            Text(KairosCopy.detail(state))
                .font(.system(size: state.title == nil ? 12 : 15, weight: state.title == nil ? .regular : .semibold))
                .foregroundStyle(.white.opacity(state.title == nil ? 0.6 : 0.96))
                .lineLimit(2)
                .fixedSize(horizontal: false, vertical: true)
            if state.phase == .ready {
                HStack(spacing: 6) {
                    KairosButton(title: "Approve", icon: "checkmark", primary: true, enabled: !feed.approving) {
                        feed.approve()
                    }
                    KairosButton(title: "Reject", icon: "xmark", primary: false, enabled: !feed.approving) {
                        feed.reject()
                    }
                    Spacer(minLength: 0)
                    KairosButton(title: "Open", icon: "arrow.up.right", primary: false, enabled: true) {
                        feed.openCanvas()
                    }
                }
                .padding(.top, 2)
            }
        }
        .frame(width: PanelShape.columnWidth - 2 * 14, alignment: .leading)
        .padding(.horizontal, 14)
        .padding(.top, 6)
        .padding(.bottom, 14)
        .padding(.horizontal, PanelShape.edgeInset)
        .notchContent(state.phase)
    }
}

/// A compact icon and short label. The primary wears many-minions' faint white wash
/// (`notchPrimaryFill`); the others are words until hovered.
struct KairosButton: View {
    let title: String
    let icon: String
    let primary: Bool
    let enabled: Bool
    let action: () -> Void
    @State private var hovering = false

    var body: some View {
        Button(action: action) {
            HStack(spacing: 5) {
                Image(systemName: icon).font(.system(size: 10, weight: .bold))
                Text(title).font(.system(size: 12, weight: primary ? .semibold : .medium))
            }
            .foregroundStyle(primary ? NotchPrimary.label(isEnabled: enabled) : .white.opacity(enabled ? 0.78 : 0.35))
            .padding(.horizontal, 11)
            .padding(.vertical, 6)
            .background {
                if primary {
                    Capsule().fill(NotchPrimary.fill(isEnabled: enabled, isHovering: hovering))
                } else if hovering {
                    Capsule().fill(.white.opacity(0.08))
                }
            }
            .contentShape(Capsule())
        }
        .buttonStyle(NotchPressStyle())
        .disabled(!enabled)
        .onHover { hovering = $0 }
    }
}
