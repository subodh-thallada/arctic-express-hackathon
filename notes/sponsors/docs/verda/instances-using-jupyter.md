<!-- Source: https://docs.verda.com/instances/using-jupyter/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Access JupyterLab on Verda GPU instances: launch it from a preconfigured image, open the notebook in your browser, and secure the connection properly. Connect VS Code to a Jupyter notebook running on a Verda GPU instance, using SSH remote development and port forwarding for a properly local-feeling workflow."
revision_date: 11.11.2026
---

# Using Jupyter

## Access JupyterLab

JupyterLab runs on your instance and listens on port `8888` by default. We firewall it out for you. Use SSH port-forwarding.

### Start an instance

In the **Main OS volume** section, choose **JupyterLab**. Leave the default configuration, or increase the size if you need more space for datasets or models.

### Secure the instance

!!! warning
    Do not open port `8888` to the internet. Use SSH tunneling.

### Connect from your browser (recommended)

#### 1) Create an SSH tunnel

Run this in a terminal on your laptop/desktop:

```bash
ssh -L 8888:localhost:8888 <user>@IP_OF_YOUR_INSTANCE
```

Replace `IP_OF_YOUR_INSTANCE` with your instance's public IP address and `<user>` with your SSH username. See [Connecting to Your Server](https://docs.verda.com/instances/connecting-to-your-instance/) if you need help with your SSH key or connection details.

If you use `root`, the command looks like:

```bash
ssh -L 8888:localhost:8888 root@IP_OF_YOUR_INSTANCE
```

This opens an SSH session on your instance and forwards the port to your laptop/desktop. Keep this session open while you use JupyterLab.

If JupyterLab uses a different port, forward that port instead.

#### 2) Get the token on the instance

Run the following commands in the SSH session from step 1, on your instance.

**From the instance**

```bash
# SSH into the instance and print token to local terminal
ssh root@IP_OF_YOUR_INSTANCE 'cat /run/verda/jupyter.env'
```

Copy the value after `token=` from the URL in the output.

#### 3) Open JupyterLab locally

Open this URL in a browser on your laptop/desktop:

* http://127.0.0.1:8888/

Paste the token into the token or password field, then log in. Keep the SSH session from step 1 open while you use JupyterLab.

Want editor features like linting and AI copilots instead of the browser? See the **VS Code** section below — it connects to this same forwarded URL.

## VS Code

Use VS Code when you want editor features like linting and AI copilots. You'll connect VS Code to the Jupyter server running on your instance.

### Before you start

Complete the **Access JupyterLab** section above first — specifically:

* Securing your instance ([Securing Your Instance](https://docs.verda.com/instances/secure-your-instance/))
* Creating the SSH tunnel to `127.0.0.1:8888`
* Getting the `token=...` value

!!! info
    Keep the SSH tunnel terminal open while you use VS Code.

### Connect VS Code to the remote kernel

Make sure the VS Code **Jupyter** extension is installed. Then connect to the forwarded URL (`http://127.0.0.1:8888`).

1.  **Select an existing Jupyter server**

    Open any local `*.ipynb`. Select **Existing Jupyter Server**.

    ![](https://docs.verda.com/assets/vs-code-jupyter-select-existing-server.png)

2.  **Enter the local forwarded URL**

    Use:

    * `http://127.0.0.1:8888`

    ![](https://docs.verda.com/assets/vs-code-jupyter-enter-url.png)

3.  **Authenticate with the token**

    When prompted for a password, paste the Jupyter `token` value.

    ![](https://docs.verda.com/assets/vs-code-jupyter-enter-token.png)

4.  **Name the server**

    Pick any display name.

    ![](https://docs.verda.com/assets/vs-code-jupyter-name-server.png)

5.  **Select a kernel**

    Choose a kernel. These are typically available on the image:

    * Python (Conda)

You should now be able to run code on your remote machine through VS Code.
