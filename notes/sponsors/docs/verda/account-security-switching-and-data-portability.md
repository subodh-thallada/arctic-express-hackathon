<!-- Source: https://docs.verda.com/account/security/switching-and-data-portability/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "How to retrieve and migrate your data from Verda Cloud services, and how to start a switch under the EU Data Act."
revision_date: 26.11.2026
---

# Switching and Data Portability

How to retrieve and migrate your data from Verda Cloud services.

This page explains how to export your data from each Verda service, what format it arrives in, and what to watch out for. It also explains how to start a switch if you are moving to another provider or to your own infrastructure.

## 1. About this notice, and who it covers

This notice is for Verda customers in the European Economic Area (EEA). It explains available procedures for switching and porting from Verda "data processing services" (as mapped out in this notice) for the purposes of the EU Data Act (Chapters VI and VIII), including available export methods, formats, restrictions and technical limitations.

You do not need our permission to export your data when you do it by yourself. These routes are available to you on the Verda platform. You can also delete your own data at any time. Neither requires you to start a switch or wait out a notice period, but if you want to start a formal switch you can do so by following the steps on this page.

The binding switching terms are set out in Schedule 5 (EU Data Act Terms) of our Terms and Conditions.

## 2. How switching works, step by step

As a customer you may independently export or delete Customer Data at any time using the self-service functionality provided through the Service, without initiating a Switch or becoming subject to the Notice Period. If you ask us to help with the transfer, the sequence below applies. The periods come from the Data Transfer Schedule of your agreement.

| Step | What happens | Timing |
|------|--------------|--------|
| 1. You tell us | Send us a written notice to the notices address in your agreement. Tell us which you want: switch to another provider, move to your own infrastructure, or erase your data without switching. If you are switching to another provider, include their details. You do not need to give a reason. | Any time during the use of our services |
| 2. Notice period | The notice period for initiating the switching process runs. The service continues normally. | 2 months, or less if we agree it with you |
| 3. Transitional period | The switch itself. Your contract stays in force, the service keeps running, we provide reasonable assistance to you and to anyone you authorise, we maintain security and business continuity, and we tell you about known risks to continuity. | 30 days from the end of the notice period. If that is not technically feasible, we tell you, explain why, and set a longer period of up to 7 months. You can extend the period once yourself, for as long as you reasonably need, by telling us before it ends. |
| 4. Retrieval period | A further window in which you can still retrieve your exportable data and digital assets after the transitional period has ended. | At least 30 days after the switch window closes |
| 5. Erasure | We erase your exportable data and digital assets. | After the retrieval period ends |

## 3. What you can export and how

Everything in this section reflects retrieval routes that exist and are documented today, and is kept in line with the technical registers.

### 3.1 Files and storage

| Your data | How to export it | What you get | Watch out for |
|-----------|------------------|--------------|---------------|
| Files on CPU and GPU instances: datasets, models, configuration | Connect to the guest over SSH and copy the files out with your usual transfer tooling. | Your own file formats, unchanged. | You need a reachable guest, credentials and filesystem permissions. |
| Block volume contents | Attach and mount the volume to an instance, then copy the files. Our [copying guide](https://docs.verda.com/instances/copy-files-between-block-devices/) shows rclone, including remote storage targets. | Original files. | Mount the volume without formatting it. The guide examples assume ext4. |
| A whole block device or OS disk | `dd` from the device to another device or to a file. | A raw disk image. Not a QCOW2, VMDK or OVA package. | Stop or quiesce the workload first, or the image can be inconsistent. There is no managed image download. |
| Shared Filesystem (SFS) | [Mount the SFS](https://docs.verda.com/storage/shared-filesystem/mount-a-shared-filesystem/) on an authorised instance in the same region and copy the files from there. | Original files. | Mounting only works in the same region, and there is no direct external NFS access. Check that ownership and permissions survived the copy. |
| [Object storage](https://docs.verda.com/storage/object-storage/) | S3 compatible access. [`verda object-storage cp`](https://docs.verda.com/developer-tools/verda-cli/reference/object-storage/) for single objects, `sync` for a whole prefix. | Original object bytes. | Object storage has its own access keys. Use your real endpoint and profile, not the defaults in the docs. |
| [Container images](https://docs.verda.com/storage/container-registry/) | `docker pull` from `vccr.io/<PROJECT_ID>/<IMAGE_NAME>:<TAG>`, then push to your destination registry. | Standard Docker images. | Registry credentials are separate again. |
| Repository and tag inventory | The [CLI](https://docs.verda.com/developer-tools/verda-cli/reference/container-registry/) lists repositories, tags and digests as structured output. | Structured CLI output. | These CLI commands are in beta. `verda registry copy` copies into Verda, not out of it. [Retention runs](https://docs.verda.com/storage/container-registry/tag-retention-rules-and-runs/) can delete artefacts, so preserve the tags you need before any cleanup. |
| Deleted block or SFS storage | Restore it from trash, then copy the contents as above. | As for the storage type you restored. | You have 96 hours, and the restore is billed at pay as you go for the deleted interval. After that it is gone. This is ordinary [deletion recovery](https://docs.verda.com/storage/deleting-storage/), not the retrieval period. |

### 3.2 Configuration and metadata, through the Cloud API

Everything you configured is readable as JSON at `https://api.verda.com`. Save the list and the detailed response for each resource, and follow pagination where it is offered. The field structures are ours, so another provider will not import them directly, but they tell you exactly how to rebuild.

For more information about the API, see the [Verda API reference](https://api.verda.com/v1/docs).

| Resource | Route | What is in it, and what is not |
|----------|-------|--------------------------------|
| Instances | `/v1/instances`, `/v1/instances/{instance_id}` | Specs, IPs, status, image and OS, hostname, tags, location, pricing, and references to the startup script, SSH keys and volumes. Not the disk contents. |
| Volumes and SFS | `/v1/volumes`, `/{volume_id}`, `/v1/volumes/trash` | Size, type, location, attachment, mount commands, tags, and deletion state for deleted volumes. Not the stored bytes. |
| Clusters | `/v1/clusters`, `/{id}` | Jump host IP, hardware, image, worker nodes and shared volumes. Not Kubernetes or Slurm application state. |
| Startup scripts | `/v1/scripts`, `/{scriptId}` | The full script text. |
| SSH public keys | `/v1/ssh-keys`, `/{sshKeyId}` | Public keys and fingerprints. Private keys are never exported. |
| Serverless deployments | `/v1/container-deployments`, `/{name}`, plus `/scaling`, `/status`, `/replicas` | Images, ports, health checks, environment entries, mounts, compute, endpoint URL, scaling policies and current status. Not image layers, stored data or log history. |
| Environment variables | `/v1/container-deployments/{name}/environment-variables` | Plain values, and references to secrets. Not the resolved secret values. |
| Batch jobs | `/v1/job-deployments`, `/{jobName}`, `/scaling`, `/status` | Job configuration, replicas, queue TTL and deadline. Not a history of past executions or their results. |
| Secrets and file secrets | `/v1/secrets`, `/v1/file-secrets` | Names, types and filenames. Not values or file contents. |
| Registry credentials | `/v1/container-registry-credentials` | Names and creation time only. |
| Activity journal | `/v1/journal`, `/journal/compute/{computeId}`, `/journal/volume/{volumeId}` | Compute and volume activity records. Separate from the [audit log](#35-audit-log). |
| Balance | `/v1/balance` | Current balance only. Receipts and history are on the billing history page. Contact support if a detailed history is needed. |

Four things to know before you script this:

- Authentication is OAuth 2.0 client credentials, so respect the `expires_in` you get back rather than assuming a lifetime.
- Rate limits are 500 requests per minute per project and 60 per minute per route, with `GET /v1/volumes` allowed 120. Watch the `RateLimit` headers and `Retry-After` on a 429.
- Pagination on scripts and journals caps at 100 records per page, and not every route accepts it.
- Public tokens reach documented endpoints only.

### 3.3 Serverless, inference and batch jobs

| Your data | How to export it | Watch out for |
|-----------|------------------|---------------|
| Serverless SFS files | Mount the same SFS on a CPU instance and copy the files. | Region and sharing rules. |
| Scratch volume data | Copy it out from the running application, which can reach the volume as native files. | 500 GiB per deployment at `/data`, shared by that deployment's replicas, kept when it scales to zero. Separate deployments have separate volumes. See [Serverless storage](https://docs.verda.com/serverless-containers/storage/). Contact Support if you need assistance with the routing and deletion. |
| Memory mounts and container local changes | Copy them while the workload can still reach them. | 64 to 32,768 MiB, and not persistent. Live memory cannot be migrated at all. |
| Synchronous inference responses | Your application receives them directly, with server sent events where the inference server supports streaming. | Nothing is archived for you, so save what you need at the time. |
| [Asynchronous inference](https://docs.verda.com/serverless-containers/async-inference/) results | Use the `StatusPath` and `ResultPath` you were given, with the inference bearer token and the `X-Inference-Id` header. | You need the identifiers. There is no bulk listing of past requests. Results are retained for 24 hours, and request status for 7 days. |
| [Batch job](https://docs.verda.com/serverless-containers/batch-jobs/) results | `GET <YOUR_CONTAINERS_API_HOST>/status/<DEPLOYMENT_NAME>` and `/result/<DEPLOYMENT_NAME>` with the bearer token and `X-Inference-Id`. | Deadlines run from 600 to 604,800 seconds. A deployment listing is not a job history. Same retention as for asynchronous inference results. |
| Queued requests | Nothing to export. Queue TTL is visible through the scaling endpoints. | Drain the queue and cut over deliberately. Queued work does not migrate. |
| Logs and metrics | View them in the console. Status and replica reads are in the API. | There is no bulk export route for historical logs or metrics yet. |
| Secret values and file secret contents | Not available through the API, by design. | Use your own originals, or rotate the secrets at the destination. Ask us if you hold no copy. |

### 3.4 Clusters, and files you already hold

| Your data | How to export it | Watch out for |
|-----------|------------------|---------------|
| [Kubernetes](https://docs.verda.com/clusters/kubernetes/) resources | Run `kubectl` from the jump host, with the kubeconfig at `/root/.kube/config` or `/home/ubuntu/.kube/config`, and export resources natively as YAML or JSON. | The cluster API is private, so work from the jump host. Include your namespaces, custom resource definitions and configuration. Manifests do not carry volume contents, and there is no one shot cluster backup. |
| [Kubernetes storage](https://docs.verda.com/clusters/kubernetes/storage/) | `local-path` on the node root disk, `shared-path` on the shared filesystem, and `local-disk` on raw NVMe at `/mnt/local_disk`. | `local-path` shares around 300 GB with the operating system and is lost when a node is replaced. Copy from every relevant node, not only from shared storage. |
| [Slurm and Slinky](https://docs.verda.com/clusters/slinky/) jobs and files | SSH in. Job scripts and `slurm-<jobid>.out` are ordinary files, `squeue` and `sacct` work natively, and Apptainer images are `.sif` files. | `/tmp` in a step is cleared when the job finishes. `/local` persists across jobs and restarts, and `/home` and `/shared` are shared storage. See [Job environment](https://docs.verda.com/clusters/slinky/job-environment/). |
| Cluster logs, metrics and dashboards | Grafana, VictoriaMetrics and the Cluster Log Explorer. | Viewing is supported. A bulk export runbook is still to come. |
| CLI templates | They are already on your machine, under `~/.verda/templates/<resource>/`. `verda template show` displays them. See [Templates](https://docs.verda.com/developer-tools/verda-cli/reference/templates/). | Nothing to export from us. |
| [Terraform](https://docs.verda.com/developer-tools/infrastructure-as-code/terraform/) and OpenTofu | Your own configuration and state files, which you already hold. | State is not a backup of the data behind the resources. Use the API description for anything not in your state. |
| Custom images and snapshots | Raw disk copying. | There is no separate image or snapshot export route. |

### 3.5 Audit log

In the console, use **Download JSON**. Through the API, `POST /v1/audit/log/download` returns a `url` and an `expires_at`. See [Audit logs](https://docs.verda.com/account/audit-logs/) and the [audit log public API](https://docs.verda.com/account/audit-logs/public-api/).

- You get a JSON array of CloudEvents 1.0 objects, covering the last 90 days.
- Owner and admin roles only. A developer role gets an authorisation error.
- The console export ignores your table filters and gives you the whole window. The API filters by date, object and action, which is the better option on a busy project.
- The download link works for 15 minutes with no further authentication, so treat it like a credential.
- While audit logging is in beta, a few event types are not generated yet, so a missing event does not mean nothing happened.

## 4. Formats, standards and interoperability

Your files leave Verda in the formats your own applications wrote them in. We do not re-encode them and we do not wrap them in anything proprietary.

| Format | Where it applies |
|--------|------------------|
| Your own file formats, unchanged | Every file level copy |
| Raw disk image | A whole block device copied with `dd`. Not QCOW2, VMDK or OVA |
| JSON over HTTPS, OpenAPI 3.1.0 | All Cloud API |
| S3 compatible API | Object storage. Not every S3 operation or metadata behaviour is supported |
| CloudEvents 1.0 in JSON | The audit log export |
| NFS | Shared Filesystem mounts, same region |
| Docker images | Container registry pulls |
| YAML | CLI templates and Kubernetes manifests |

!!! info "The technical register"
    We keep an up to date online register setting out the data structures, data formats, standards and open interoperability specifications in which exportable data is available. This documentation site holds the specific information for each service. For the API, see the [Verda API reference](https://api.verda.com/v1/docs), which includes all formats used there. For Docker images, see the [Docker image specification](https://github.com/moby/docker-image-spec/blob/main/spec.md).

## 5. General information

**What will not move.** Live state stays behind: running processes, RAM and GPU memory, open connections. Plan a cutover or a checkpoint instead. Files and checkpoints on disk are unaffected. We do not publish a guaranteed egress rate or a maximum transfer size, so ask us first if your plan depends on a figure. Other customers' data is never in scope, in a switch or otherwise.

**Securing the transfer is your side of the job.** The connection, the tooling and the destination are under your control, so use credentials scoped to the migration and retire them when you are done, treat presigned download links and the audit log link as credentials because anyone holding them can use them, keep the data encrypted in transit, and check it is encrypted at rest once it lands. Verda encrypts data at rest in the services listed in this notice. Once your data leaves our systems, protecting it is yours.

**What we do not export.** The Terms and Conditions exclude three categories of data: data specific to the internal functioning of our services, where exporting it would risk breaching our or a third party's trade secrets; data relating to the integrity or security of the services, where exporting it would create a security risk; and our or a third party's software, models and other assets protected by intellectual property rights, or that you have no independent right to use. These exclusions cannot impede or delay your switch. Your own data, models, fine tunes, adapters and outputs are not excluded on this basis, and excluding one of our encryption keys does not exclude the data encrypted with it.

**Cost.** Switching is free. There is no charge for starting a switch, for the switch itself, or for the data transfer out while you move. Ordinary fees for the service you are still using continue while your agreement is in force, which is during the notice and switch periods.

**After you finish.** Once the switch is complete, or the retrieval period has expired, we erase all exportable data and digital assets generated by or relating to you, unless we have agreed a later date with you. If you asked only for erasure without switching, that happens at the end of the notice period. The 96 hour storage trash window is unrelated: it is ordinary deletion recovery during normal operation, not the retrieval period. This process does not delete your account and the user data associated with it. If that is your intention, remember to request it separately (see [Delete your account](https://docs.verda.com/account/account-and-access/delete-your-account/)).

## 6. Contact

For questions about any route on this page, contact us through your usual support channel inside our platform or at [support@verda.com](mailto:support@verda.com).

To start a switch, send your written notice to the notices address [support@verda.com](mailto:support@verda.com).
