<!-- Source: https://docs.verda.com/instances/create-an-instance/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Create a Verda GPU or CPU instance step by step: choose your hardware and an image, add storage and SSH keys, then deploy it in around thirty seconds."
revision_date: 03.09.2026
---

# Set up a CPU or GPU instance

Create an account and get a CPU or GPU instance up and running within a few minutes!

## Deploy New Instance

<!-- --8<-- [start:njoin-launch-instance] -->

Click the **Deploy Instance** button on the top right of the **Instances** page.

### Choose instance type and contract

On-demand instances are available for **Pay As You Go** pricing, with billing calculated in pre-paid 10-minute increments. If an instance is terminated before the billed period ends, the unused portion is automatically refunded within the next billing period. _Long-term rentals are paid fully up-front._

Spot instances are only available for reduced **Pay As You Go** pricing because they can be evicted by Verda at any point without warning.

***

### Choose GPU or CPU model and size

First choose the model you would like. You can see the available sizes on the bottom of each model card (grey are unavailable). After clicking the desired model, the size section will appear with specifications. Select your desired size or request to be notified when it is available by clicking the **Notify** button.
<!-- --8<-- [end:njoin-launch-instance] -->

![](https://docs.verda.com/assets/set-up-gpu-instance-model-and-size.png)

***

<!-- --8<-- [start:njoin-launch-instance] -->
### Choose location

In most cases, the above choices will automatically select the location for your instance.  
Please note that all storage attached/shared to your compute must be in the same location.
<!-- --8<-- [end:njoin-launch-instance] -->

[Learn more about our data center locations](https://docs.verda.com/start-here/locations-and-sustainability/)

![](https://docs.verda.com/assets/set-up-gpu-instance-location.png)

***

<!-- --8<-- [start:njoin-launch-instance] -->
### Configure the operating system

You can choose between Ubuntu and JupyterLab with various configurations. Click the menu to select your preferred image configuration.
<!-- --8<-- [end:njoin-launch-instance] -->

![](https://docs.verda.com/assets/set-up-gpu-instance-os-selection.png)

***

<!-- --8<-- [start:njoin-launch-instance] -->
### Add storage

Create new storage by clicking the **Add volume** or **Add shared filesystem** buttons, or select existing storage by clicking **Add existing storage**.

Your block volumes must be detached in order to be attached to a new instance. Storage must be in the same location as the instance to be attached/shared.
<!-- --8<-- [end:njoin-launch-instance] -->

![](https://docs.verda.com/assets/set-up-gpu-instance-storage.png)

***

<!-- --8<-- [start:njoin-launch-instance] -->
### Choose or create SSH key

Add a new SSH key from the **Deploy instance** page or **Credentials** page.
<!-- --8<-- [end:njoin-launch-instance] -->
View [Creating an SSH key](https://docs.verda.com/instances/ssh-keys-and-access/manage-ssh-keys/).

***

<!-- --8<-- [start:njoin-launch-instance] -->
### Load a startup script (optional)

A startup script is a bash script that runs automatically when you deploy your GPU instance for the first time. It's handy for automating tasks without having to SSH into the instance and run the script manually.
<!-- --8<-- [end:njoin-launch-instance] -->

***

<!-- --8<-- [start:njoin-launch-instance] -->
### Choose hostname and description

The **hostname** is a human-friendly name to help you recognize an instance. The **description** shows various information about what type of instance it is, including OS, GPU model, and location. These are automatically generated, but you can edit them to be anything you want.

!!! info
    The hostname cannot be changed after deployment
<!-- --8<-- [end:njoin-launch-instance] -->


***

### Review and Deploy

Review your order summary and click **Deploy now** or continue through the payment flow to deploy your instance. If you are ordering a long-term instance, you will pay for the full contract up front [view pricing and billing](https://docs.verda.com/account/billing/pricing-and-billing/). For large-scale long-term contracts with monthly invoicing, please contact us via chat or [support@verda.com](mailto:support@verda.com).

![](https://docs.verda.com/assets/set-up-gpu-instance-order-summary.png)
