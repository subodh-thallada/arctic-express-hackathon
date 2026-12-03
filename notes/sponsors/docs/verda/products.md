<!-- Source: https://docs.verda.com/products/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: Explore Verda's Compute and Storage products.
revision_date: 26.11.2026
---

# Products overview

Compute and storage building blocks for running GPU and CPU workloads on Verda — from single instances to multi-node clusters, serverless containers, and hosted inference APIs.

## Compute

Verda offers several ways to run compute workloads, from dedicated instances to fully managed serverless containers.

<div class="grid cards" markdown>

- :verda-instance: **Instances**

    ---

    Dedicated CPU and GPU instances for development, training, and hosted workloads.

    [:octicons-arrow-right-24: Open](https://docs.verda.com/instances/)

- :verda-confidential-compute: **Confidential Computing**

    ---

    Hardware-attested Confidential VMs that keep CPU and GPU memory encrypted while your workload runs, isolated from the hypervisor and from Verda.

    [:octicons-arrow-right-24: Open](https://docs.verda.com/confidential-computing/)

- :verda-org: **Private Networks**

    ---

    Isolated private IPv4 networks so your instances communicate over private addresses, off the public internet.

    [:octicons-arrow-right-24: Open](https://docs.verda.com/private-networks/)

- :verda-cluster: **Clusters**

    ---

    Multi-node GPU clusters with Slurm or Kubernetes for distributed training and HPC.

    [:octicons-arrow-right-24: Open](https://docs.verda.com/clusters/)

- :verda-kubernetes: **Managed Kubernetes**

    ---

    Kubernetes clusters with a Verda-run control plane and node pools of CPU or GPU instances. Limited pilot.

    [:octicons-arrow-right-24: Open](https://docs.verda.com/managed-kubernetes/)

- :verda-container: **Serverless Containers**

    ---

    Deploy containerized inference workloads with autoscaling, health checks, and batch jobs.

    [:octicons-arrow-right-24: Open](https://docs.verda.com/serverless-containers/)

- :verda-inference: **Inference**

    ---

    Call open models through an OpenAI-compatible API, billed per token - no GPUs to deploy or manage.

    [:octicons-arrow-right-24: Open](https://docs.verda.com/inference/)

</div>

## Storage

Persistent and shared storage options for data used by instances, clusters, and containers.

<div class="grid cards" markdown>

- :verda-block-volume: **Block Volumes**

    ---

    Persistent disk volumes for instance and cluster storage.

    [:octicons-arrow-right-24: Open](https://docs.verda.com/storage/block-volumes/attach-a-block-volume/)

- :verda-shared-fs: **Shared Filesystem**

    ---

    A shared filesystem that multiple instances or cluster nodes can access simultaneously.

    [:octicons-arrow-right-24: Open](https://docs.verda.com/storage/shared-filesystem/create-a-shared-filesystem/)

- :verda-container-registry: **Container Registry**

    ---

    A private registry for storing and deploying container images.

    [:octicons-arrow-right-24: Open](https://docs.verda.com/storage/container-registry/)

- :verda-object-storage: **Object Storage**

    ---

    S3-compatible storage for datasets, model weights, and backups.

    [:octicons-arrow-right-24: Open](https://docs.verda.com/storage/object-storage/)

</div>
