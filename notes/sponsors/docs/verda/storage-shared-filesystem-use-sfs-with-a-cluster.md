<!-- Source: https://docs.verda.com/storage/shared-filesystem/use-sfs-with-a-cluster/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Attach a Verda shared filesystem to an Instant Cluster so that every node reads the same datasets and checkpoints during your distributed training runs."
revision_date: 12.11.2026
---

# Shared filesystem for a cluster

Clusters have a shared filesystem implementation which is better suited for cluster workloads. It is based on the `virtiofs` protocol that allows handling terabytes of data typically needed for clusters.

Cluster filesystems allow any kind of operation compatible with normal block storage, with better speed and compatibility than traditional filesystem workloads.

### Shared Filesystem Compatibility Table

Currently, cluster shared filesystems can only be used in clusters. We are working to make `virtiofs` shared filesystems available for instances as well. 

<table data-full-width="false"><thead><tr><th>Compute Type / SFS type</th><th>Mounting to Instances</th><th>Mounting to Clusters</th></tr></thead><tbody><tr><td>Shared filesystem for instances (<code>NFS</code>)</td><td>✓ Supported</td><td>✓ Supported<br><sub>Can be mounted at any time</sub></td></tr><tr><td>Cluster shared filesystem (<code>virtiofs</code>) </td><td><mark style="color:$warning;">✕ Not supported</mark></td><td>✓ Supported<br><sub>Can only be mounted during cluster creation</sub> </td></tr></tbody></table>

### Creating an instant cluster

When you create an instant cluster, we automatically create a `/home` shared filesystem which is available on the jumphost and all worker nodes. You can also select existing shared filesystems to be attached when you are creating an instant cluster. Refer to [Deploying an Instant Cluster](https://docs.verda.com/clusters/deploy-an-instant-cluster/) for more information.

!!! info
    You can only mount shared filesystems from the same region as the cluster you are trying to create.


### Attaching existing cluster shared filesystem

Currently, it is not possible to attach cluster shared filesystem (`virtiofs`) to a cluster after it was created. You must attach any existing cluster shared filesystems during deployment.

### Mounting and unmounting cluster shared filesystem

!!! info
    Replace \<SFS\_NAME> with the generated name of SFS when you created it.


1\. Create a directory to which you want to mount the SFS:

```bash
mkdir -p /mnt/<SFS_NAME>
```

2\. Mount the shared filesystem:

```bash
sudo mount -t virtiofs <SFS_NAME> /mnt/<SFS_NAME> 
```

!!! info "Slinky clusters"
    On [Slinky](https://docs.verda.com/clusters/slinky/) clusters, an extra shared filesystem attached at creation is mounted for you at `/<SFS_NAME>` on the VMs, in the Slurm login pod and inside job steps on the workers, so the manual mount above is not needed. See [Job environment](https://docs.verda.com/clusters/slinky/job-environment/#storage-inside-a-job).

### File locks

`flock()` and `fcntl()` locks on a cluster shared filesystem hold across all nodes of the cluster: a lock taken on one node excludes processes on every other node. Each lock call is a network round trip of about 0.25 ms, and a blocking lock fails with `ENOLCK` after waiting 60 seconds. See [Architecture](https://docs.verda.com/clusters/cluster-basics/architecture/#storage) for the details.

### Using cluster shared filesystem in instances

You cannot attach and mount cluster shared filesystem to the instances. An alternative way is to create an NFS-based shared filesystem, attach it to the cluster, and then copy all files from the cluster shared filesystem to it. See [Creating a shared filesystem](https://docs.verda.com/storage/shared-filesystem/create-a-shared-filesystem/) for more information.
