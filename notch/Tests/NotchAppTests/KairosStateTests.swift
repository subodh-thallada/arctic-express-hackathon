import XCTest

@testable import NotchApp

final class KairosStateTests: XCTestCase {
    func testDecodesEveryPhase() {
        for phase in KairosPhase.allCases {
            let body = #"{"phase":"\#(phase.rawValue)"}"#
            XCTAssertEqual(KairosState.decode(Data(body.utf8))?.phase, phase)
        }
    }

    func testOlderStateFieldStillReads() {
        for legacy in ["watching", "generating", "ready", "posted"] {
            XCTAssertEqual(KairosState.decode(Data(#"{"state":"\#(legacy)"}"#.utf8))?.phase.rawValue, legacy)
        }
        let both = #"{"state":"watching","phase":"decision"}"#
        XCTAssertEqual(KairosState.decode(Data(both.utf8))?.phase, .decision, "phase wins over state")
    }

    func testReadsEveryField() {
        let body = #"""
            {"phase":"ready","sentence":" Polar shipped. ","detail":"angle","title":"T","videoId":"v9",
             "channels":["LinkedIn","","TikTok"],"source":"creem.io/pricing","monitors":3,
             "reason":{"event":"Polar shipped usage billing","score":86,"angle":"For solo founders"},
             "progress":{"done":2,"total":3},"thumbnailUrl":"http://localhost:3100/t.jpg"}
            """#
        XCTAssertEqual(
            KairosState.decode(Data(body.utf8)),
            KairosState(
                phase: .ready,
                sentence: "Polar shipped.",
                detail: "angle",
                title: "T",
                videoId: "v9",
                channels: ["LinkedIn", "TikTok"],
                source: "creem.io/pricing",
                monitors: 3,
                reason: KairosReason(event: "Polar shipped usage billing", score: 86, angle: "For solo founders"),
                progress: KairosProgress(done: 2, total: 3),
                thumbnailURL: URL(string: "http://localhost:3100/t.jpg")
            )
        )
    }

    func testOneChannelFieldIsAListOfOne() {
        let body = #"{"phase":"posted","channel":"LinkedIn"}"#
        XCTAssertEqual(KairosState.decode(Data(body.utf8))?.channels, ["LinkedIn"])
    }

    func testEmptyAndMissingFieldsAreNil() {
        let body = #"{"phase":"watching","title":"","channel":null,"monitors":0,"reason":{"score":3},"progress":{"done":0,"total":0}}"#
        XCTAssertEqual(KairosState.decode(Data(body.utf8)), .watching)
    }

    func testUnknownPhaseOrOtherShapeIsNoAnswer() {
        XCTAssertNil(KairosState.decode(Data(#"{"phase":"exploding"}"#.utf8)))
        XCTAssertNil(KairosState.decode(Data(#"{"state":"research"}"#.utf8)), "state keeps its older four values")
        XCTAssertNil(KairosState.decode(Data("<html>404</html>".utf8)))
        XCTAssertNil(KairosState.decode(Data(#"{"title":"no phase"}"#.utf8)))
    }

    func testHeadlinesSpeakInNews() {
        XCTAssertEqual(KairosState(phase: .research).headline, "Learning your market")
        XCTAssertEqual(KairosState(phase: .research, source: "creem.io/pricing").stepLine, "Reading creem.io/pricing")
        XCTAssertEqual(
            KairosState(phase: .research, competitors: ["Polar", "Paddle", "Stripe", "Lemon"]).headline,
            "Found your competitors: Polar, Paddle, Stripe"
        )
        XCTAssertEqual(KairosState(phase: .monitors, competitors: ["Polar", "Paddle", "Stripe"], topics: 3).headline, "Now watching Polar, Paddle and 3 topics")
        XCTAssertEqual(KairosState(phase: .watching, monitors: 5).headline, "All quiet")
        let passing = KairosState(phase: .decision, reason: KairosReason(event: "Polar shipped usage billing", score: 86, signals: 4))
        XCTAssertEqual(passing.headline, "Polar shipped usage billing. It is getting traction.")
        XCTAssertEqual(passing.stepLine, "4 sources picking it up · starting a video")
        let below = KairosState(phase: .decision, reason: KairosReason(event: "Paddle changed its docs.", score: 31, passes: false))
        XCTAssertEqual(below.headline, "Paddle changed its docs. Not worth a video.")
        let trend = KairosState(phase: .generating, reason: KairosReason(event: "AI pricing in credits", kind: .trend))
        XCTAssertEqual(trend.headline, "“AI pricing in credits” is going off")
        XCTAssertEqual(trend.stepLine, "Generating with Higgsfield")
        XCTAssertEqual(KairosState(phase: .ready, subject: "Polar", duration: 18).headline, "Your video on Polar is ready")
        XCTAssertEqual(KairosState(phase: .ready, duration: 18).stepLine, "Made with Higgsfield · 0:18")
        let posting = KairosState(phase: .posted, channels: ["LinkedIn", "X", "YouTube"], postedTo: ["LinkedIn", "X"])
        XCTAssertEqual(posting.headline, "Live on LinkedIn and X")
        XCTAssertEqual(posting.stepLine, "YouTube uploading")
        XCTAssertEqual(posting.caption, "2 of 3")
    }

    func testEveryDemoHeadlineIsAtMostEightWords() {
        var loop = DemoLoop(now: 0)
        var now: TimeInterval = 0
        for _ in 0..<(2 * DemoLoop.frames.count) {
            let words = loop.state.headline.split(separator: " ").count
            XCTAssertLessThanOrEqual(words, 8, loop.state.headline)
            now += loop.frame.seconds
            loop.tick(now: now)
        }
    }

    func testWorkerAndTileMarks() {
        XCTAssertEqual(KairosState(phase: .research).worker, "Keenable")
        XCTAssertEqual(KairosState(phase: .generating).worker, "Higgsfield")
        XCTAssertEqual(KairosState(phase: .research, source: "polar.sh", company: "creem.io").tileName, "polar.sh")
        XCTAssertEqual(KairosState(phase: .watching, company: "creem.io").tileName, "creem.io")
        XCTAssertEqual(BrandMark.file(for: "polar.sh/changelog"), "polar.png")
        XCTAssertEqual(BrandMark.file(for: "X"), "x.svg")
        XCTAssertEqual(BrandMark.file(for: "x.com/polar_sh"), "x.svg")
        XCTAssertNil(BrandMark.file(for: "example.org"))
    }

    func testServerWordsWin() {
        let state = KairosState(phase: .research, sentence: "Reading the docs", detail: "Day one", source: "x.com")
        XCTAssertEqual(state.headline, "Reading the docs")
        XCTAssertEqual(state.stepLine, "Day one")
    }

    func testTimelineFillsFinishedRingsCurrent() {
        let generating = KairosState(phase: .generating)
        XCTAssertEqual(TimelineStop.allCases.map(generating.status(of:)), [.done, .done, .done, .done, .current, .upcoming])
        XCTAssertEqual(KairosState(phase: .ready).status(of: .video), .current, "ready is still the video's dot")
        XCTAssertEqual(KairosState(phase: .research).status(of: .research), .current)
    }

    func testOnlyWatchingSlimsThePanel() {
        XCTAssertEqual(KairosPhase.allCases.filter(\.isSlim), [.watching])
    }

    func testRejectedReadyVideoShowsAsWatchingUntilAnotherIsReady() {
        let ready = KairosState(phase: .ready, title: "A", videoId: "v1", monitors: 3)
        XCTAssertEqual(ready.shown(dismissed: "v1"), KairosState(phase: .watching, monitors: 3))
        XCTAssertEqual(ready.shown(dismissed: "v0"), ready)
        XCTAssertEqual(ready.shown(dismissed: nil), ready)
        let generating = KairosState(phase: .generating, videoId: "v1")
        XCTAssertEqual(generating.shown(dismissed: "v1"), generating)
    }

    func testApprovalTheServerDidNotTakeReadsAsApprovedHere() {
        let ready = KairosState(phase: .ready, videoId: "v1")
        let shown = ready.shown(dismissed: nil, approved: "v1")
        XCTAssertEqual(shown.phase, .posted)
        XCTAssertEqual(shown.stepLine, "Approved on this Mac")
        XCTAssertEqual(ready.shown(dismissed: nil, approved: "v0"), ready)
    }

    func testGlyphsAreSFSymbolNames() {
        XCTAssertEqual(KairosGlyph.channel("TikTok"), "music.note")
        XCTAssertEqual(KairosGlyph.channel("X"), "at")
        XCTAssertEqual(KairosGlyph.channel("Mastodon"), "paperplane.fill")
    }

    func testDemoLoopPlaysTheWholeFlowInAboutThirtySeconds() {
        XCTAssertEqual(DemoLoop.roundSeconds, 32, accuracy: 3)
        var loop = DemoLoop(now: 0)
        var now: TimeInterval = 0
        var seen: [KairosPhase] = [loop.state.phase]
        XCTAssertEqual(loop.state.stepLine, "Reading creem.io/pricing")
        while loop.round == 0 {
            now += loop.frame.seconds
            loop.tick(now: now)
            if loop.round == 0, seen.last != loop.state.phase { seen.append(loop.state.phase) }
        }
        XCTAssertEqual(
            seen,
            [.research, .monitors, .watching, .decision, .watching, .decision, .generating, .ready, .posted],
            "an event below the bar first, then one that makes it"
        )
        XCTAssertEqual(loop.state.phase, .research, "and round again")
    }

    func testDemoDecisionCarriesItsReason() {
        var loop = DemoLoop(now: 0)
        var now: TimeInterval = 0
        while loop.state.phase != .decision {
            now += loop.frame.seconds
            loop.tick(now: now)
        }
        XCTAssertEqual(loop.state.headline, "Paddle changed its docs. Not worth a video.")
        repeat {
            now += loop.frame.seconds
            loop.tick(now: now)
        } while loop.state.phase != .decision
        XCTAssertEqual(loop.state.headline, "Polar shipped usage billing. It is getting traction.")
        XCTAssertEqual(loop.state.reason?.score, 86)
    }

    func testDemoApproveAndRejectActOnlyOnAReadyVideo() {
        var loop = DemoLoop(now: 0)
        loop.reject(now: 0)
        loop.approve(now: 0)
        XCTAssertEqual(loop.index, 0)
        var now: TimeInterval = 0
        while loop.state.phase != .ready {
            now += loop.frame.seconds
            loop.tick(now: now)
        }
        var approved = loop
        approved.approve(now: now)
        XCTAssertEqual(approved.state.phase, .posted)
        loop.reject(now: now)
        XCTAssertEqual(loop.state.phase, .watching, "one video at a time: a rejected one goes back to watching")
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
