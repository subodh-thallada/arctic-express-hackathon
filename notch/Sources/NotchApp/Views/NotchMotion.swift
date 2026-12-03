import SwiftUI

/// One motion system for every time the notch replaces what it is showing.
///
/// Chrome expand and collapse stay OpenNook's. This is the body and the companion slot: sign-in,
/// idle, a run, a stop, Ask to the field.
/// - Content enters on a spring, blurred and a little small, `enterDelay` into the panel's own
///   spring so it lands as the chrome settles.
/// - It leaves faster than it came, on a short ease-out, blurred and rising.
/// - Blur bridges every crossfade; nothing starts from scale 0.
/// - Lists stagger 30–80 ms apart, the first four items only, and never hold input back.
/// - Reduce Motion keeps a 0.2 s crossfade and drops the offsets, the scale and the blur.
/// Only transform, opacity and blur ever animate.
enum NotchMotion {
    /// The same spring OpenNook uses for home and Settings, so the panel and its body move together.
    static let animation: Animation = .spring(response: 0.38, dampingFraction: 0.84)

    /// OpenNook's own compact-to-expanded spring (its default `conversionAnimation`), written out
    /// so what the notch draws can move on the same curve the chrome does.
    static let chrome: Animation = .spring(response: 0.54, dampingFraction: 0.86, blendDuration: 0.12)
    /// OpenNook's default opening (hidden to shown) and closing springs, written out for the same reason.
    static let chromeOpening: Animation = .spring(response: 0.52, dampingFraction: 0.88, blendDuration: 0.12)
    static let chromeClosing: Animation = .spring(response: 0.46, dampingFraction: 0.93, blendDuration: 0.10)

    /// How long the chrome's opening takes to settle, seconds: a change of the panel's width waits
    /// this long after an opening, so it never lands in the middle of the chrome's own spring.
    static let chromeSettle = 0.6

    /// How far into the panel's spring content starts entering, seconds.
    static let enterDelay = 0.08
    /// Content arriving: a quick spring with no visible overshoot.
    static let enter: Animation = .spring(response: 0.36, dampingFraction: 0.86)
    /// Content leaving: faster than it came.
    static let exitDuration = 0.14
    static let exit: Animation = .easeOut(duration: exitDuration)
    /// The crossfade Reduce Motion keeps.
    static let reducedDuration = 0.2
    static let reduced: Animation = .easeOut(duration: reducedDuration)

    /// The entering surface's start: settles up from 8pt below, from 0.97 and 4pt of blur.
    static let enterOffset: CGFloat = 8
    static let enterScale: CGFloat = 0.97
    static let enterBlur: CGFloat = 4
    /// The leaving surface's end: rises 8pt into 3pt of blur.
    static let exitOffset: CGFloat = -8
    static let exitBlur: CGFloat = 3

    /// Stagger bounds and cap, seconds and items.
    static let staggerRange: ClosedRange<Double> = 0.03...0.08
    static let staggerCap = 4

    /// The delay of the item at `index` in a staggered list: `step` apart (held to 30–80 ms), and
    /// every item from the fifth on enters with the fourth.
    static func staggerDelay(_ index: Int, step: Double = 0.04) -> Double {
        let step = min(max(step, staggerRange.lowerBound), staggerRange.upperBound)
        return Double(min(max(index, 0), staggerCap - 1)) * step
    }

    /// A surface replacing another: in on `enter` after `delay`, out on `exit`, blur bridging the
    /// two. Under Reduce Motion, a plain crossfade.
    static func transition(reduceMotion: Bool, delay: Double = enterDelay) -> AnyTransition {
        guard !reduceMotion else { return AnyTransition.opacity.animation(reduced) }
        return .asymmetric(
            insertion: .notchBlur(offset: enterOffset, scale: enterScale, blur: enterBlur).animation(enter.delay(delay)),
            removal: .notchBlur(offset: exitOffset, scale: 1, blur: exitBlur).animation(exit)
        )
    }

    /// Something small appearing: a fade with a slight scale from `scale` on `animation`. Under
    /// Reduce Motion, the fade alone on the reduced crossfade.
    static func pop(scale: CGFloat, reduceMotion: Bool, animation: Animation = enter) -> AnyTransition {
        guard !reduceMotion else { return AnyTransition.opacity.animation(reduced) }
        return AnyTransition.opacity.combined(with: .scale(scale: scale)).animation(animation)
    }

    static func animate(_ body: () -> Void) {
        withAnimation(animation, body)
    }

    /// The companion under the panel coming in: `enterDelay` into the chrome's spring, then 0.2 s
    /// ease-out, so it lands as the panel settles and is whole within 0.3 s.
    static let companionEnterDuration = 0.2

    /// How the companion under the panel comes and goes: in on `companionEnterDuration` after
    /// `enterDelay`, out on `exitDuration` at once, both ease-out. OpenNook gives a companion's
    /// presence one curve for both ways, so this one tells them apart itself
    /// (`CompanionPresenceAnimation`).
    static let companion = Animation(CompanionPresenceAnimation())
}

/// One curve that enters slower than it leaves, for a companion's presence (`NotchMotion.companion`).
///
/// SwiftUI hands a custom animation the change still to make, from where the value starts to
/// where it is going. A companion's opacity rises on its way in and falls on its way out, and its
/// slide toward the chrome runs the same way round (down in, up out), so the sign of that change
/// says which way it is going. Anything whose way cannot be read (the row's layout) takes the
/// entering curve; by then the leaving companion is already out of sight.
struct CompanionPresenceAnimation: CustomAnimation {
    func animate<V: VectorArithmetic>(value: V, time: TimeInterval, context: inout AnimationContext<V>) -> V? {
        let progress = Self.progress(at: time, entering: Self.isEntering(value))
        guard let progress else { return nil }
        return value.scaled(by: progress)
    }

    /// How far along the curve is at `time`, 0 to 1, or nil once it is over.
    static func progress(at time: TimeInterval, entering: Bool) -> Double? {
        let delay = entering ? NotchMotion.enterDelay : 0
        let duration = entering ? NotchMotion.companionEnterDuration : NotchMotion.exitDuration
        let elapsed = time - delay
        if elapsed >= duration { return nil }
        guard elapsed > 0 else { return 0 }
        return UnitCurve.easeOut.value(at: elapsed / duration)
    }

    /// Whether a change of `value` is a companion appearing: opacity or a slide growing.
    static func isEntering<V: VectorArithmetic>(_ value: V) -> Bool {
        if let opacity = value as? Double { return opacity >= 0 }
        if let slide = value as? AnimatablePair<CGFloat, CGFloat> { return slide.second >= 0 }
        return true
    }
}

extension AnyTransition {
    /// Fades while offset by `offset` on y, scaled by `scale` and blurred by `blur`: at those values
    /// when removed or before insertion, at rest when shown.
    static func notchBlur(offset: CGFloat, scale: CGFloat, blur: CGFloat) -> AnyTransition {
        .modifier(
            active: NotchBlurModifier(opacity: 0, offset: offset, scale: scale, blur: blur),
            identity: NotchBlurModifier(opacity: 1, offset: 0, scale: 1, blur: 0)
        )
    }
}

/// Opacity, a y offset, a scale and a blur: all the notch's content transitions move.
struct NotchBlurModifier: ViewModifier {
    let opacity: Double
    let offset: CGFloat
    let scale: CGFloat
    let blur: CGFloat

    func body(content: Content) -> some View {
        content
            .blur(radius: blur)
            .scaleEffect(scale)
            .offset(y: offset)
            .opacity(opacity)
    }
}

extension View {
    /// Keys a surface so a change of `id` plays ``NotchMotion/transition(reduceMotion:delay:)``.
    func notchContent(_ id: some Hashable) -> some View {
        modifier(NotchContentChange(id: AnyHashable(id)))
    }

    /// One item of a list entering in turn: ``NotchMotion/transition(reduceMotion:delay:)``,
    /// delayed by ``NotchMotion/staggerDelay(_:step:)`` after the panel's `enterDelay`. Only its
    /// entrance waits; the item is there to use at once.
    func notchStaggered(_ index: Int, step: Double = 0.04) -> some View {
        modifier(NotchStaggered(index: index, step: step))
    }
}

private struct NotchContentChange: ViewModifier {
    let id: AnyHashable
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func body(content: Content) -> some View {
        content
            .id(id)
            .transition(NotchMotion.transition(reduceMotion: reduceMotion))
            .animation(reduceMotion ? NotchMotion.reduced : NotchMotion.animation, value: id)
    }
}

private struct NotchStaggered: ViewModifier {
    let index: Int
    let step: Double
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func body(content: Content) -> some View {
        content.transition(NotchMotion.transition(
            reduceMotion: reduceMotion,
            delay: NotchMotion.enterDelay + NotchMotion.staggerDelay(index, step: step)
        ))
    }
}
