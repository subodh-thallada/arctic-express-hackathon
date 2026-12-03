import SwiftUI

/// The reference's colour, as the design sheet sets it (notch-states.html, `--glow` under
/// `--fade`): a violet-to-indigo foot under a black fade that holds solid past the headline, so
/// the panel merges with the hardware notch at the top and melts into colour at the bottom.
///
/// It flows, slowly (team, 2026-12-03: "a slow moving gradient, drifting left to right like
/// liquid, and breathing"): the hues drift across over `driftPeriod`, the fade breathes up and
/// down over `breathPeriod`, and when the state changes a soft light sweeps once along the bottom
/// edge. Opacity and gradient positions only; still under Reduce Motion. Slim, the fade keeps
/// the foot to a thin line of colour.
struct EdgeGlow: View {
    /// When the state last changed: the sweep runs `sweepSeconds` from then.
    var sweep: Date?
    var slim = false

    static let driftPeriod = 9.0
    static let breathPeriod = 4.5
    static let sweepSeconds = 1.3

    /// The sheet's fade in panel points (black to 44 %, .78 at 60 %, .34 at 80 %, clear at the
    /// foot of a 178 pt panel), moved into the content below the menu-bar band.
    static func fade(height: CGFloat, breath: Double, slim: Bool) -> [Gradient.Stop] {
        let panel = height + KairosPanel.band
        func at(_ share: Double) -> CGFloat {
            max(0, min(1, (panel * share - KairosPanel.band) / max(height, 1)))
        }
        let lift = 0.03 * breath
        if slim {
            return [
                .init(color: .black, location: 0),
                .init(color: .black, location: 0.55),
                .init(color: .black.opacity(0.5), location: 0.85 - lift),
                .init(color: .black.opacity(0.15), location: 1),
            ]
        }
        return [
            .init(color: .black, location: 0),
            .init(color: .black, location: at(0.44 - lift)),
            .init(color: .black.opacity(0.78), location: at(0.60 - lift)),
            .init(color: .black.opacity(0.34), location: at(0.80 - lift)),
            .init(color: .black.opacity(0), location: 1),
        ]
    }

    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        TimelineView(.animation(paused: reduceMotion)) { context in
            let now = context.date.timeIntervalSinceReferenceDate
            let drift = reduceMotion ? 0 : sin(now * 2 * .pi / Self.driftPeriod)
            let breath = reduceMotion ? 0 : sin(now * 2 * .pi / Self.breathPeriod)
            let sweepT = sweep.map { context.date.timeIntervalSince($0) / Self.sweepSeconds } ?? 2
            GeometryReader { proxy in
                ZStack {
                    LinearGradient(
                        colors: [KairosTone.glowBlue, KairosTone.glowViolet, KairosTone.glowIndigo, KairosTone.glowBlue, KairosTone.glowViolet],
                        startPoint: UnitPoint(x: -0.6 + 0.3 * drift, y: 0.5),
                        endPoint: UnitPoint(x: 1.6 + 0.3 * drift, y: 0.5)
                    )
                    LinearGradient(stops: Self.fade(height: proxy.size.height, breath: breath, slim: slim), startPoint: .top, endPoint: .bottom)
                    if !reduceMotion, sweepT >= 0, sweepT < 1 {
                        SweepLight(progress: sweepT, width: proxy.size.width)
                    }
                }
            }
        }
        .clipShape(PanelBodyOutline(bottomRadius: PanelShape.bottomCornerRadius))
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
}

/// One soft light running once along the bottom edge, left to right, eased out.
struct SweepLight: View {
    let progress: Double
    let width: CGFloat

    var body: some View {
        let eased = 1 - pow(1 - progress, 3)
        let fade = sin(progress * .pi)
        RadialGradient(colors: [.white.opacity(0.32 * fade), .clear], center: .center, startRadius: 0, endRadius: 90)
            .frame(width: 180, height: 46)
            .position(x: -90 + (width + 180) * eased, y: 0)
            .frame(maxHeight: .infinity, alignment: .bottom)
            .blendMode(.plusLighter)
    }
}

/// The panel's body as OpenNook's notch outline draws it below the ears: straight sides and
/// quadratic bottom corners of `bottomRadius`, closed along the top (many-minions' copy).
struct PanelBodyOutline: Shape {
    var bottomRadius: CGFloat

    func path(in rect: CGRect) -> Path {
        let radius = min(bottomRadius, rect.width / 2, rect.height)
        var path = Path()
        path.move(to: CGPoint(x: rect.minX, y: rect.minY))
        path.addLine(to: CGPoint(x: rect.minX, y: rect.maxY - radius))
        path.addQuadCurve(to: CGPoint(x: rect.minX + radius, y: rect.maxY), control: CGPoint(x: rect.minX, y: rect.maxY))
        path.addLine(to: CGPoint(x: rect.maxX - radius, y: rect.maxY))
        path.addQuadCurve(to: CGPoint(x: rect.maxX, y: rect.maxY - radius), control: CGPoint(x: rect.maxX, y: rect.maxY))
        path.addLine(to: CGPoint(x: rect.maxX, y: rect.minY))
        path.closeSubpath()
        return path
    }
}
