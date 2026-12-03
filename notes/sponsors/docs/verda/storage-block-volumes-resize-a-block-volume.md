<!-- Source: https://docs.verda.com/storage/block-volumes/resize-a-block-volume/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Resize a Verda block volume when you need more space, then grow the filesystem on the instance so that the extra capacity actually becomes usable space."
revision_date: 03.09.2026
---

# Resizing a block volume

!!! note
    Volumes can only be **grown**, not shrunk. Resizing grows the *block device*; you still need to **grow the filesystem** on the instance (see below) before the extra space becomes usable.

### Resizing the OS volume

The OS (root) volume is resized live, exactly like any other volume. After you resize it from the console, the running instance sees the larger `/dev/vda` right away; then grow its filesystem as shown below. The OS volume is partitioned and uses ext4 by default, so follow the partitioned ext4 instructions with target `vda`.

### Growing the filesystem

After the volume is resized, grow the filesystem on the instance so the new space is usable. This applies to every volume, including the OS volume.

Replace `<TARGET>` with the volume target, e.g. `vda` (OS volume) or `vdb` (an additional volume). Check with `lsblk`.

#### Instructions for EXT4 filesystem (default)

**If partitioned** (e.g. the OS volume, which is ext4 by default):

```bash
growpart /dev/<TARGET> <PARTITION_NUMBER>
```
```bash
resize2fs /dev/<TARGET><PARTITION_NUMBER>
```

!!! warning
    `growpart` takes the device and the partition number as **two separate arguments**: `growpart /dev/vda 4`. `resize2fs` then takes the partition path: `resize2fs /dev/vda4`.


**If not partitioned:**

```bash
resize2fs /dev/<TARGET>
```

#### Instructions for XFS filesystem

Same process as in [instructions for ext4 filesystem default](#instructions-for-ext4-filesystem-default), but replace `resize2fs` with `xfs_growfs`:

```bash
# if partitioned
xfs_growfs /dev/<TARGET><PARTITION_NUMBER>
# if not partitioned
xfs_growfs /dev/<TARGET>
```

### Useful commands

To check the volume size and whether it's partitioned, use:

```bash
lsblk
```

To check the filesystem type use:

```bash
df -hT
```
