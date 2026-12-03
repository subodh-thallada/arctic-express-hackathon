<!-- Source: https://docs.verda.com/storage/block-volumes/clone-a-block-volume/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Clone a Verda block volume to duplicate datasets or environments, then attach the copy to another instance without ever disturbing the original volume."
revision_date: 03.09.2026
---

# Cloning a block volume

Cloning a volume will duplicate all of its data onto a new volume. A volume can be cloned from the settings menu on the right side of the card.

![](https://docs.verda.com/assets/clone-volume-menu.png)

!!! warning
    Volumes must either be **detached** or the instance to which it is attached must be **shutdown**.


Volumes can be cloned across datacenter locations. For example, a volume in **FIN-01** can be cloned to **FIN-03**.

<div align="center"><img src="https://docs.verda.com/assets/clone-volume-settings.png" alt=""></div>
