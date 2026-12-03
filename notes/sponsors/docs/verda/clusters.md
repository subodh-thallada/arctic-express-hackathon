<!-- Source: https://docs.verda.com/clusters/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: What Verda Instant Clusters are and when to use them.
revision_date: 21.11.2026
---

# Clusters overview

Instant Clusters are multi-node GPU setups where multiple machines are connected together via high-speed InfiniBand interconnect. Unlike single GPU instances, Instant Clusters are designed for large-scale distributed training and inference jobs that require multiple nodes connected with fast Infiniband connection. Verda clusters are designed for distributed GPU workloads that need high-speed interconnect, coordinated scheduling, shared storage, and operational visibility.

You can now deploy high-performance GPU cluster with Infiniband interconnect from your [Verda Cloud Console](https://console.verda.com/), the same way you would deploy a single GPU instance.

The only available contract length is: **Pay As You Go.**

Instant clusters are available with Nvidia H200 SXM5, Nvidia B200 SXM6, or Nvidia B300 GPUs. Each worker node has eight InfiniBand links, 400 Gb/s each on H200 and B200 (3.2 Tb/s per node) or 800 Gb/s each on B300 (6.4 Tb/s per node), plus a 100 Gb/s Ethernet network connecting all nodes in all our cluster product. The uplink to the Internet is symmetric 2 Gb/s.

Our instant clusters range from 16 to 128 GPUs. Each cluster in addition to worker nodes, has one jump host and one service node. Each worker node has 7TB of local NVMe storage and access to a configurable shared filesystem with up to 50 TiB of storage.

For larger or specialized configurations, set up a [customized GPU cluster](https://docs.verda.com/clusters/customized-gpu-clusters/), or [contact our support](https://docs.verda.com/account/billing/pricing-and-billing/#bare-metal-clusters).

Clusters have [Kubernetes](https://docs.verda.com/clusters/kubernetes/) or [Slinky (Slurm on Kubernetes)](https://docs.verda.com/clusters/slinky/) pre-installed for easy job management and [Grafana dashboard](https://docs.verda.com/clusters/cluster-basics/monitoring/) for monitoring and alerts. The instant clusters are currently available in `FIN-03` location.

!!! tip "Looking for Managed Kubernetes?"
    [Managed Kubernetes](https://docs.verda.com/managed-kubernetes/) is a separate product: Verda runs the control plane, and you add node pools of Verda instances. See [Managed Kubernetes or Kubernetes on Instant Clusters?](https://docs.verda.com/managed-kubernetes/#managed-kubernetes-or-kubernetes-on-instant-clusters) to choose.

## Quickstart

1. **[Deploy an Instant Cluster](https://docs.verda.com/clusters/deploy-an-instant-cluster/)**: choose your GPU count, job orchestrator (Kubernetes or Slinky/Slurm), OS, and shared filesystem size, then deploy. Allow around 20 minutes for the cluster to finish validating and become reachable.
2. **Run your first job**: follow the Quickstart for the orchestrator you picked, [Kubernetes](https://docs.verda.com/clusters/kubernetes/quickstart/) or [Slinky](https://docs.verda.com/clusters/slinky/quickstart/).

If you hit deployment or access issues along the way, see [Troubleshoot SSH](https://docs.verda.com/instances/ssh-keys-and-access/troubleshoot-ssh/). The same connection basics apply to a cluster's jump host.
