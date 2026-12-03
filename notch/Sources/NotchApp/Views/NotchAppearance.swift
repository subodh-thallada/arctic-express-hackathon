import NookApp
import SwiftUI

/// The notch's one look: dark, Dark Liquid Glass shaded with the notch's black (`NotchBackdrop`).
/// The team wants the notch dark in every state, never the web app's light look, so a look saved
/// before is put back to this one at launch.
enum NotchAppearance {
    static let palette: NookChromePalette = .dark
    static let surface: NookSurfaceStyle = .liquidGlass
    static let accent: NookAccentPreset = .system
    static let backdropStrength: Double = 1

    /// The launch defaults: the one look, everything else OpenNook's defaults.
    static let defaults = NookAppearancePreferences(chromePalette: palette, surfaceStyle: surface)

    /// `preferences` with the look put back to the notch's own.
    static func pinned(_ preferences: NookAppearancePreferences) -> NookAppearancePreferences {
        var pinned = preferences
        pinned.chromePalette = palette
        pinned.surfaceStyle = surface
        pinned.accentPreset = accent
        pinned.backdropStrength = backdropStrength
        return pinned
    }

    /// OpenNook has no switch to lock a preference (`NookConfiguration` only seeds defaults, which a
    /// saved choice wins over), so this writes the notch's values as the saved ones.
    @MainActor
    static func pin(_ appState: AppState) {
        appState.replaceAppearancePreferences(pinned(appState.appearancePreferences))
    }
}

/// What the chrome paints behind the notch: Dark Liquid Glass shaded with the notch's black. One
/// glass view throughout, changing only its shading, so expanding never rebuilds the material
/// mid-spring. Collapsed it is flat black, the notch itself; open, the black holds past the
/// sentence and thins a little at the very bottom, so the indigo glow (`EdgeGlow`) lies over a
/// glassy edge as in the reference.
enum NotchBackdrop {
    static let locations: [CGFloat] = [0, 0.5, 0.93, 1]
    static let openOpacities: [Double] = [1, 1, 0.82, 0.7]

    static func glass(base: Color, open: Bool = false) -> NookBackdrop {
        .liquidGlass(
            .init(
                tint: nil,
                // Zero: the pre-Tahoe approximation draws a sheen over the shading, which would sit
                // a white highlight on what should be flat notch black.
                highlightStrength: 0,
                shading: .init(
                    gradient: Gradient(
                        stops: zip(locations, openOpacities).map { location, opacity in
                            .init(color: open ? base.opacity(opacity) : base, location: location)
                        }
                    )
                )
            )
        )
    }

    @MainActor
    static var behavior: NookChromeBehavior {
        NookChromeBehavior(
            backdrop: { context in
                guard context.preferences.surfaceStyle == .liquidGlass, !context.reduceTransparency else {
                    return NookBackdropMapping.notchBackdrop(
                        preferences: context.preferences,
                        effectiveColorScheme: context.colorScheme,
                        reduceTransparency: context.reduceTransparency,
                        glassShading: .even,
                        state: context.state
                    )
                }
                return glass(base: .black, open: context.isExpanded)
            },
            companionBackdrop: { _ in nil }
        )
    }
}
