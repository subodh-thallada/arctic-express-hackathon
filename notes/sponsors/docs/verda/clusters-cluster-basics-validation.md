<!-- Source: https://docs.verda.com/clusters/cluster-basics/validation/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Validate a Verda Instant Cluster before training: NCCL bandwidth tests, GPU and InfiniBand health checks, and how to interpret the results that you get."
revision_date: 29.10.2026
---

# Validation

Every Instant Cluster is validated automatically before it is handed over. The
validation tests we run depend on the **image type / orchestrator** you deploy:

- **Kubernetes (k8s)** - Kubernetes only, no Slurm.
- **Slinky** - Slurm running inside Kubernetes (the [Slinky](https://github.com/SlinkyProject) Slurm operator).

The validation runs in two phases:

- **Phase 1** runs while the cluster is in **validating** status. It must pass
  before the cluster transitions to **running**.
- **Phase 2** runs after the cluster is **running**. Its tests are currently
  _informational_ and do not affect cluster status.

---

## Checks common to every cluster

These run regardless of the orchestrator.

### Early checks (per node)

When each node comes up we verify:

- Kernel versions
- InfiniBand card port status, configuration and firmware versions
- ECC configuration consistency across all GPUs within each node

### Node health (NHC + gpud, Slinky images)

On Slinky images, a node only becomes **idle** in Slurm after
the node health check (NHC) passes (see `/etc/nhc/nhc.conf`), which verifies:

- `/` partition has less than 90% disk usage
- `dcgmi diag -r 1 -n gpu:8` passes
- All NVLinks and InfiniBand ports are up
- There are 8 InfiniBand ports at NDR or faster, all sharing the same P\_Key
- All [gpud](https://github.com/leptonai/gpud) checks report Healthy

On Kubernetes-only images the equivalent gate is the node reporting **Ready** in
`kubectl get nodes`. gpud still runs on every compute node.

### Phase 1 readiness gates (all orchestrators)

Before the orchestrator-specific Phase 1 tests run, the login node waits for and
verifies:

- The expected number of nodes report ready
  (`slurm_nodes_idle` for Slurm, `count(up{job="node_exporter"})` for k8s) in Prometheus
- Prometheus has the expected number of healthy scrape targets
- Grafana is responding
- The object storage endpoint is reachable
- For Kubernetes images: `kubectl get nodes` shows all nodes `Ready`
- [kanidm](https://kanidm.com/) (cluster auth) reports online on the login node

---

## Kubernetes (k8s)

A Kubernetes-only image has no Slurm (no `slurmctld`, no worker pods, no login
pod), so all Slurm-specific tests are skipped.

### Phase 1

Only the common readiness gates apply - most importantly that
`kubectl get nodes` shows all nodes `Ready`. Once those pass, the cluster
transitions to **running**.

### Phase 2 (informational)

- Prometheus is responding
- The Kubernetes RDMA networking is configured: `NicClusterPolicy` /
  `rdma_shared_device_a`, the local-disk and local-path StorageClasses, and the
  [MPI Operator](https://github.com/kubeflow/mpi-operator)
- Validation metrics are written to Prometheus

---

## Slinky

A Slinky image runs Slurm inside Kubernetes. Both the Kubernetes node checks and
a set of Slurm-via-k8s smoke checks run.

Beyond deploy-time validation, each worker also runs a Slurm
`HealthCheckProgram` inside the `slurmd` pod on an interval: it checks GPU
visibility, DCGM health and recent fatal NVIDIA Xid events, and drains the
Slurm node when a check fails, so new jobs avoid unhealthy workers.

### Phase 1

In addition to the common readiness gates:

- The Kubernetes RDMA policy for the Slinky workers is in place
- `slurmctld` is up
- The Slurm worker pods register and become ready
- `scontrol reconfigure` succeeds from inside the login pod
- An `srun` smoke check is responsive inside the login pod

### Phase 2 (informational)

Run from inside the Slurm login pod / across the worker pods:

- Prometheus is responding and the Kubernetes RDMA networking is configured
- `slurmctld` is up and the worker pods are ready
- **Multi-node smoke** - `srun` across nodes runs `hostname` and `nvidia-smi -L`
- Validation metrics are written to Prometheus

---

Phase 2 details for any image can be found in `/home/ubuntu/verda_validation/`,
`/home/ubuntu/slurm-*.out`, or by running
`journalctl -u verda_validation_phase_2.service` on the login node.

---

## Ongoing health checks

Validation covers hand-over; after that, recurring health checks watch the
cluster for the rest of its life, on every orchestrator. The catalog below applies
regardless of whether your cluster runs [Kubernetes](https://docs.verda.com/clusters/kubernetes/)
or [Slinky](https://docs.verda.com/clusters/slinky/).

All results land in the Grafana **Health Checks** folder (see
[Monitoring](https://docs.verda.com/clusters/cluster-basics/monitoring/)), whose overview dashboard
acts as a registry: one row per check with its last run, result and freshness -
a check that stops reporting shows as **OVERDUE** rather than silently
disappearing.

### Active checks (6-hourly)

- **Per-node benchmark suite** - DCGM diagnostics, matmul, intra-node NCCL
  allreduce/alltoall, host↔device memcpy, kernel-launch latency and CPU
  memory bandwidth run on every idle GPU node. The first sweep runs minutes
  after provisioning. Checks only use idle nodes - they queue behind and
  never preempt your workloads (on Slinky via exclusive Slurm jobs,
  on Kubernetes via GPU-requesting pods).
- **Full-cluster NCCL AllReduce** - a single NCCL communicator spanning
  every GPU node runs an allreduce over InfiniBand, with correctness
  checking, and compares the measured bus bandwidth against a baseline for
  your cluster's exact size and hardware. Fabric degradation anywhere in
  the fleet is caught within hours instead of at your next big training
  run. Runs on Slinky (as Slurm jobs) and Kubernetes (as MPIJobs) clusters
  alike.

### Per-job checks (Slinky)

- On Slinky clusters, a lightweight prolog check runs on every node of a
  **GPU job** before the job starts. It checks that the allocated GPUs are
  visible and idle, with no processes left over from an earlier job, and
  that NVLink is up. It takes milliseconds and records its result without
  holding up the job; GPU and NCCL performance are measured by the active
  checks above. Results appear in the *Cluster Prolog Epilog Health Check*
  dashboard.

### Passive checks (continuous)

- The passive suite, [gpud](https://github.com/leptonai/gpud) and the DCGM
  exporter watch every node continuously for XID/SXID events, ECC errors,
  NVLink and InfiniBand health, thermals and remapped rows. Hardware-related
  alerts are forwarded to Verda automatically.

### Weekly benchmarks

Three heavier benchmarks run once a week on idle capacity. Like all health
checks, they queue behind your workloads and never preempt them. On a freshly
provisioned cluster these show **Pending first run** until their first weekly
slot; that is expected.

- **Training benchmark** - real [TorchTitan](https://github.com/pytorch/torchtitan)
  Llama-70B and Qwen3 training runs, as an end-to-end "does real training
  still converge at the expected TFLOPs" probe. Results (including measured
  TFLOPs per GPU and model FLOPs utilization) land in the *Training
  Benchmark Details* dashboard.
- **Storage IO benchmark** - fio and mdtest measure bandwidth, IOPS and
  metadata latency on each node's local NVMe scratch and on the shared
  filesystem, and compare the results against pinned baselines with a ±15%
  drift gate. Results land in the *Storage IO Benchmark* dashboard.
- **Inference benchmark** (Slinky and Kubernetes, B300) - the full DeepSeek-V4-Pro vLLM
  serving frontier (tensor- and expert-parallel modes across concurrency
  levels), following the SemiAnalysis InferenceX methodology. It runs with
  synthetic in-memory weights, so nothing large is downloaded, and each
  point is compared against a frozen baseline with a −4% regression gate.
  Throughput per GPU, interactivity and time-to-first-token land in the
  *Inference Benchmark Details* dashboard, including a side-by-side
  comparison table against the baseline.
