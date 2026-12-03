<!-- Source: https://docs.verda.com/start-here/services-overview/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "A side-by-side overview of every Verda service, from instances and clusters, serverless containers, storage, and more, so you can pick the right one."
revision_date: 21.11.2026
---

# Services Overview

Verda offers a variety of services for our customers. We offer on-demand access, as well as direct and long-term access, to high-end GPU compute, CPU compute, Storage, Serverless Containers, and Managed Inference. Below is an outline of each of our services and supporting materials.

### Bare Metal

**Bare metal** contracts provide the customer with sole access to an entire physical server on a contract-only basis. These can be in an arrangement of clusters or singular full servers. For instance, a customer may book a 128-GPU H200 cluster for six months. This would be specifically prepared for the client based on their requirements and can include adjustments to some hardware specifications and additional support services.

These bare metal servers are non-virtual devices and are fully assigned to the customer. Bare Metal customers do not share their device with any other customers and are the sole tenant within the physical server. Verda is responsible for maintaining the power, networking, and physical operation of the server.

### Instant Clusters

[**Instant Clusters**](https://docs.verda.com/clusters/) are virtualized on-demand clusters.  In this arrangement, Verda is responsible for the power, networking, physical operation of the hardware, and software operation of the host machines, as well as the initial setup of the virtual machine instances comprising the cluster. However, software updates and internal configuration changes inside the virtual machine instances are the customer's responsibility.

### GPU and CPU Instances

On-demand [**GPU and CPU instances**](https://docs.verda.com/instances/) are available via the cloud console. These are available in numerous configurations with multiple GPU models, numbers of GPUs, and CPU-core counts. These instances are available as on-demand (pay per usage) or as long-term deployments (one month to two years). On-demand instances are available as:

1. Uninterruptible fixed or dynamically-priced instances, 
2. Interruptible spot instances, offered at a discounted rate. 

!!! info
    Spot instances may be discontinued at any point and allocated to on-demand or other services. This may mean that a spot instance is removed even a few seconds after creation.


In contract agreements, it is possible to arrange a credit limit or outline a specific arrangement of instances instead of pre-paying for services, as is the case with our self-service agreements.

### Storage

We offer four types of **Storage** solutions: [**Block Volumes**](https://docs.verda.com/storage/block-volumes/attach-a-block-volume/), a [**Shared File System**](https://docs.verda.com/storage/shared-filesystem/create-a-shared-filesystem/), [**Object Storage**](https://docs.verda.com/storage/object-storage/), and a private [**Container Registry**](https://docs.verda.com/storage/container-registry/). The Block Volumes are required for the operation of an instance, as these are the OS drives. The Shared File System can be accessed by multiple instances simultaneously. Object Storage provides S3-compatible bucket storage for datasets, logs, or artifacts. The Container Registry is used for storing and deploying private container images.

### Managed Kubernetes

[**Managed Kubernetes**](https://docs.verda.com/managed-kubernetes/) provides Kubernetes clusters where Verda hosts and operates the control plane, and the customer's worker nodes are Verda instances in node pools. Verda is responsible for the control plane and the platform add-ons it installs. The customer is responsible for their workloads, for what they expose from the worker nodes, and for the access they grant. Managed Kubernetes is in a limited pilot.

### Serverless Containers

[**Serverless Containers**](https://docs.verda.com/serverless-containers/) are a managed service in which Verda hosts and scales customers' containers. A unique endpoint with bearer-token authentication is created for each container that the customer hosts with Verda. The customer is expected to build their own services that make requests to the container endpoints.

Customers are responsible only for the internal operation of their containers. They may send traffic to the endpoint through our systems or through their services hosted elsewhere. 

### Inference

[**Verda Inference**](https://docs.verda.com/inference/) provides API access to open models through managed, OpenAI-compatible endpoints run by Verda, billed per token. The customer is responsible only for the inputs they send to the endpoints; there are no GPUs to deploy or manage.
