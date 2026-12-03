// swift-tools-version: 5.9

import PackageDescription

let strictConcurrency: [SwiftSetting] = [.enableUpcomingFeature("StrictConcurrency")]

// The notch chrome comes from many-minions' notch app, which builds on OpenNook. See README.md.
let package = Package(
    name: "KairosNotch",
    platforms: [
        // OpenNook's floor.
        .macOS("15.0")
    ],
    products: [
        .executable(name: "KairosNotch", targets: ["NotchExecutable"]),
        .library(name: "NotchApp", targets: ["NotchApp"]),
    ],
    dependencies: [
        // The same OpenNook revision many-minions pins: its shape, springs and backdrop are what
        // the chrome code here was written against.
        .package(
            url: "https://github.com/twinkling-reality/opennook.git",
            revision: "647284604fd26fde9ac49addd0b599d9161048a1"
        )
    ],
    targets: [
        .target(
            name: "NotchApp",
            dependencies: [.product(name: "NookApp", package: "opennook")],
            path: "Sources/NotchApp",
            // The brand marks the panel shows, byte for byte as their owners serve them (SOURCES.md).
            resources: [.copy("Resources/Brands")],
            swiftSettings: strictConcurrency
        ),
        .executableTarget(
            name: "NotchExecutable",
            dependencies: ["NotchApp"],
            path: "Sources/NotchExecutable",
            swiftSettings: strictConcurrency
        ),
        .testTarget(
            name: "NotchAppTests",
            dependencies: ["NotchApp"],
            path: "Tests/NotchAppTests",
            swiftSettings: strictConcurrency
        ),
    ]
)
