<!-- Source: https://docs.boat.dev/snapshots | fetched 2026-12-02 | verbatim copy -->

# Snapshots
Source: https://docs.boat.dev/snapshots

boat saves the disk of your sandbox all the time. Stop, resume, fork, save a saved snapshot or download your files.

A snapshot is a saved copy of the disk of your sandbox. boat makes snapshots for you. You do not have to do anything.

* boat saves the disk every minute while the sandbox runs.
* boat saves it one more time when the sandbox stops.
* Each save keeps only what changed, so saves are small and fast.

Memory and running programs are not in a snapshot. A resume within 10 minutes of a stop usually gets the same machine back, with memory and programs. After that, a resume is like a reboot. Read [Resume within 10 minutes](/snapshots/stop#resume-within-10-minutes).

## What you can do with a snapshot

| You want | Use | Command |
| - | - | - |
| Stop paying, keep the disk for at least 14 days | [Stop](/snapshots/stop) | `boat stop <id>` |
| Your sandbox back after a stop | [Resume](/snapshots/resume-and-fork#resume) | `boat resume <id>` |
| A second sandbox that copies this one | [Fork](/snapshots/resume-and-fork#fork) | `boat fork <id>` |
| A fixed starting point for many sandboxes | [Saved snapshot](/snapshots/templates) | `boat snapshot <id> <name>`, then `boat new --from <name>` |
| Files from a snapshot on your computer | [Download](/snapshots/download-and-delete) | `boat snapshot pull <snapshotId>` |

Resume and fork always use the newest snapshot. You cannot go back to an older one. To keep a state that you can go back to, save a [saved snapshot](/snapshots/templates). Read [Restore an older snapshot](/snapshots/resume-and-fork#restore-an-older-snapshot-roll-back).

```mermaid theme={"theme":{"light":"github-light","dark":"github-dark-default"}}
%%{init: {"theme": "base", "fontFamily": "IBM Plex Mono", "themeVariables": {"fontFamily": "IBM Plex Mono", "fontSize": "14px", "primaryColor": "#F1F3F9", "primaryBorderColor": "#263FA9", "primaryTextColor": "#060606", "secondaryColor": "#E0E3F2", "tertiaryColor": "#FEFEFE", "lineColor": "#060606", "textColor": "#060606", "mainBkg": "#F1F3F9", "nodeBorder": "#263FA9", "clusterBkg": "#FEFEFE", "clusterBorder": "#C4C4C4", "edgeLabelBackground": "#FEFEFE", "actorBkg": "#F1F3F9", "actorBorder": "#263FA9", "actorTextColor": "#060606", "actorLineColor": "#9E9E9E", "signalColor": "#060606", "signalTextColor": "#060606", "labelBoxBkgColor": "#F1F3F9", "labelBoxBorderColor": "#263FA9", "noteBkgColor": "#E0E3F2", "noteBorderColor": "#E0E3F2", "noteTextColor": "#060606", "sectionBkgColor": "#F1F3F9", "altSectionBkgColor": "#FEFEFE", "taskBkgColor": "#263FA9", "taskBorderColor": "#263FA9", "taskTextColor": "#FEFEFE", "gridColor": "#E0E0E0"}, "flowchart": {"padding": 16, "nodeSpacing": 48, "rankSpacing": 48, "curve": "linear"}, "sequence": {"boxMargin": 16, "actorMargin": 48, "noteMargin": 16, "messageMargin": 32, "mirrorActors": false}, "state": {"padding": 16}, "gantt": {"barHeight": 24, "barGap": 8, "fontSize": 14, "sectionFontSize": 14}}}%%
flowchart LR
  A[Sandbox disk] -->|every minute, and on stop| B[(Newest snapshot)]
  B -->|boat resume| C[Same sandbox, new machine]
  B -->|boat fork| D[New sandbox, copy of the disk]
  B -->|boat snapshot id name| E[Saved snapshot]
  E -->|boat new --from name| F[New sandbox, copy of the saved snapshot]
  B -->|boat snapshot pull| G[Files on your computer]
```

For the words boat uses, and the words other providers use, read [Concepts](/concepts).

## What comes back

* Your files, your installed packages and your system settings come back.
* Your Docker volumes and containers come back. Containers that ran start again.
* Services that you enabled with systemd start again by themselves.
* Programs that you started by hand do not come back. Start them again.
* Memory, open connections and `/tmp` do not come back.
* The IP address changes.

The list above is for a resume on a new machine. A resume within 10 minutes of the stop usually gets the same machine, and everything comes back.

For the full list, read [What a snapshot saves](/snapshots/whats-saved).

## A stop saves first

A stop saves the disk before boat removes the machine. If the save fails, boat keeps the sandbox running and tries again for up to 3 days. After 3 days, boat does a forced stop. Read [When a stop is refused](/snapshots/stop#when-a-stop-is-refused).

Some apps keep recent changes in memory. Chrome is an example. To save these changes before a stop, use a pre-stop command. Read [Stop a sandbox](/snapshots/stop).

## Cost

* Automatic snapshots are free, with no count limit. boat keeps the newest one for **at least 14 days after the stop**. Automated retention cleanup can delete it later once enabled. Read [Keep a stopped sandbox longer than 14 days](/snapshots/stop#keep-a-stopped-sandbox-longer-than-14-days).
* Saved snapshots have no scheduled expiry. Your plan includes some. You cannot save one during the free trial. Each one above that costs \$0.056 a day from the wallet. Unpaid extras can be deleted after 7 days. Read [Saved snapshot pricing](/snapshots/templates#saved-snapshot-pricing).

How long boat keeps each snapshot is in [Data retention](/data-retention#how-long-boat-keeps-data).

## Learn more

> [card] [Stop a sandbox](/snapshots/stop)
>
> What a stop does, how to save app state first, and what happens when a stop is refused.

> [card] [Resume, fork and restore](/snapshots/resume-and-fork)
>
> Get your sandbox back, make a copy, or get older files back.

> [card] [Readiness and resume speed](/readiness)
>
> What works at `ready`, and how to wait for the rest in a script.

> [card] [What a snapshot saves](/snapshots/whats-saved)
>
> Which folders come back, Docker, caches, and how to leave files out.

> [card] [Saved snapshots](/snapshots/templates)
>
> Save a sandbox under a name. Deploy many sandboxes from it. Share it with another account.

> [card] [Download a snapshot](/snapshots/download-and-delete)
>
> Look inside a snapshot and download its files.
