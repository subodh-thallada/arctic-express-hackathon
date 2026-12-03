import NookApp
import SwiftUI

/// The panel's outline and the one gap inside it, from many-minions' `PanelStyle.swift` (the
/// constants the Kairos panel uses, unchanged).
enum PanelShape {
    /// The concave ears where the panel meets the menu bar.
    static let topCornerRadius: CGFloat = 16
    /// The one gap between the panel's side or bottom and a card inside it.
    static let edgeInset: CGFloat = 8
    /// The rounded bottom corners: a card's corner plus the gap, so the two curves run together.
    static let bottomCornerRadius: CGFloat = cardRadius + edgeInset
    /// A card inside the panel.
    static let cardRadius: CGFloat = 18
    /// A card's fill and hairline: dark cards on the black panel.
    static let cardFill = Color.white.opacity(0.065)
    static let cardEdge = Color.white.opacity(0.08)

    /// The Kairos column: wide enough for a two-line trend title and the three buttons on one row.
    static let columnWidth: CGFloat = 320

    /// No strip of the chrome's own: the column's padding (`edgeInset`) is the only gap.
    static var style: NookStyle {
        NookStyle(
            topCornerRadius: topCornerRadius,
            bottomCornerRadius: bottomCornerRadius,
            expandedContentInsets: NookEdgeInsets(top: 0, bottom: 0, leading: 0, trailing: 0)
        )
    }

    /// What OpenNook is given as `expandedWidth` for a column of `column`: the column and its padding
    /// either side, since the app pads its own column and the chrome pads nothing.
    static func expandedWidth(column: CGFloat) -> CGFloat {
        column + 2 * edgeInset
    }
}
