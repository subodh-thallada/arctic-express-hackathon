<!-- Source: https://docs.verda.com/storage/deleting-storage/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Delete Verda block volumes and shared filesystems: restore windows, permanent deletion, and how removing storage affects your quota and your monthly bill."
revision_date: 03.09.2026
---

# Deleting storage

When a storage item is deleted, it is sent to the trash for 96 hours, during which time it can be restored. The restore cost is the Pay As You Go price for the amount of time the volume was deleted, and will be deducted from your project balance.

To free up storage quota, you must permanently delete the storage. In the console, go to **Deleted volumes** and click **Permanently delete** from the actions menu. Please note that this action cannot be undone.

![](https://docs.verda.com/assets/deleting-storage-permanently-delete.png)

Alternatively, you can also permanently delete a volume via the Public API by or Python SDK [by adding the flag `is_permanent:true`](https://api.verda.com/v1/docs#tag/volumes/DELETE/v1/volumes/{volume_id}).
