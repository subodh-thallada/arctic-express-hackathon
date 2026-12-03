<!-- Source: https://docs.verda.com/storage/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: What Verda's storage services are and when to use each type.
revision_date: 24.09.2026
---

# Storage overview

Verda provides several storage services, each designed for a specific workload pattern. For most users, the choice is between three primary options:

1. **Block Volumes**: persistent disks attached to a single virtual machine.
2. **Shared Filesystems (SFS)**: a shared, POSIX-compliant filesystem that can be mounted by multiple VMs (and, in certain configurations, containers).
3. **Object Storage**: S3-compatible buckets, suitable for object-based storage, synchronization tooling, and presigned URLs.

For containerized workloads, Verda additionally provides:

- **Container Registry**: a private image registry for storing and deploying container images within Verda.
- **Container scratch disk**: a default 500 GiB `/data` disk provisioned for each container deployment or batch job. This disk is shared across replicas and retained when the deployment is scaled to zero.

This page helps you select the appropriate storage option. For setup instructions, see [Get started](https://docs.verda.com/storage/quickstart/).

## Decision guide

Select the option that corresponds to how your application reads and writes data.

### Block Volumes (persistent disk for a single VM)

Use **Block Volumes** when a **single VM** (GPU or CPU) requires **persistent storage** beyond the boot/root disk: a conventional disk for **databases**, checkpoints, scratch space, datasets, or application state **owned by one machine**. Data on a Block Volume persists even if the VM is **deleted or recreated**.

Block Volumes are not appropriate when multiple VMs must read from and write to the same files concurrently. Use SFS in that case.

Typical use cases:

- A single training VM requiring persistent storage for datasets and checkpoints.
- A database running on one VM.
- Moving a disk between VMs (detach/attach) without copying data.

### Shared Filesystems (SFS) (shared mount for multiple machines)

Use **Shared Filesystems (SFS)** when **two or more VMs** require access to the same files (shared datasets, checkpoints, or outputs), when you are running **distributed training** or any workflow in which multiple nodes must read the same directory structure, or when you require a **single shared path** that persists across VM replacement.

SFS is not appropriate when only one VM requires a disk, where Block Volumes are the simpler choice, or when you require object store or bucket semantics, where **Object Storage** is the better fit.

Typical use cases:

- A multi-node training run in which all nodes read from `/datasets`.
- A shared location for artifacts and logs across a team or pipeline.
- Shared scratch space across several VMs.

### Container Registry (storing and deploying container images)

Use **Container Registry** when you are using **Verda Containers** (serverless containers or batch jobs) and require private image hosting, when you want to push images (built locally or in CI) and deploy them without depending on Docker Hub or another third-party registry, or when you require project-scoped access control for images.

Container Registry is not appropriate when your requirement is persistent data storage (use Block Volumes or SFS), or when you only run public images and do not require private image hosting.

Typical use cases:

- Deploying an inference service as a container while keeping images private.
- Configuring CI to push images directly into Verda for deployment.

### Object Storage (S3-compatible buckets)

Use **Object Storage** when you require **bucket-style storage** (objects and keys) rather than a mounted filesystem, need straightforward integration with existing tooling (S3 SDKs, CLI, synchronization, resumable transfers), or intend to use patterns such as **presigned URLs** for uploads and downloads.

**Note:** Object Storage may need to be enabled for your project by Support; it may not be available by default in a new project.

Object Storage is not appropriate when you require a POSIX filesystem mount (use **SFS**) or when your workload expects a local block device attached to a single VM (use **Block Volumes**).

Typical use cases:

- A bucket for datasets, logs, or artifacts, accessed with S3 tooling.
- Uploading and downloading via presigned URLs.

## Combining storage types: common patterns

- **VM + Block Volume**: the standard pattern for single-node workloads.
- **Multiple VMs + SFS**: the standard pattern for shared datasets and distributed training.
- **Containers + Container Registry**: the standard pattern for containerized workloads.
- These services can be combined as needed; for example, building and pushing images via Container Registry while storing datasets on SFS.

## Next steps

- [Get started](https://docs.verda.com/storage/quickstart/): set up the storage option you selected.
- [Block Volumes](https://docs.verda.com/storage/block-volumes/attach-a-block-volume/): attaching, cloning, and resizing volumes.
- [Shared Filesystems (SFS)](https://docs.verda.com/storage/shared-filesystem/create-a-shared-filesystem/): creating, sharing to instances, and mounting.
- [Container Registry](https://docs.verda.com/storage/container-registry/): authentication, push/pull, referencing images in deployments.
