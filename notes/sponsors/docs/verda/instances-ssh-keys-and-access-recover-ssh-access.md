<!-- Source: https://docs.verda.com/instances/ssh-keys-and-access/recover-ssh-access/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Guide on what to do when customers lose SSH access to their server."
revision_date: 25.11.2026
---

# Lost SSH access to an instance

If you can no longer SSH into an instance, you can't regain access to that instance itself. A boot volume can only be detached by deleting its instance, and it can't be reattached to that instance afterwards.

You don't lose your system or data, though. When you delete the instance, you keep its boot volume, and then you can either:

- **[Option A: Boot a new instance from the old volume](#option-a-boot-a-new-instance-from-the-old-volume).** You add a new SSH key to the volume, then create a new instance that boots from it. You get your old system back, with everything installed and configured as before, on a new instance.
- **[Option B: Attach the old volume to a new instance as additional storage and transfer data](#option-b-attach-the-old-volume-to-a-new-instance-as-additional-storage-and-transfer-data).** You start on a fresh system and copy over the files you need. You don't need to change any SSH keys, and you can create your final instance straight away, so you secure the instance type you need.

## Check whether anyone can still log in

If another SSH key or user account still works on the instance, for example a teammate's, log in with it and add your new public key to `~/.ssh/authorized_keys`. You keep your instance and don't need the rest of this guide.

## Before you start

- **Have an SSH key you can use.** If you don't have one, [create a new SSH key](https://docs.verda.com/instances/ssh-keys-and-access/manage-ssh-keys/) and add it in the console.
- **Check that the instance type you need is available.** You give up your current instance when you delete it. Availability of a given instance type isn't guaranteed when you create its replacement.
- **Expect a new IP address.** The new instance gets a different IP, so update any DNS records, firewall allowlists, or SSH configs that point to the old one.

## 1. Delete the instance and keep its boot volume

Shut down the locked-out instance and delete it. When asked what to do with its volumes, **keep the boot volume**.

!!! danger
    Keep your OS volume, if you want to recover your system. If you delete it together with
    the instance, your data is gone and can't be recovered.

After the instance is deleted, the boot volume stays in your account as a detached volume. Detached volumes are billed.

## 2. Recover your system

Pick one of the two options below: [Option A](#option-a-boot-a-new-instance-from-the-old-volume)
gets your old system back exactly as it was,
[Option B](#option-b-attach-the-old-volume-to-a-new-instance-as-additional-storage-and-transfer-data)
starts you on a fresh system and lets you copy over only what you need.

### Option A: Boot a new instance from the old volume

#### Attach the volume to a temporary instance

1. Create a temporary instance with your new SSH key, in the same location as the volume. A small CPU instance is enough.
2. In the console, attach the old boot volume to it as **Additional storage**.
3. SSH into the temporary instance:

    ```bash
    ssh root@TEMP_INSTANCE_IP
    ```

!!! warning
    Don't reboot the temporary instance while the old volume is attached. Both volumes use the same root filesystem label, so the instance may boot from the wrong disk.

#### Mount the root partition of the old volume

1. List the disks and their partitions:

    ```bash
    lsblk -f
    ```

    The old volume usually appears as `/dev/vdb`. It contains several partitions. You need the one labelled `cloudimg-rootfs`, usually `/dev/vdb1`:

    ```text
    vdb
    ├─vdb1  ext4  cloudimg-rootfs   <- mount this one
    ├─vdb13 ext4  BOOT
    ├─vdb14
    └─vdb15 vfat  UEFI
    ```

    !!! note
        Mount the partition, not the whole disk. Mounting the whole disk fails with `wrong fs type, bad option, bad superblock`.

2. Mount the partition. Replace the partition name if yours differs; in the example above, that's `/dev/vdb1`:

    ```bash
    sudo mkdir -p /mnt/old-volume
    sudo mount /dev/<your-partition> /mnt/old-volume
    ```

#### Add your SSH key to the old volume

1. Check which users exist on the old volume:

    ```bash
    ls /mnt/old-volume/home
    ```

2. Add your public key to the account you'll log in as. You log in as root by default. The temporary instance already has your key, so you can copy it from there.

    Logging in as **root** (default):

    ```bash
    sudo mkdir -p /mnt/old-volume/root/.ssh
    sudo cat /root/.ssh/authorized_keys | sudo tee -a /mnt/old-volume/root/.ssh/authorized_keys
    sudo chmod 700 /mnt/old-volume/root/.ssh
    sudo chmod 600 /mnt/old-volume/root/.ssh/authorized_keys
    ```

    If you log in as **a user you created yourself**, for example by following [Add a new user](https://docs.verda.com/instances/ssh-keys-and-access/add-a-new-user/), add the key to that user instead (replace `ubuntu` with the username):

    ```bash
    sudo mkdir -p /mnt/old-volume/home/ubuntu/.ssh
    sudo cat /root/.ssh/authorized_keys | sudo tee -a /mnt/old-volume/home/ubuntu/.ssh/authorized_keys
    sudo chown -R --reference=/mnt/old-volume/home/ubuntu /mnt/old-volume/home/ubuntu/.ssh
    sudo chmod 700 /mnt/old-volume/home/ubuntu/.ssh
    sudo chmod 600 /mnt/old-volume/home/ubuntu/.ssh/authorized_keys
    ```

    !!! note
        SSH ignores the key if the file permissions or ownership are wrong, so don't skip the `chmod` and `chown` commands.

    !!! warning
        This only adds your new key; it doesn't remove any that are already there in `authorized_keys`. If the instance was compromised, check the file for a key that shouldn't be there and remove it before booting again:

        ```bash
        cat /mnt/old-volume/root/.ssh/authorized_keys
        ```

3. Unmount the volume:

    ```bash
    sudo umount /mnt/old-volume
    ```

#### Boot a new instance from the old volume

1. In the console, detach the old volume from the temporary instance.
2. Create a new instance in the same location as the old volume, with the instance type you want to keep using. In the **Main OS volume** section, select the **Use existing** tab and choose the old volume.
3. SSH into the new instance with your new key:

    ```bash
    ssh root@NEW_INSTANCE_IP
    ```

4. When everything works, delete the temporary instance.

***

### Option B: Attach the old volume to a new instance as additional storage and transfer data

Use this option if you'd rather start on a fresh system, or if you want to secure your instance type straight away.

1. Create a new instance with your new SSH key and the instance type you want to keep using, in the same location as the old volume.
2. In the console, attach the old boot volume to it as **Additional storage**.
3. SSH into the new instance and mount the old volume:

    ```bash
    lsblk -f
    ```

    The old volume usually appears as `/dev/vdb`. Find its partition labelled `cloudimg-rootfs`, usually `/dev/vdb1`, and mount it. Replace the partition name if yours differs:

    ```bash
    sudo mkdir -p /mnt/old-volume
    sudo mount /dev/<your-partition> /mnt/old-volume
    ```

    Mount the partition, not the whole disk.

4. Your old system's files are now under `/mnt/old-volume`, in the same layout as before. For example:

    | On the old instance | Now at |
    |---|---|
    | `/root` | `/mnt/old-volume/root` |
    | `/home/USER` | `/mnt/old-volume/home/USER` |
    | `/opt`, `/srv`, or any other path | `/mnt/old-volume/opt`, `/mnt/old-volume/srv`, and so on |

    Copy what you need to the new instance, or to a separate block volume or shared filesystem if you'll need it on other instances later. See [rsync to copy folders and files between two mounted volumes](https://docs.verda.com/instances/copy-files-between-block-devices/#option-2-rsync-to-copy-folders-and-files-between-two-mounted-volumes) for the commands.

5. Unmount the old volume and detach it in the console. Delete it once you've confirmed you have everything.

!!! warning
    Don't keep the old volume attached long-term, and don't reboot the instance while it's attached. Both volumes use the same root filesystem label, so the instance may boot from the wrong disk.

***

## Still locked out?

If the new instance doesn't accept your key, check that:

- You're logging in as the user whose `authorized_keys` you edited, usually `root`.
- SSH is using your new key. If it isn't saved under a default name such as `~/.ssh/id_ed25519`, point to it with `-i`:

    ```bash
    ssh -i ~/.ssh/your_new_key root@NEW_INSTANCE_IP
    ```

If it still fails, contact [support](https://docs.verda.com/start-here/support/) through the chat in the console or by email.
