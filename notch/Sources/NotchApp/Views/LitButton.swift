import SwiftUI

/// A screen's primary control: the notch's own dark glass, never a colour and never a bright fill.
/// A faint white wash behind white words, on the dark panel and on the companion's black. A white
/// capsule reads as a bright blob over whatever sits under the notch, so the primary is set apart
/// by its wash and its weight alone. The quiet controls are white words with no wash until hovered.
/// No state colours the button: a state's colour stays in its dot, its glow and its card's tint.
/// The one exception is an action's feel (Glendon, 2026-09-27), a fade of its colour rising in the
/// companion's pill in place of this wash (`NotchToneFade`), never a coloured fill or coloured words.
///
/// Keyboard focus rings the capsule from outside, in white, so the ring shows on the dark around it.
enum NotchPrimary {
    /// The fill: brighter under the pointer, faint while it cannot be used.
    static func fill(isEnabled: Bool, isHovering: Bool) -> Color {
        .white.opacity(isEnabled ? (isHovering ? 0.22 : 0.14) : 0.06)
    }

    /// The words on it.
    static func label(isEnabled: Bool) -> Color {
        .white.opacity(isEnabled ? 0.94 : 0.4)
    }

    /// The focus ring's gap outside the capsule, its width and its white.
    static let ringGap: CGFloat = 2.5
    static let ringWidth: CGFloat = 1.5
    static let ring = Color.white.opacity(0.7)
}

extension View {
    /// The primary's capsule behind this label, and its focus ring outside it while `focused`.
    func notchPrimaryFill(isEnabled: Bool, isHovering: Bool, focused: Bool) -> some View {
        background {
            Capsule().fill(NotchPrimary.fill(isEnabled: isEnabled, isHovering: isHovering))
        }
        .overlay {
            if focused {
                Capsule()
                    .strokeBorder(NotchPrimary.ring, lineWidth: NotchPrimary.ringWidth)
                    .padding(-(NotchPrimary.ringGap + NotchPrimary.ringWidth))
                    .allowsHitTesting(false)
            }
        }
    }
}

/// A press that settles the button down a little: 0.97, ease-out, released faster than pressed.
struct NotchPressStyle: ButtonStyle {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed && !reduceMotion ? 0.97 : 1)
            .opacity(configuration.isPressed ? 0.92 : 1)
            .animation(.easeOut(duration: configuration.isPressed ? 0.12 : 0.08), value: configuration.isPressed)
    }
}
