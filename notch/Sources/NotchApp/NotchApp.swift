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
        // The open panel lights its rim in the indigo it melts into, a soft glow spilling under it.
        configuration.rimGlow = NookRimGlowStyle(lineWidth: 1, glowRadius: 16, intensity: 0.6, pulses: false)
        configuration.style = PanelShape.style
        configuration.metrics.edgePadding = 0
        configuration.topBar.width = .intrinsic
        configuration.topBar.showsTopBar = false
        configuration.expandedWidth = KairosPanel.width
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
            // Every new moment opens the panel, so what Kairos does can be watched; watching slims
            // it to one line. Yolo keeps it folded until something is posted.
            feed.onPresence = { [weak coordinator] open in
                if open { coordinator?.showNook() } else { coordinator?.hideNook() }
            }
            feed.start()
        }
        return configuration
    }
}
