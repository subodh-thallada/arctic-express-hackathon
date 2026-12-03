<!-- Source: https://docs.verda.com/storage/shared-filesystem/edit-share-settings/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Edit Verda shared filesystem settings after creation: adjust the size, the access permissions, and which instances or clusters are allowed to mount it."
revision_date: 03.09.2026
---

# Editing share settings

To mount SFS on your instance, you need to first share it with the instance via the cloud console.

There are two ways to share the filesystem with the instance:

1. When a shared filesystem is added during the instance creation, it will be shared to the instance automatically, and you can skip straight to [Mounting a shared filesystem](https://docs.verda.com/storage/shared-filesystem/mount-a-shared-filesystem/).
2. Otherwise, you can share and unshare to instances by clicking the **Share settings** button.

![](https://docs.verda.com/assets/edit-sfs-share-settings-button.png)

Choose which instances you would like to have access to the shared filesystem and click **Confirm settings**. Note that you can only share to instances within the same location (e.g. FIN-02).

![](https://docs.verda.com/assets/create-sfs-share-settings.png)

!!! info
    Sharing to long-term instances requires payment upfront based on the instance with the longest remaining contract time. You are only charged for additional contract time that has not already been paid.
