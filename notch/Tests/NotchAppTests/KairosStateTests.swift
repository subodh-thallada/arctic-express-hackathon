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

    func testReadsTheLiveViewFields() {
        let body = #"""
            {"state":"generating","step":"generation","source":"notion.com",
             "lines":{"company":"reading notion.com","intelligence":"trend 84","bogus":"x","monitor":""},
             "progress":{"done":2,"total":3},"thumbnailUrl":"http://localhost:3100/t.jpg"}
            """#
        let state = KairosState.decode(Data(body.utf8))
        XCTAssertEqual(state?.step, .generation)
        XCTAssertEqual(state?.source, "notion.com")
        XCTAssertEqual(state?.lines, [.company: "reading notion.com", .intelligence: "trend 84"])
        XCTAssertEqual(state?.progress, KairosProgress(done: 2, total: 3))
        XCTAssertEqual(state?.thumbnailURL, URL(string: "http://localhost:3100/t.jpg"))
    }

    func testEmptyAndMissingFieldsAreNil() {
        let body = #"{"state":"watching","title":"","channel":null,"progress":{"done":0,"total":0}}"#
        XCTAssertEqual(KairosState.decode(Data(body.utf8)), .watching)
    }

    func testUnknownStateOrOtherShapeIsNoAnswer() {
        XCTAssertNil(KairosState.decode(Data(#"{"state":"exploding"}"#.utf8)))
        XCTAssertNil(KairosState.decode(Data("<html>404</html>".utf8)))
        XCTAssertNil(KairosState.decode(Data(#"{"title":"no state"}"#.utf8)))
    }

    func testStepFollowsStateWhenTheServerSendsNone() {
        XCTAssertEqual(KairosState(phase: .watching).step, .monitor)
        XCTAssertEqual(KairosState(phase: .generating).step, .generation)
        XCTAssertEqual(KairosState(phase: .ready).step, .generation)
        XCTAssertEqual(KairosState(phase: .posted).step, .distribution)
        XCTAssertEqual(KairosState(phase: .watching, step: .company).step, .company)
    }

    func testStepStatusAroundTheActiveOne() {
        let state = KairosState(phase: .generating, step: .monitor)
        XCTAssertEqual(KairosStep.allCases.map(state.status(of:)), [.done, .done, .active, .upcoming, .upcoming])
        let posted = KairosState(phase: .posted)
        XCTAssertEqual(posted.status(of: .distribution), .done, "posted is the end of the round")
    }

    func testLinesFallBackToTheState() {
        let generating = KairosState(phase: .generating, title: "Trend", progress: .init(done: 1, total: 3))
        XCTAssertEqual(generating.line(for: .generation), "generating 1 of 3")
        XCTAssertEqual(generating.line(for: .intelligence), "Trend")
        XCTAssertNil(generating.line(for: .company))
        XCTAssertEqual(KairosState(phase: .posted, channel: "LinkedIn").line(for: .distribution), "posted to LinkedIn")
        let served = KairosState(phase: .posted, lines: [.distribution: "posted to X"])
        XCTAssertEqual(served.line(for: .distribution), "posted to X")
    }

    func testRejectedReadyVideoShowsAsWatchingUntilAnotherIsReady() {
        let ready = KairosState(phase: .ready, title: "A", videoId: "v1")
        XCTAssertEqual(ready.shown(dismissed: "v1").phase, .watching)
        XCTAssertEqual(ready.shown(dismissed: "v0"), ready)
        XCTAssertEqual(ready.shown(dismissed: nil), ready)
        let generating = KairosState(phase: .generating, videoId: "v1")
        XCTAssertEqual(generating.shown(dismissed: "v1"), generating)
    }

    func testGlyphsAreSFSymbolNames() {
        XCTAssertEqual(KairosGlyph.source("notion.com"), "doc.text.fill")
        XCTAssertEqual(KairosGlyph.source("example.org"), "globe")
        XCTAssertEqual(KairosGlyph.channel("LinkedIn"), "person.2.fill")
        XCTAssertEqual(KairosGlyph.channel("Mastodon"), "paperplane.fill")
    }

    func testDemoLoopWalksTheStepsAndWaitsAtReady() {
        var loop = DemoLoop(now: 0)
        XCTAssertEqual(loop.state.step, .company)
        XCTAssertEqual(loop.state.source, "notion.com")
        var now: TimeInterval = 0
        var seen: [KairosStep] = [loop.state.step]
        while loop.state.phase != .ready {
            now += loop.frame.seconds!
            loop.tick(now: now)
            if seen.last != loop.state.step { seen.append(loop.state.step) }
        }
        XCTAssertEqual(seen, [.company, .intelligence, .monitor, .generation])
        XCTAssertEqual(loop.state.line(for: .intelligence), "trend 84", "earlier lines stay")
        loop.tick(now: now + 10_000)
        XCTAssertEqual(loop.state.phase, .ready, "ready waits for the person")
        loop.approve(now: now)
        XCTAssertEqual(loop.state.phase, .posted)
        XCTAssertEqual(loop.state.line(for: .distribution), "posted to LinkedIn")
        let firstVideo = loop.state.videoId
        loop.tick(now: now + 3)
        XCTAssertEqual(loop.state.step, .company, "and round again")
        XCTAssertEqual(loop.round, 1)
        XCTAssertNotEqual(firstVideo, "demo-1")
    }

    func testDemoRejectStartsTheRoundAgain() {
        var loop = DemoLoop(now: 0)
        loop.reject(now: 0)
        XCTAssertEqual(loop.index, 0, "reject only acts on a ready video")
        var now: TimeInterval = 0
        while loop.state.phase != .ready {
            now += loop.frame.seconds!
            loop.tick(now: now)
        }
        loop.reject(now: now)
        XCTAssertEqual(loop.state.step, .company)
        XCTAssertEqual(loop.round, 1)
    }

    func testContextUploadIsMultipartWithAFileField() {
        let body = ContextUpload.body(fileName: "brief.pdf", mimeType: "application/pdf", data: Data("PDF".utf8), boundary: "B")
        let text = String(decoding: body, as: UTF8.self)
        XCTAssertEqual(
            text,
            "--B\r\nContent-Disposition: form-data; name=\"file\"; filename=\"brief.pdf\"\r\nContent-Type: application/pdf\r\n\r\nPDF\r\n--B--\r\n"
        )
    }
}
