<!-- Source: https://docs.boat.dev/windows-apps/tested-apps | fetched 2026-12-02 | verbatim copy -->

# Tested apps
Source: https://docs.boat.dev/windows-apps/tested-apps

Windows apps that run in a boat sandbox with Wine, the extra steps they need, and the apps that do not run.

Every app below ran on a boat sandbox with the set-up from [Install Wine](/windows-apps/install-wine). The "Extra step" column gives what the app needs in addition to that set-up.

## Apps that run

| App | What it is | Extra step |
| - | - | - |
| Notepad++, HxD, WinMerge, Everything | Editors, hex, diff, file search | None |
| WinRAR, 7-Zip, WinDirStat | Archives, disk usage | None |
| HeidiSQL | Database client | None. Install a database server, for example `sudo apt-get install -y mysql-server`, if you need a local one. |
| Winamp, foobar2000, MPC-HC, IrfanView, FastStone, XnView | Media and image viewers | None |
| LTspice | Circuit simulator | None |
| FORScan | Car diagnostics | None |
| x64dbg | Debugger | None |
| Process Explorer, Autoruns | Microsoft Sysinternals | [Accept the licence first](/windows-apps/run-apps#sysinternals) |
| MicroDicom, RadiAnt | Medical image (DICOM) viewers | RadiAnt asks you to start its free trial |
| Steam | Game store client | [Steam](/windows-apps/run-apps#steam) |
| Paint.NET 5.2 | Image editor | [Paint.NET](/windows-apps/run-apps#paint-net) |
| Spelunky, Cave Story | Games | None. Direct3D runs through DXVK. |
| ImgBurn | Disc image tool | None |
| SkiFree and other 16-bit Windows 3.1 programs | Old games and tools | Run them alone. Their emulator slows every other Wine window. |

## Apps that do not run

No set-up makes these apps work.

| App | Why |
| - | - |
| CPU-Z | Opens with a driver error. It loads a Windows kernel driver, and Wine cannot load kernel drivers. |
| Paint.NET 5.1 and older | Needs a Windows system file that Wine does not have. Use 5.2. |
| CCleaner | Starts, then opens no window. |
