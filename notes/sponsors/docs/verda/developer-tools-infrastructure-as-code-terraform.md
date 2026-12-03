<!-- Source: https://docs.verda.com/developer-tools/infrastructure-as-code/terraform/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Manage Verda infrastructure as code with the official Terraform provider, including the supported compute, storage, and serverless container resources."
revision_date: 03.09.2026
---

# Terraform

Terraform allows you to manage Verda infrastructure declaratively using infrastructure as code. With the Verda Terraform provider, you can provision and maintain GPU compute instances, storage volumes, and container workloads in a reproducible and version-controlled way.

This section documents how to use Terraform to interact with Verda Cloud resources.

***

#### Quickstart

Add the Verda provider to your Terraform configuration:

```hcl
terraform {
  required_providers {
    verda = {
      source  = "verda-cloud/verda"
      version = "~> 1.0"
    }
  }
}

provider "verda" {}
```

Authentication is handled via environment variables:

```bash
export VERDA_CLIENT_ID="your-client-id"
export VERDA_CLIENT_SECRET="your-client-secret"
```

Once configured, you can start defining Verda resources such as compute instances, volumes, and containers.

***

#### Docs

[Getting Started](https://docs.verda.com/developer-tools/infrastructure-as-code/terraform/quickstart/)

[Authentication](https://docs.verda.com/developer-tools/infrastructure-as-code/terraform/authentication/)

[Provider Configuration](https://docs.verda.com/developer-tools/infrastructure-as-code/terraform/provider-configuration/)

[Compute – Instances](https://docs.verda.com/developer-tools/infrastructure-as-code/terraform/compute-instances/)

[Compute – SSH Keys](https://docs.verda.com/developer-tools/infrastructure-as-code/terraform/compute-ssh-keys/)

[Compute – Startup Scripts](https://docs.verda.com/developer-tools/infrastructure-as-code/terraform/compute-startup-scripts/)

[Storage – Volumes](https://docs.verda.com/developer-tools/infrastructure-as-code/terraform/storage-volumes/)

[Containers – Containers](https://docs.verda.com/developer-tools/infrastructure-as-code/terraform/containers-containers/)

[Containers – Serverless Jobs](https://docs.verda.com/developer-tools/infrastructure-as-code/terraform/containers-serverless-jobs/)

#### What you can manage with Terraform

Using the Verda provider, you can manage:

* **Compute**
  * GPU instances
  * SSH keys for instance access
  * Startup scripts for automated provisioning
* **Storage**
  * Persistent NVMe volumes
  * Volume attachment to instances
* **Containers**
  * Serverless container deployments
  * Serverless batch jobs
  * Private container registry credentials
* **Lifecycle operations**
  * Create, update, and destroy resources
  * Import existing Verda resources into Terraform state

***

#### Documentation structure

The Terraform documentation is organized by resource type:

* **Getting Started** – Installing Terraform and verifying access
* **Authentication** – How Terraform authenticates with Verda
* **Provider Configuration** – Provider settings and options
* **Compute** – Instances, SSH keys, and startup scripts
* **Storage** – Persistent volumes
* **Containers** – Containers, serverless jobs, and registry credentials
* **Importing Existing Resources** – Bringing existing infrastructure under Terraform management

Use the navigation sidebar to jump directly to the resource you want to manage.

***

#### Terraform and OpenTofu compatibility

The Verda provider is compatible with both Terraform and OpenTofu.  
If you are using OpenTofu, see the **OpenTofu** section for registry configuration and migration notes.
