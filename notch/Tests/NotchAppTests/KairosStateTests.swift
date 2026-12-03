import XCTest

@testable import NotchApp

final class KairosStateTests: XCTestCase {
    func testReadsTheContract() {
        let body = #"""
            {"phase":"posted","headline":" Live on LinkedIn ","subline":"Instagram uploading",
             "company":{"name":"Creem","domain":"creem.io","logoUrl":"http://localhost:3100/l/creem.png"},
             "sources":[{"name":"polar.sh","logoUrl":"http://localhost:3100/l/polar.png"},{"name":"","logoUrl":null}],
             "counter":"12 pages · 3 findings",
             "reason":{"event":"Polar shipped usage billing","score":86,"threshold":80,"angle":"For solo founders"},
             "video":{"id":"v9","thumbUrl":"http://localhost:3100/t.jpg","durationSec":18},
             "channels":[{"name":"LinkedIn","state":"posted"},{"name":"Instagram","state":"pending"}],
             "mode":"autopilot","seq":123}
            """#
        let state = KairosState.decode(Data(body.utf8))
        XCTAssertEqual(state?.phase, .posted)
        XCTAssertEqual(state?.headline, "Live on LinkedIn")
        XCTAssertEqual(state?.stepLine, "Instagram uploading")
        XCTAssertEqual(state?.company, "creem.io")
        XCTAssertEqual(state?.logoURL(for: "creem.io"), URL(string: "http://localhost:3100/l/creem.png"))
        XCTAssertEqual(state?.logoURL(for: "Creem"), URL(string: "http://localhost:3100/l/creem.png"))
        XCTAssertEqual(state?.jobs.map(\.name), ["polar.sh"])
        XCTAssertEqual(state?.counterText, "12 pages · 3 findings")
        XCTAssertEqual(state?.reason, KairosReason(event: "Polar shipped usage billing", score: 86, angle: "For solo founders", passes: true, needs: 80))
        XCTAssertEqual(state?.videoId, "v9")
        XCTAssertEqual(state?.thumbnailURL, URL(string: "http://localhost:3100/t.jpg"))
        XCTAssertEqual(state?.duration, 18)
        XCTAssertEqual(state?.channels, ["LinkedIn", "Instagram"])
        XCTAssertEqual(state?.postedTo, ["LinkedIn"])
        XCTAssertEqual(state?.mode, .autopilot)
        XCTAssertEqual(state?.seq, 123)
    }

    func testAnEventUnderTheThresholdIsNotShown() {
        let body = #"{"phase":"decision","mode":"review","reason":{"event":"Paddle changed its docs","score":31,"threshold":80}}"#
        let state = KairosState.decode(Data(body.utf8))
        XCTAssertEqual(state?.reason?.passes, false)
        let shown = state?.shown(dismissed: nil)
        XCTAssertEqual(shown?.phase, .watching, "below the bar the notch stays in calm watching")
        XCTAssertEqual(shown?.headline, "All quiet")
        XCTAssertNil(shown?.reason)
    }

    func testIdleAndAskContextSpeak() {
        XCTAssertEqual(KairosState.decode(Data(#"{"phase":"idle"}"#.utf8))?.headline, "Start on the website")
        XCTAssertEqual(KairosState.decode(Data(#"{"phase":"ask_context"}"#.utf8))?.headline, "Add a file on the website")
        XCTAssertEqual(TimelineStop.allCases.map(KairosState(phase: .idle).status(of:)), Array(repeating: .upcoming, count: 6))
    }

    func testEmptyAndMissingFieldsAreNil() {
        let body = #"{"phase":"watching","headline":"","company":{"name":""},"video":{"durationSec":0},"reason":{"score":3}}"#
        XCTAssertEqual(KairosState.decode(Data(body.utf8)), .watching)
    }

    func testDecodesEveryPhase() {
        for phase in KairosPhase.allCases {
            XCTAssertEqual(KairosState.decode(Data(#"{"phase":"\#(phase.rawValue)"}"#.utf8))?.phase, phase)
        }
    }

    func testUnknownPhaseOrOtherShapeIsNoAnswer() {
        XCTAssertNil(KairosState.decode(Data(#"{"phase":"exploding"}"#.utf8)))
        XCTAssertNil(KairosState.decode(Data(#"{"state":"watching"}"#.utf8)), "phase is required")
        XCTAssertNil(KairosState.decode(Data("<html>404</html>".utf8)))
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
        let passing = KairosState(phase: .decision, reason: KairosReason(event: "Polar shipped usage billing", score: 87, needs: 80))
        XCTAssertEqual(passing.headline, "Polar shipped usage billing. This might blow up.")
        XCTAssertEqual(passing.stepLine, "Confidence 87% · needs 80")
        let trend = KairosState(phase: .generating, reason: KairosReason(event: "AI pricing in credits", kind: .trend))
        XCTAssertEqual(trend.headline, "“AI pricing in credits” is going off")
        XCTAssertEqual(trend.stepLine, "Generating with Higgsfield")
        XCTAssertEqual(KairosState(phase: .ready, subject: "Polar", duration: 18).headline, "Your video on Polar is ready")
        XCTAssertEqual(KairosState(phase: .ready, duration: 18).stepLine, "Made with Higgsfield · 0:18")
        let posting = KairosState(phase: .posted, channels: ["LinkedIn", "Instagram"], postedTo: ["LinkedIn"])
        XCTAssertEqual(posting.headline, "Live on LinkedIn")
        XCTAssertEqual(posting.stepLine, "Instagram uploading")
        XCTAssertEqual(posting.caption, "1 of 2")
    }

    func testWorkerAndTileMarks() {
        XCTAssertEqual(KairosState(phase: .research).worker, "Keenable")
        XCTAssertEqual(KairosState(phase: .generating).worker, "Higgsfield")
        XCTAssertEqual(KairosState(phase: .research, source: "polar.sh", company: "creem.io").tileName, "polar.sh")
        XCTAssertEqual(KairosState(phase: .watching, company: "creem.io").tileName, "creem.io")
        XCTAssertEqual(BrandMark.file(for: "polar.sh/changelog"), "polar.png")
        XCTAssertEqual(BrandMark.file(for: "Instagram"), "instagram.svg")
        XCTAssertEqual(BrandMark.file(for: "linkedin.com/company/polar-sh"), "linkedin.svg")
        XCTAssertNil(BrandMark.file(for: "X"), "no X: LinkedIn and Instagram only")
        XCTAssertNil(BrandMark.file(for: "example.org"))
    }

    func testServerWordsWin() {
        let state = KairosState(phase: .research, sentence: "Reading the docs", detail: "Day one", source: "linkedin.com")
        XCTAssertEqual(state.headline, "Reading the docs")
        XCTAssertEqual(state.stepLine, "Day one")
    }

    func testTimelineFillsFinishedRingsCurrent() {
        let generating = KairosState(phase: .generating)
        XCTAssertEqual(TimelineStop.allCases.map(generating.status(of:)), [.done, .done, .done, .done, .current, .upcoming])
        XCTAssertEqual(KairosState(phase: .ready).status(of: .video), .current, "ready is still the video's dot")
        XCTAssertEqual(KairosState(phase: .research).status(of: .research), .current)
    }

    func testWatchingAndTheWebsitesQuestionsSlimThePanel() {
        XCTAssertEqual(KairosPhase.allCases.filter(\.isSlim), [.idle, .askChannels, .askContext, .watching])
    }

    func testThePanelOpensOnlyForAYesAndAPost() {
        let review = KairosPhase.allCases.filter { !KairosState(phase: $0).quiet }
        XCTAssertEqual(review, [.decision, .ready, .posted], "Review: a decision, a ready video, a post")
        let yolo = KairosPhase.allCases.filter { !KairosState(phase: $0, mode: .autopilot).quiet }
        XCTAssertEqual(yolo, [.posted], "Yolo: only a post")
    }

    func testTheWebsitesQuestionsPointAtTheWebsite() {
        XCTAssertEqual(KairosPhase.allCases.filter(\.asksOnWebsite), [.idle, .askChannels, .askContext])
        XCTAssertEqual(KairosState(phase: .idle).headline, "Start on the website")
        XCTAssertEqual(KairosState(phase: .askChannels).headline, "Pick your channels on the website")
        XCTAssertEqual(KairosState(phase: .askContext).headline, "Add a file on the website")
        // The server's headline there is the website's own question ("Paste your website"), which
        // the notch cannot answer.
        let served = KairosState.decode(Data(#"{"phase":"idle","headline":"Paste your website","subline":"Kairos reads it"}"#.utf8))
        XCTAssertEqual(served?.headline, "Start on the website")
        XCTAssertEqual(served?.stepLine, "The notch opens when a video needs your yes")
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
        XCTAssertEqual(KairosGlyph.channel("Mastodon"), "paperplane.fill")
    }

    // MARK: The built-in demo, presenter in control

    /// Ticks the loop on by `seconds`, in small steps, and returns the new time.
    private func run(_ loop: inout DemoLoop, from now: TimeInterval, for seconds: TimeInterval) -> TimeInterval {
        var t = now
        while t < now + seconds {
            t += 0.1
            loop.tick(now: t)
        }
        return t
    }

    func testDemoWaitsAtEveryPresenterStop() {
        var loop = DemoLoop(now: 0)
        var now = run(&loop, from: 0, for: 100)
        XCTAssertEqual(loop.state.phase, .idle, "idle waits for a website")
        XCTAssertEqual(loop.state.headline, "Start on the website")
        loop.start(now: now)
        XCTAssertEqual(loop.state.phase, .askChannels, "where to post is asked right after the website")
        XCTAssertEqual(loop.state.headline, "Pick your channels on the website")
        now = run(&loop, from: now, for: 100)
        XCTAssertEqual(loop.state.phase, .askChannels, "it waits for Done")
        loop.pick([(name: "LinkedIn", perWeek: 3), (name: "Instagram", perWeek: 1)], now: now)
        XCTAssertEqual(loop.state.phase, .research)
        XCTAssertEqual(loop.state.source, "linkedin.com/company/polar-sh", "research ran meanwhile and goes on from where it is")
        loop.restart(now: now)
        loop.start(now: now)
        loop.pick([(name: "LinkedIn", perWeek: 3), (name: "Instagram", perWeek: 1)], now: now)
        XCTAssertEqual(loop.state.source, "creem.io/pricing")
        now = run(&loop, from: now, for: 11.9)
        XCTAssertEqual(loop.state.phase, .research, "research runs longest, about twelve seconds")
        now = run(&loop, from: now, for: 0.5)
        XCTAssertEqual(loop.state.phase, .askContext)
        now = run(&loop, from: now, for: 100)
        XCTAssertEqual(loop.state.phase, .askContext, "the question waits for a drop or Skip")
        loop.proceed(now: now)
        XCTAssertEqual(loop.state.phase, .monitors)
        now = run(&loop, from: now, for: 3.2)
        XCTAssertEqual(loop.state.phase, .watching)
        now = run(&loop, from: now, for: 1000)
        XCTAssertEqual(loop.state.phase, .watching, "watching stays calm until something happens")
        XCTAssertEqual(loop.state.headline, "All quiet")
        XCTAssertTrue(loop.state.stepLine.hasPrefix("Last check "))
        loop.event(now: now)
        XCTAssertEqual(loop.state.phase, .decision)
        XCTAssertEqual(loop.state.headline, "Polar shipped usage billing. This might blow up.")
        XCTAssertEqual(loop.state.stepLine, "Confidence 87% · needs 80")
        XCTAssertEqual(loop.state.reason?.why.count, 3)
        now = run(&loop, from: now, for: 100)
        XCTAssertEqual(loop.state.phase, .decision, "nothing is made until Make a video is clicked")
        loop.make(now: now)
        XCTAssertEqual(loop.state.phase, .generating)
        now = run(&loop, from: now, for: 5)
        XCTAssertEqual(loop.state.phase, .ready)
        now = run(&loop, from: now, for: 100)
        XCTAssertEqual(loop.state.phase, .ready, "a ready video waits for Approve or Reject")
        loop.approve(now: now)
        XCTAssertEqual(loop.state.phase, .posted)
        XCTAssertEqual(loop.state.channels, ["LinkedIn", "Instagram"], "posting goes to the picked channels")
        now = run(&loop, from: now, for: 6.2)
        XCTAssertEqual(loop.state.phase, .watching, "posted goes back to watching")
        XCTAssertEqual(loop.round, 1)
        XCTAssertTrue(loop.state.demo)
    }

    func testCadenceLeavesOutAChannelThatUsedItsWeek() {
        var loop = DemoLoop(now: 0)
        loop.start(now: 0)
        loop.pick([(name: "LinkedIn", perWeek: 3), (name: "Instagram", perWeek: 1)], now: 0)
        while loop.state.phase != .watching { loop.next(now: 0) }
        loop.event(now: 0)
        XCTAssertEqual(loop.state.goesTo, ["LinkedIn", "Instagram"])
        while loop.state.phase != .watching { loop.next(now: 0) }
        XCTAssertEqual(loop.state.usedThisWeek, ["LinkedIn": 1, "Instagram": 1])
        loop.event(now: 0)
        XCTAssertEqual(loop.state.goesTo, ["LinkedIn"], "Instagram's one post this week is used")
        XCTAssertEqual(loop.state.nextWeek, ["Instagram"])
        XCTAssertEqual(loop.state.caption, "Instagram next week")
        while loop.state.phase != .posted { loop.next(now: 0) }
        XCTAssertEqual(loop.state.channels, ["LinkedIn"], "and it is left out of that post")
    }

    func testReadsCadenceFromTheContract() {
        let body = #"{"phase":"decision","reason":{"event":"E","score":87,"threshold":80},"channels":[{"name":"LinkedIn","picked":true,"perWeek":3,"usedThisWeek":1},{"name":"Instagram","picked":true,"perWeek":1,"usedThisWeek":1},{"name":"TikTok","picked":false}]}"#
        let state = KairosState.decode(Data(body.utf8))
        XCTAssertEqual(state?.picked, ["LinkedIn", "Instagram"])
        XCTAssertEqual(state?.goesTo, ["LinkedIn"])
        XCTAssertEqual(state?.nextWeek, ["Instagram"])
    }

    func testNextWalksEveryStopAndRestartGoesBackToIdle() {
        var loop = DemoLoop(now: 0)
        var seen: [KairosPhase] = []
        for _ in 0..<30 {
            if seen.last != loop.state.phase { seen.append(loop.state.phase) }
            if loop.state.phase == .posted, seen.count > 8 { break }
            loop.next(now: 0)
        }
        XCTAssertEqual(seen, [.idle, .askChannels, .research, .askContext, .monitors, .watching, .decision, .generating, .ready, .posted])
        loop.restart(now: 0)
        XCTAssertEqual(loop.state.phase, .idle)
    }

    func testSkipOnADecisionGoesBackToWatching() {
        var loop = DemoLoop(now: 0)
        while loop.state.phase != .watching { loop.next(now: 0) }
        loop.event(now: 0)
        XCTAssertNotNil(loop.state.reason?.id)
        loop.skipEvent(now: 0)
        XCTAssertEqual(loop.state.phase, .watching)
        loop.make(now: 0)
        XCTAssertEqual(loop.state.phase, .watching, "Make a video acts only on a decision")
    }

    func testDemoRejectGoesBackToWatching() {
        var loop = DemoLoop(now: 0)
        loop.reject(now: 0)
        loop.approve(now: 0)
        XCTAssertEqual(loop.state.phase, .idle, "approve and reject act only on a ready video")
        while loop.state.phase != .ready { loop.next(now: 0) }
        loop.reject(now: 0)
        XCTAssertEqual(loop.state.phase, .watching, "one video at a time: a rejected one goes back to watching")
    }

    func testEveryDemoHeadlineIsAtMostEightWords() {
        for script in [DemoScript.creem, .keenable] {
            var loop = DemoLoop(now: 0, script: script)
            for _ in 0..<loop.frames.count {
                XCTAssertLessThanOrEqual(loop.state.headline.split(separator: " ").count, 8, loop.state.headline)
                if loop.state.phase != .idle { XCTAssertEqual(loop.state.company, script.company) }
                loop.next(now: 0)
            }
        }
    }

    func testDemoCompanyComesFromTheLaunch() {
        XCTAssertEqual(DemoScript.named(nil).company, "creem.io")
        XCTAssertEqual(DemoScript.named("KEENABLE").company, "keenable.ai")
        XCTAssertEqual(DemoScript.named("other").company, "creem.io")
    }

    func testReadsTheDemoFlagAndReasons() {
        let body = #"{"phase":"decision","demo":true,"reason":{"id":"e7","event":"E","score":87,"threshold":80,"reasons":["a","","b","c"]}}"#
        let state = KairosState.decode(Data(body.utf8))
        XCTAssertEqual(state?.demo, true)
        XCTAssertEqual(state?.reason?.id, "e7")
        XCTAssertEqual(state?.reason?.why, ["a", "b", "c"])
    }

    func testYoloAsksNothingAndSpeaksUpOnlyWhenPosted() {
        var loop = DemoLoop(now: 0)
        loop.setMode(.autopilot)
        while loop.state.phase != .watching { loop.next(now: 0) }
        XCTAssertTrue(loop.state.quiet)
        loop.event(now: 0)
        XCTAssertTrue(loop.state.quiet, "found something is not shown in Yolo")
        var now = run(&loop, from: 0, for: 2.2)
        XCTAssertEqual(loop.state.phase, .generating, "Yolo makes the video without a click")
        now = run(&loop, from: now, for: 5)
        XCTAssertEqual(loop.state.phase, .ready)
        now = run(&loop, from: now, for: 2.2)
        XCTAssertEqual(loop.state.phase, .posted, "and posts it without a click")
        XCTAssertFalse(loop.state.quiet)
        XCTAssertEqual(loop.state.headline, "Posted: Polar shipped usage billing")
        now = run(&loop, from: now, for: 1.6)
        XCTAssertEqual(loop.state.stepLine, "Live on LinkedIn and Instagram · 0:18 · score 87")
        loop.takeDown(now: now)
        XCTAssertEqual(loop.state.phase, .watching)
    }

    func testReviewNeverMovesPastAButton() {
        var loop = DemoLoop(now: 0)
        var now: TimeInterval = 0
        for _ in 0..<40 {
            if [.idle, .askChannels, .askContext, .watching, .ready].contains(loop.state.phase)
                || (loop.state.phase == .decision && loop.state.reason?.passes == true) {
                let phase = loop.state.phase
                now = run(&loop, from: now, for: 60)
                XCTAssertEqual(loop.state.phase, phase, "\(phase) waits for its button")
            }
            loop.next(now: now)
        }
    }

    func testReadsPickedChannelsAndYolo() {
        let body = #"{"phase":"ask_channels","mode":"autopilot","channels":[{"name":"LinkedIn","picked":true},{"name":"Instagram","picked":false}]}"#
        let state = KairosState.decode(Data(body.utf8))
        XCTAssertEqual(state?.phase, .askChannels)
        XCTAssertEqual(state?.picked, ["LinkedIn"])
        XCTAssertEqual(state?.yolo, true)
        XCTAssertEqual(state?.quiet, true, "a question the website asks never opens the notch")
    }

    func testAFieldOfAnUnexpectedTypeDoesNotLoseTheState() {
        // The frontend's live shape on 2026-12-03: counter as a number, nulls, extra fields.
        let body = #"{"phase":"ask_channels","headline":"Where should videos go?","company":{"name":"Keenable","domain":"keenable.ai","logoUrl":"http://localhost:3100/brand/keenable.png"},"sources":[],"counter":0,"reason":null,"video":null,"channels":[{"id":"linkedin","name":"LinkedIn","picked":false,"perWeek":3,"usedThisWeek":0,"state":"off"}],"mode":"review","seq":1046,"canvasOpen":true}"#
        let state = KairosState.decode(Data(body.utf8))
        XCTAssertEqual(state?.phase, .askChannels)
        XCTAssertEqual(state?.company, "keenable.ai", "the domain names the company, as it matches its mark")
        XCTAssertNil(state?.counterText)
        XCTAssertEqual(state?.perWeek["LinkedIn"], 3, "an unpicked chip starts at the server's cadence")
        XCTAssertEqual(state?.picked, [])
    }

    func testReadsTheReferenceVideo() {
        let body = #"{"phase":"decision","counter":3,"reason":{"event":"E","score":87,"threshold":80,"reference":{"thumbUrl":"http://x.test/t.jpg","sourceName":"LinkedIn","views":412000,"ageLabel":"2 days","format":"founder to camera, 18s"}}}"#
        let state = KairosState.decode(Data(body.utf8))
        XCTAssertEqual(state?.reference?.source, "LinkedIn")
        XCTAssertEqual(state?.reference?.views, "412k")
        XCTAssertEqual(state?.reference?.foundLine, "Found by Keenable · 412k views · 2 days")
        XCTAssertEqual(state?.counterText, "3 findings", "the frontend's number counts findings")
        let top = #"{"phase":"generating","reference":{"sourceName":"Instagram","views":"1.2M"}}"#
        let generating = KairosState.decode(Data(top.utf8))
        XCTAssertEqual(generating?.reference?.views, "1.2M")
        XCTAssertEqual(generating?.caption, "Remaking in your brand")
        XCTAssertNil(KairosState.decode(Data(#"{"phase":"decision","reference":{}}"#.utf8))?.reference)
        XCTAssertEqual(Words.short(1_200_000), "1.2M")
    }

    func testTheDemoHandsTheReferenceToHiggsfield() {
        var loop = DemoLoop(now: 0)
        while loop.state.phase != .watching { loop.next(now: 0) }
        XCTAssertNil(loop.state.reference)
        loop.event(now: 0)
        XCTAssertEqual(loop.state.reference?.source, "LinkedIn")
        XCTAssertNil(loop.state.reference?.thumbURL, "demo copy shows a neutral still, never a person")
        loop.make(now: 0)
        XCTAssertEqual(loop.state.headline, "Polar shipped usage billing")
        XCTAssertNotNil(loop.state.reference)
    }
}
