<!-- Source: https://docs.verda.com/storage/quickstart/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: Set up a block volume, shared filesystem, Container Registry, or Object Storage.
revision_date: 26.11.2026
---

# Quickstart

**Block volume** — attach one to an instance (during deployment or after), then on the instance:

```bash
mkdir /mnt/<DIR_NAME>
mount /dev/<TARGET> /mnt/<DIR_NAME>
```

New, empty volume? Format it first with `mkfs.ext4 /dev/<TARGET>`. See [Attach a block volume](https://docs.verda.com/storage/block-volumes/attach-a-block-volume/) for the full steps, including adding it to `/etc/fstab` so it survives a reboot.

**Shared filesystem** — create one from the **Shared filesystems** screen (or while deploying an instance), choose which instances can access it, then mount it on each:

```bash
mkdir -p /mnt/[SFS_NAME]
mount -t nfs -o nconnect=16 nfs.[DC].datacrunch.io:[PSEUDO] /mnt/[SFS_NAME]
```

See [Create a shared filesystem](https://docs.verda.com/storage/shared-filesystem/create-a-shared-filesystem/) and [Mount a shared filesystem](https://docs.verda.com/storage/shared-filesystem/mount-a-shared-filesystem/) for details — including mounting across every node in a cluster at once. Attaching storage to an Instant Cluster instead of individual instances? See [Use SFS with a cluster](https://docs.verda.com/storage/shared-filesystem/use-sfs-with-a-cluster/), since clusters use a separate `virtiofs`-based filesystem attached only at creation time.

**Container Registry**: authenticate Docker with your registry credentials, then tag and push your image:

```bash
echo '<SECRET>' | docker login vccr.io/<PROJECT_ID> \
  -u 'vcr-<PROJECT_ID>+credentials-name' --password-stdin
docker tag myapp:v1.0.0 vccr.io/<PROJECT_ID>/myapp:v1.0.0
docker push vccr.io/<PROJECT_ID>/myapp:v1.0.0
```

Once pushed, the image appears on the Container Registry page in the console, where you can create a deployment from it directly. See [Container Registry](https://docs.verda.com/storage/container-registry/quickstart/) for the full steps, including referencing the image in a deployment. Each container deployment also gets a default 500 GiB scratch disk at `/data` for ephemeral working data.

**Object Storage**: create access keys under **Project management → Credentials → Object Storage Access Keys** in the dashboard (these are separate from your Cloud API credentials), then configure the Verda CLI or any S3-compatible tool:

```bash
verda object-storage configure
```

Or, with the AWS CLI, run `aws configure` with your Verda access key and secret, then point at the Verda endpoint:

```bash
aws s3 ls --endpoint-url https://objects.eu-north-3.verda.storage
```

Object Storage may need to be enabled for your project by Support; it may not be available by default in a new project.
