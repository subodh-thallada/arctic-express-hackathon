import AppKit
import NookApp
import SwiftUI

/// The Kairos notch: the chrome set-up of many-minions' notch app (OpenNook's window, shape,
/// springs and dark backdrop) around Kairos content. It starts straight into its states: no
/// sign-in, no credentials.
public enum NotchApp {
    static let productName = "Kairos"

    @MainActor
    public static func main() {
        SingleInstance.leaveIfAnotherIsRunning()
        let feed = KairosFeed()
        let configuration = configuration(feed: feed)
        var host = NookHostConfiguration()
        host.branding = configuration.branding
        host.preferenceDefaults = configuration.preferenceDefaults
        host.chromeBehavior = configuration.chromeBehavior
        host.register(
            NookModuleDescriptor(id: ModuleHost.singleModuleID, displayName: productName)
        ) {
            configuration
        }
        NookApp.main(host)
    }

    @MainActor
    static func configuration(feed: KairosFeed) -> NookConfiguration {
        var configuration = NookConfiguration()
        configuration.branding = NookHostBranding(hostName: productName)
        configuration.preferenceDefaults = NookPreferenceDefaults(appearance: NotchAppearance.defaults)
        configuration.chromeBehavior = NotchBackdrop.behavior
        configuration.rimGlow = NookRimGlowStyle(lineWidth: 1, glowRadius: 6, intensity: 0.55, pulses: false)
        configuration.style = PanelShape.style
        configuration.metrics.edgePadding = 0
        configuration.topBar.width = .intrinsic
        configuration.topBar.showsTopBar = false
        configuration.expandedWidth = PanelShape.expandedWidth(column: PanelShape.columnWidth)
        // The chrome's own springs, and compact to expanded as one move (many-minions' setting).
        configuration.transitions = NookTransitionConfiguration(
            openingAnimation: NotchMotion.chromeOpening,
            closingAnimation: NotchMotion.chromeClosing,
            conversionAnimation: NotchMotion.chrome,
            skipIntermediateHides: true
        )
        configuration.setHome { KairosHome(feed: feed) }
        configuration.setCompactLeading { WingLead(feed: feed) }
        configuration.setCompactTrailing { WingTrail(feed: feed) }
        // OpenNook opens the notch while a file is dragged over it; the drop is the notch's one ask.
        configuration.onFileDrop = { urls in feed.dropContext(urls) }
        configuration.onReady = { coordinator in
            NotchAppearance.pin(coordinator.appState)
            // A ready video opens the panel for Approve; once it is no longer ready, it folds away.
            feed.onReadyChanged = { [weak coordinator] ready in
                if ready { coordinator?.showNook() } else { coordinator?.hideNook() }
            }
            feed.start()
        }
        return configuration
    }
}
