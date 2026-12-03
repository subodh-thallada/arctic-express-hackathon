import XCTest

@testable import NotchApp

final class KairosStateTests: XCTestCase {
    func testDecodesEveryPhase() {
        for phase in ["watching", "generating", "ready", "posted"] {
            let body = #"{"state":"\#(phase)","title":"T","videoId":"v1","channel":"tiktok"}"#
            XCTAssertEqual(KairosState.decode(Data(body.utf8))?.phase.rawValue, phase)
        }
    }

    func testReadsTitleVideoAndChannel() {
        let body = #"{"state":"ready","title":" Sauna trend ","videoId":"v9","channel":"instagram"}"#
        XCTAssertEqual(
            KairosState.decode(Data(body.utf8)),
            KairosState(phase: .ready, title: "Sauna trend", videoId: "v9", channel: "instagram")
        )
    }

    func testEmptyAndMissingFieldsAreNil() {
        let body = #"{"state":"watching","title":"","channel":null}"#
        XCTAssertEqual(KairosState.decode(Data(body.utf8)), .watching)
    }

    func testUnknownStateOrOtherShapeIsNoAnswer() {
        XCTAssertNil(KairosState.decode(Data(#"{"state":"exploding"}"#.utf8)))
        XCTAssertNil(KairosState.decode(Data("<html>404</html>".utf8)))
        XCTAssertNil(KairosState.decode(Data(#"{"title":"no state"}"#.utf8)))
    }

    func testRejectedReadyVideoShowsAsWatchingUntilAnotherIsReady() {
        let ready = KairosState(phase: .ready, title: "A", videoId: "v1")
        XCTAssertEqual(ready.shown(dismissed: "v1"), .watching)
        XCTAssertEqual(ready.shown(dismissed: "v0"), ready)
        XCTAssertEqual(ready.shown(dismissed: nil), ready)
        let generating = KairosState(phase: .generating, videoId: "v1")
        XCTAssertEqual(generating.shown(dismissed: "v1"), generating)
    }

    func testDemoLoopWalksThePhasesAndWaitsAtReady() {
        var loop = DemoLoop(now: 0)
        XCTAssertEqual(loop.state, .watching)
        loop.tick(now: DemoLoop.watchingSeconds)
        XCTAssertEqual(loop.state.phase, .generating)
        XCTAssertNotNil(loop.state.title)
        let generatingAt = DemoLoop.watchingSeconds
        loop.tick(now: generatingAt + DemoLoop.generatingSeconds)
        XCTAssertEqual(loop.state.phase, .ready)
        loop.tick(now: 10_000)
        XCTAssertEqual(loop.state.phase, .ready, "ready waits for the person")
        loop.approve(now: 10_000)
        XCTAssertEqual(loop.state.phase, .posted)
        let firstVideo = loop.state.videoId
        loop.tick(now: 10_000 + DemoLoop.postedSeconds)
        XCTAssertEqual(loop.state, .watching)
        loop.tick(now: 10_000 + DemoLoop.postedSeconds + DemoLoop.watchingSeconds)
        XCTAssertNotEqual(loop.state.videoId, firstVideo, "the next round is another video")
    }

    func testDemoRejectGoesBackToWatching() {
        var loop = DemoLoop(now: 0)
        loop.reject(now: 0)
        XCTAssertEqual(loop.state, .watching, "reject only acts on a ready video")
        loop.tick(now: DemoLoop.watchingSeconds)
        loop.tick(now: DemoLoop.watchingSeconds + DemoLoop.generatingSeconds)
        loop.reject(now: 20)
        XCTAssertEqual(loop.state, .watching)
    }
}
