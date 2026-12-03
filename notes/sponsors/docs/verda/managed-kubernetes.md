<!-- Source: https://docs.verda.com/managed-kubernetes/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: Verda Managed Kubernetes runs the Kubernetes control plane for you while you run node pools of Verda CPU or GPU instances. Managed Kubernetes is in a limited pilot.
revision_date: 21.11.2026
---

# Managed Kubernetes

!!! warning "Alpha - limited pilot"
    Managed Kubernetes is in a limited pilot. It is enabled per project for
    early-access customers, and the API may still change. To join the pilot,
    [contact support](https://docs.verda.com/start-here/support/).

Managed Kubernetes gives you Kubernetes clusters where Verda runs the control
plane and you bring the workloads. You create a cluster, add node pools of
Verda CPU or GPU instances as worker nodes, and connect with a standard
kubeconfig.

## Managed Kubernetes or Kubernetes on Instant Clusters?

Verda has two Kubernetes offerings. They are separate products.

| | Managed Kubernetes | [Kubernetes on Instant Clusters](https://docs.verda.com/clusters/kubernetes/) |
|---|---|---|
| Control plane | Run by Verda, outside your project. You never manage the control-plane machines. | Runs on a service node inside your cluster |
| Worker nodes | Node pools of Verda instances. Mix CPU and GPU instance types and scale each pool on its own. | A fixed set of 8-GPU nodes (16 to 128 GPUs) |
| Interconnect | InfiniBand and private network (VPC) | InfiniBand and private network (VPC) |
| Pre-installed software | Cilium (networking), CoreDNS and the Verda CSI driver (block volume and shared filesystem storage). An Instant Clusters-like pre-installed stack is coming soon. | GPU Operator, MPI Operator, Kueue, monitoring and more |
| How you create it | API and Verda Console | API and Verda Console |
| Status | Alpha, limited pilot | Generally available |

Managed Kubernetes gives you everything Kubernetes on Instant Clusters does,
plus node pools you can mix and scale independently, but it starts as a
minimal cluster. Choose
[Kubernetes on Instant Clusters](https://docs.verda.com/clusters/kubernetes/) if you want
multi-node training ready to run with the GPU software stack pre-installed.
