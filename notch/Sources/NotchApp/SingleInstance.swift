import AppKit
import os

/// One notch at a time: copies of the app fight over the notch and its keyboard, so a second
/// copy leaves at launch. The app runs as a bare executable without a bundle identifier, so a
/// copy is any other process with the same bundle identifier, or, without one, the same
/// executable name (a debug build, a release build and another worktree's build all count).
enum SingleInstance {
    struct Process: Equatable {
        var pid: pid_t
        var bundleIdentifier: String?
        var executableName: String?
    }

    static let log = Logger(subsystem: "kairos.notch", category: "launch")

    /// The processes among `running` that are copies of `me`.
    static func copies(of me: Process, among running: [Process]) -> [Process] {
        running.filter { other in
            guard other.pid != me.pid else { return false }
            if let id = me.bundleIdentifier { return other.bundleIdentifier == id }
            return me.executableName != nil && other.executableName == me.executableName
        }
    }

    /// Ends this process when another copy is already running, after saying so.
    @MainActor
    static func leaveIfAnotherIsRunning() {
        let me = Process(
            pid: ProcessInfo.processInfo.processIdentifier,
            bundleIdentifier: Bundle.main.bundleIdentifier,
            executableName: Bundle.main.executableURL?.lastPathComponent
        )
        let running = NSWorkspace.shared.runningApplications.map {
            Process(pid: $0.processIdentifier, bundleIdentifier: $0.bundleIdentifier, executableName: $0.executableURL?.lastPathComponent)
        }
        guard let other = copies(of: me, among: running).first else { return }
        log.error("another copy is running (pid \(other.pid)); leaving")
        FileHandle.standardError.write(Data("The Kairos notch is already running (pid \(other.pid)). Quit it first.\n".utf8))
        exit(0)
    }
}
