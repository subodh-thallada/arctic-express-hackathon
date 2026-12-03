<!-- Source: https://docs.verda.com/storage/shared-filesystem/create-a-shared-filesystem/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Create a Verda shared filesystem for datasets and checkpoints, choosing size and region so many instances and cluster nodes can read the very same files."
revision_date: 03.09.2026
---

# Creating a shared filesystem

Create a new shared filesystem in two ways. One way is by clicking **Create filesystem** on the Shared filesystems screen. Choose your settings and click **Create filesystem**.

![](https://docs.verda.com/assets/create-sfs-filesystem.png)

If you have running instances, you will see the **Share settings** modal and any available instances (instances in unsupported locations will be inactive and cannot be selected). Choose any and all available instances that you would like to have access to your filesystem. Click **Confirm settings** and see [Mounting a shared filesystem](https://docs.verda.com/storage/shared-filesystem/mount-a-shared-filesystem/) to complete the process.

![](https://docs.verda.com/assets/create-sfs-share-settings.png)

The other way to create a shared filesystem is during deployment of a new instance. This will automatically be shared to the instance it is created with. View [Editing share settings](https://docs.verda.com/storage/shared-filesystem/edit-share-settings/) for how to share to multiple instances after deployment.
