<!-- Source: https://kiro.dev/docs/getting-started/installation.md | fetched 2026-12-02 | verbatim copy -->

> ## Documentation Index
> Fetch the complete documentation index at: https://kiro.dev/llms.txt
> Use this file to discover all available pages before exploring further.

# Installation

> Install Kiro as an IDE, CLI, web app, or mobile app and start building in minutes.

Kiro is available as a desktop IDE, an extension for VS Code, a command-line interface, a web app, a mobile app, and a personal AI agent (Crew). Pick the surface that fits your workflow. You can use more than one, and your `.kiro` configuration is shared across all of them.

## System requirements

**IDE** - macOS (Intel + Apple Silicon), Windows 10/11 on x64 or ARM64, or Linux (Ubuntu 24+, Debian 13+, Fedora 40+, Arch, Mint 22+) on x86_64 or ARM64.

**VS Code** - Visual Studio Code 1.145 or later on macOS, Windows, or Linux (x64 or ARM64). Local workspaces only.

**CLI** - macOS, Windows 11 (PowerShell), or Linux (glibc 2.34+ or musl variant).

**Web** - Any modern browser. No local installation required.

**Mobile** - Android 10 or later, through Google Play. On iPhone with iOS 26 or later, use [**Kiro Enterprise** from the App Store](https://apps.apple.com/us/app/kiro-enterprise/id6828098828) for organization sign-in only, or the existing **Kiro app through Apple TestFlight** for social login with Google or GitHub, or sign-in with AWS Builder ID. See [Mobile requirements](https://kiro.dev/docs/mobile/setup.md#requirements).

**Crew** - macOS, Linux (x86_64 and ARM), or Windows. Python 3.9+ required for source installs.

## Install Kiro

    IDE
    VS Code
    CLI
    Web
    Mobile
    Crew

### Download Kiro

Go to [kiro.dev](https://kiro.dev) and download the installer for your operating system (macOS, Windows, or Linux).

      
### Run the installer

Open the downloaded file and follow the installation instructions for your platform.

      
### Sign in

When you open Kiro for the first time, sign in with a provider of your choice (Google, GitHub, AWS Builder ID, or organization identity). Learn more about [authentication](https://kiro.dev/docs/getting-started/authentication.md).

      
### Import settings (optional)

You can [import your VS Code settings and extensions](https://kiro.dev/docs/upgrade-guides/migrating-from-vscode.md). If you use another editor, skip this step and select your preferred theme.

      
### Open a project

From the welcome page, open a folder to start your first session. See [Your first project](https://kiro.dev/docs/getting-started/first-project.md) for a guided walkthrough.

### Install Kiro for VS Code

Install [Kiro from the Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=kiro.kiro-for-vscode), or search for **Kiro** in the Extensions view.

      
### Check your VS Code version

Kiro for VS Code requires Visual Studio Code 1.145 or later.

      
### Sign in

Run **Kiro: Sign In** from the Command Palette. See [Kiro for VS Code setup](https://kiro.dev/docs/extensions/vscode/setup.md).

### Install the CLI

**macOS (Homebrew):**

        `brew install kiro-cli`

        The Homebrew cask installs the `kiro-cli` binary and links it into Homebrew's binary directory.

        **macOS and Linux (install script):**

        `curl -fsSL https://cli.kiro.dev/install | bash`

        **Windows (PowerShell):**

        `irm 'https://cli.kiro.dev/install.ps1' | iex`

        Windows requires Windows 11 and Windows Terminal or PowerShell (not Command Prompt).

      
### Authenticate

Run `kiro-cli` and follow the browser sign-in prompt. See [Authentication](https://kiro.dev/docs/getting-started/authentication.md) for details.

      
### Start building

Open a project directory and start a chat session:

        ```bash
        cd my-project
        kiro-cli chat
        ```

    

    ### Linux alternative installs

    The one-liner above works on most Linux distributions. If you prefer a specific package format or have an older glibc version, use one of the options below.

    #### Check your glibc version

    The standard zip install requires glibc 2.34 or newer. Check your version:

    ```bash
    ldd --version
    ```

    If the version is older than 2.34, use the musl variant instead.

    #### Amazon Linux 2023 and 2027 (RPM repository)

    On Amazon Linux 2023 and Amazon Linux 2027 (x86_64 and aarch64), Kiro CLI installs from the official RPM repository, so installs, upgrades, and removal go through `dnf`.

    Add the repository:

    `sudo curl --proto '=https' --tlsv1.2 -sSf https://prod.download.cli.kiro.dev/rpm/kiro-cli.repo -o /etc/yum.repos.d/kiro-cli.repo`

    Install the package:

    ```bash
    sudo dnf install kiro-cli
    ```

    On first install, `dnf` asks you to import the repository's GPG signing key. Confirm the fingerprint matches before accepting:

    ```
    9600 944A F4B4 0FA8 1C3F 6EE8 724E 8BC8 D4F7 DD61
    ```

    Every package and the repository metadata are signed with this key, and `dnf` verifies them on each install and upgrade. To inspect the key before installing:

    ```bash
    curl -s https://prod.download.cli.kiro.dev/rpm/kiro-cli.gpg | gpg --show-keys --with-fingerprint
    ```

    Upgrade through the package manager with `sudo dnf upgrade kiro-cli`. On a package install, `kiro-cli update` prints how to download and install the latest package, but does not install it.

    The repository serves only the latest release, so previous versions can't be installed. To hold your current version, skip it for one upgrade with `sudo dnf upgrade --exclude=kiro-cli`, or add `exclude=kiro-cli` to `/etc/dnf/dnf.conf` to hold it persistently. If an update breaks your workflow, report it with `kiro-cli issue`.

    If you hit repository errors, re-download the repo file with the `curl` command above, then run `sudo dnf clean all`.

    #### Ubuntu .deb

    The .deb package installs the `kiro-cli` binary. It is built for x86-64 (amd64) only. On ARM (aarch64), use the zip install below.

    `wget https://desktop-release.q.us-east-1.amazonaws.com/latest/kiro-cli.deb`

    ```bash
    sudo dpkg -i kiro-cli.deb
    sudo apt-get install -f
    ```

    The package does not update itself. To update, download `kiro-cli.deb` again and run `sudo dpkg -i kiro-cli.deb`. If you installed the Kiro CLI desktop app from an earlier `kiro-cli.deb`, upgrade it the same way. dpkg replaces the desktop app with Kiro CLI.

    #### Zip (glibc 2.34+)

    **x86-64:**

    `curl --proto '=https' --tlsv1.2 -sSf 'https://desktop-release.q.us-east-1.amazonaws.com/latest/kirocli-x86_64-linux.zip' -o 'kirocli.zip'`

    **ARM (aarch64):**

    `curl --proto '=https' --tlsv1.2 -sSf 'https://desktop-release.q.us-east-1.amazonaws.com/latest/kirocli-aarch64-linux.zip' -o 'kirocli.zip'`

    Then unzip and install:

    ```bash
    unzip kirocli.zip && ./kirocli/install.sh
    ```

    Files install to `~/.local/bin` by default.

    #### Zip (musl, for glibc older than 2.34)

    **x86-64:**

    `curl --proto '=https' --tlsv1.2 -sSf 'https://desktop-release.q.us-east-1.amazonaws.com/latest/kirocli-x86_64-linux-musl.zip' -o 'kirocli.zip'`

    **ARM (aarch64):**

    `curl --proto '=https' --tlsv1.2 -sSf 'https://desktop-release.q.us-east-1.amazonaws.com/latest/kirocli-aarch64-linux-musl.zip' -o 'kirocli.zip'`

    Then unzip and install:

    ```bash
    unzip kirocli.zip && ./kirocli/install.sh
    ```

    #### Zip install options

    If `~/.local/bin` is not on your `PATH`, `install.sh` adds it to `PATH` in your shell's startup file. To skip the `PATH` edit and print the line to add instead, pass `--no-modify-path`:

    ```bash
    ./kirocli/install.sh --no-modify-path
    ```

    The script still removes shell integration that the Kiro CLI desktop app added, and backs up each file it edits. In place of that integration, it adds a line that puts `~/.local/bin` on your `PATH`.

    To install for every user on the machine, pass `--global`. This installs `kiro-cli` to `/usr/local/bin` and edits no shell files:

    ```bash
    sudo ./kirocli/install.sh --global
    ```

    Kiro CLI does not update itself when your user cannot write to `/usr/local/bin`. To update a `--global` install, run `sudo kiro-cli update`.

### Navigate to Kiro Web

Open [app.kiro.dev](https://app.kiro.dev) in your browser and sign in with GitHub, Google, AWS Builder ID, IAM Identity Center, or your organization's identity provider.

      
### Confirm your subscription

Kiro Web requires a paid subscription (Pro or higher). It is not available on the free tier.

      
### Connect your repository provider

Go to [Settings > Integrations](https://app.kiro.dev/settings/general) and connect [GitHub](https://kiro.dev/docs/web/github.md) or [GitLab](https://kiro.dev/docs/web/gitlab.md). Select which repositories the agent can access.

        You must have write permissions on repositories for the agent to create branches and open pull requests or merge requests.

    

    
**⚠️ Warning:** If you use **AWS Identity Center**, Kiro Web is available for Kiro profiles in **US East (N. Virginia) (`us-east-1`)** and **Europe (Frankfurt) (`eu-central-1`)**. Your administrator must enable **Cloud Sessions** from **Settings > Kiro Settings** in the configured AWS account before users can access it.

    **Android:** Install [Kiro from Google Play](https://play.google.com/store/apps/details?id=dev.kiro.mobile) and sign in with the same account you use on other surfaces.

    **iPhone (organization):** Install [**Kiro Enterprise** from the App Store](https://apps.apple.com/us/app/kiro-enterprise/id6828098828), then sign in through your organization. Requires iOS 26 or later. Kiro Enterprise supports organization sign-in only.

    **iPhone (social login or AWS Builder ID):** If you use AWS Builder ID, Google, or GitHub, keep using the existing Kiro iOS app through Apple TestFlight. [Request early access](https://kiro.dev/mobile/). Invites go out to a limited number of people as the rollout expands. Once invited, install the app from the TestFlight link and sign in.

    See [Setup & First Run](https://kiro.dev/docs/mobile/setup.md) for requirements and sign-in steps.

    Crew is an open-source personal AI agent that runs locally on your machine. For full installation steps — desktop app, one-line install, Docker, and source builds — see the [Crew quick start](https://kiro.dev/docs/crew.md).

## Upgrading

    IDE
    CLI
    Web
    Mobile

    Kiro IDE downloads updates automatically in the background. When an update is ready, you'll see a notification to restart and apply it.

    To check manually, open the **Kiro** menu and select **Check for Updates...** On Windows or Linux, open the Command Palette (`Ctrl + Shift + P`) and run `Kiro: Check for Updates`.

    Kiro CLI auto-updates in the background. When a new version is available, it downloads silently and installs when you exit the application.

    Kiro CLI does not update in the background when a package manager installed it, or when your user cannot write to the directory it is installed in. Update those installs this way:

    - **Homebrew:** run `brew upgrade --cask kiro-cli`.
    - **Ubuntu .deb:** download `kiro-cli.deb` again and run `sudo dpkg -i kiro-cli.deb`.
    - **Amazon Linux RPM repository:** run `sudo dnf upgrade kiro-cli`.
    - **Zip install with `--global`:** if your user cannot write to `/usr/local/bin`, run `sudo kiro-cli update`.

    To disable auto-update:

    ```bash
    kiro-cli settings "app.disableAutoupdates" "true"
    ```

    Setting the `KIRO_NO_AUTO_UPDATE` environment variable to any value also disables auto-update.

    Kiro Web always runs the latest version. No upgrade action needed.

    **Android:** Updates ship through Google Play. Update Kiro from Google Play, or turn on automatic updates for the app.

    **iPhone (organization):** Update Kiro Enterprise through the App Store, or turn on automatic app updates.

    **iPhone (social login or AWS Builder ID):** Updates to the existing Kiro iOS app continue through TestFlight. Install new builds from the TestFlight app when they become available. TestFlight can also install updates automatically if you have automatic updates turned on.

## Moving from the Kiro CLI desktop app

Kiro CLI 3.0.0 replaces the Kiro CLI desktop app on macOS and Linux with a single `kiro-cli` binary. These desktop app features are removed:

- Autocomplete and inline suggestions
- `kiro-cli translate`
- The dashboard
- `kiro-cli doctor`. Run `kiro-cli diagnostic` for system information, or `kiro-cli issue` to report a problem.

Your chats, settings, and login carry over to Kiro CLI 3.0.0.

To move, use the step for how you installed the desktop app:

- **macOS desktop app (DMG):** the desktop app moves to Kiro CLI on its own. To move now, run `kiro-cli update`. If `kiro-cli --version` still shows 2.x, run `kiro-cli update` again.
- **macOS (Homebrew):** run `brew upgrade --cask kiro-cli`. Homebrew removes the desktop app and installs the `kiro-cli` binary.
- **Other macOS installs:** run the install script, `curl -fsSL https://cli.kiro.dev/install | bash`.
- **Linux AppImage:** run `kiro-cli update`. It installs Kiro CLI to `~/.local/bin/kiro-cli`. If `kiro-cli --version` still shows 2.x, run `kiro-cli update` again.
- **Linux zip:** run `kiro-cli update`.
- **Ubuntu .deb:** download `kiro-cli.deb` again and run `sudo dpkg -i kiro-cli.deb`.
- **Amazon Linux RPM repository:** run `sudo dnf upgrade kiro-cli`.

After you move, run `kiro-cli --version` and confirm it shows 3.0.0 or later.

The first time you start a chat with Kiro CLI 3.0.0, it removes the files and shell integration that the desktop app left behind. If the install script prints a message that starts with `Caution:`, see [Caution message after installing](#caution-message-after-installing/cli).

## Downgrade to a previous version

    IDE
    CLI

    You can revert to an earlier version of Kiro IDE if an update introduces issues with your workflow.

    1. Go to the [downloads page](https://kiro.dev/downloads)
    2. Scroll past the main download cards to the version list
    3. Expand the version you want to install (for example, "IDE 0.12.x")
    4. Download the installer for your platform
    5. Uninstall your current version of Kiro:
       - **macOS:** drag Kiro from Applications to the Trash
       - **Windows:** uninstall from **Settings > Apps > Installed apps**
       - **Linux:** run `sudo apt remove kiro` or `sudo dnf remove kiro` depending on your package manager
    6. Run the downloaded installer

    Your settings, extensions, and sign-in state are preserved across reinstalls. When you're ready to move back to the latest version, download it from the [downloads page](https://kiro.dev/downloads) or let the application update automatically.

    CLI builds are distributed as the latest release only — the install script and package URLs all point at the latest build, and previous CLI versions aren't offered on the downloads page.

    If your current version is working well and you want to hold it, disable auto-update before the next release lands:

    ```bash
    kiro-cli settings "app.disableAutoupdates" "true"
    ```

    Re-enable it (set to `"false"`) when you're ready to pick up the latest version again. If a CLI update breaks your workflow, report it with `kiro-cli issue` so the team can fix it in a follow-up release.

## Uninstalling

    IDE
    CLI

    Uninstall Kiro IDE using your operating system's standard application removal process (drag to Trash on macOS, Apps & Features on Windows, or your package manager on Linux).

    **macOS (Homebrew):**

    ```bash
    brew uninstall --cask kiro-cli
    ```

    **macOS and Linux (install script or archive):**

    ```bash
    kiro-cli uninstall
    ```

    `kiro-cli uninstall` removes `~/.local/bin/kiro-cli` and signs you out. It keeps `~/.kiro`, so your settings and sessions stay on disk. It does not remove a `kiro-cli` binary in any other directory.

    **Zip install with `--global`:**

    ```bash
    sudo rm /usr/local/bin/kiro-cli
    ```

    **Windows (PowerShell):**

    ```powershell
    kiro-cli uninstall
    ```

    Or uninstall through **Windows Settings > Apps**.

    **Ubuntu (.deb):**

    ```bash
    sudo apt-get remove kiro-cli
    sudo apt-get purge kiro-cli
    ```

    **Amazon Linux 2023 and 2027 (RPM repository):**

    ```bash
    sudo dnf remove kiro-cli
    sudo rm /etc/yum.repos.d/kiro-cli.repo
    ```

## Proxy configuration

Kiro respects standard proxy environment variables (`HTTP_PROXY`, `HTTPS_PROXY`, `NO_PROXY`) on both the IDE and the CLI. Set these in your shell:

```bash
export HTTP_PROXY=http://proxy.company.com:8080
export HTTPS_PROXY=http://proxy.company.com:8080
export NO_PROXY=localhost,127.0.0.1,.company.com
```

For proxies that require authentication:

```bash
export HTTPS_PROXY=http://username:password@proxy.company.com:8080
```

IDE
    CLI

    In addition to the environment variables, you can configure proxy settings in **Settings > Proxy** inside Kiro.

    
**⚠️ Browser-based sign-in bypasses proxy settings:** When you sign in, Kiro opens your default browser. This browser traffic uses your operating system's network stack, not the IDE's proxy configuration.

    Kiro CLI (v1.8.0+) picks up the proxy environment variables from your shell — no additional configuration needed.

For the full reference, including URLs to allowlist and data perimeter guidance, see [Firewalls, proxies, and data perimeters](https://kiro.dev/docs/privacy-and-security/firewalls.md).

## Troubleshooting

    IDE
    CLI

    For installation failures, network connectivity problems, sign-in errors, shell integration, and Windows-specific issues, see the [IDE troubleshooting guide](https://kiro.dev/docs/ide/troubleshooting.md).

    If you run into issues with the CLI, run `kiro-cli diagnostic` to print system information, or `kiro-cli issue` to report a problem.

    ### Log file locations

    | Platform | Path |
    |----------|------|
    | macOS | `$TMPDIR/kiro-log/kiro-chat.log` |
    | Linux | `$XDG_RUNTIME_DIR/kiro-log/kiro-chat.log` |
    | Windows | `%TEMP%\kiro-log\logs\kiro-chat.log` |

    Override the log path with the `KIRO_CHAT_LOG_FILE` environment variable:

    ```bash
    KIRO_CHAT_LOG_FILE=/tmp/my-debug.log kiro-cli chat
    ```

    ### Common issues

    - **Authentication failures** — Run `kiro-cli login` to re-authenticate.

    If problems persist, report them with `kiro-cli issue`.

    ### Caution message after installing

    After the install script installs Kiro CLI, it removes the files that the Kiro CLI desktop app left behind. If it finds an installation that it must not or cannot remove, it prints one of these messages.

    **Homebrew:**

    ```text
    Caution: A Kiro CLI installation managed by Homebrew was detected. To avoid conflicts, please upgrade through `brew upgrade --cask kiro-cli` instead.
    ```

    Homebrew still has the Kiro CLI desktop app installed. Run `brew upgrade --cask kiro-cli`. Homebrew removes the desktop app and installs the `kiro-cli` binary. You then have two installs, Homebrew's and the install script's copy in `~/.local/bin`. Keep one:

    - To keep Homebrew's, delete `~/.local/bin/kiro-cli`.
    - To keep the install script's copy, run `brew uninstall --cask kiro-cli`.

    After the upgrade, if `/Applications/Kiro CLI.app` or `~/Applications/Kiro CLI.app` still exists, Homebrew did not install that app. Quit the app and delete it.

    **A desktop app at a path:**

    ```text
    Caution: A Kiro CLI installation was detected at <path>. To avoid conflicts, please remove it first.
    ```

    - If `<path>` is `/usr/bin/kiro-cli-chat`, `/usr/bin/kiro-cli-term`, or `/usr/bin/kiro-cli-desktop`, the desktop app is installed from an earlier .deb or .rpm package. You now have two installs, the package and the install script's copy in `~/.local/bin`. Keep one:
      - To keep the package, upgrade it, then delete `~/.local/bin/kiro-cli`. For the .deb, download `kiro-cli.deb` again and run `sudo dpkg -i kiro-cli.deb`. For the RPM repository, run `sudo dnf upgrade kiro-cli`.
      - To keep the install script's copy, remove the package with `sudo apt-get remove kiro-cli` or `sudo dnf remove kiro-cli`, then run the install script again.
    - For any other path, quit the Kiro CLI desktop app, delete the file or app at `<path>`, then run the install script again.

    **A desktop app that could not be removed:**

    ```text
    Caution: A Kiro CLI installation was detected but failed to be removed due to <error>. To avoid conflicts, please uninstall the existing application at <path> first.
    ```

    The script could not delete the desktop app, for example because another user owns it. Quit the app and delete it yourself, for example with `sudo rm -rf "/Applications/Kiro CLI.app"`, then run the install script again. If your IT team installed the app, ask them to remove it.

## Next steps

- [Authentication](https://kiro.dev/docs/getting-started/authentication.md) — set up your sign-in method
- [Your first project](https://kiro.dev/docs/getting-started/first-project.md) — guided walkthrough for new users
- [Language support](https://kiro.dev/docs/guides/languages-and-frameworks/typescript-javascript-guide.md) — environment setup per language
