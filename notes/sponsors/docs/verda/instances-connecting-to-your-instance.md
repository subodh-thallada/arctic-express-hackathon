<!-- Source: https://docs.verda.com/instances/connecting-to-your-instance/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Connect to a Verda instance over SSH from macOS, Linux, or Windows, including key setup, the correct username, and how to find your instance host address. Set up remote desktop access to Verda compute resources for GUI applications, covering the server install, the connection method, and the security notes."
revision_date: 17.09.2026
---

# Connecting to Your Instance

=== "Connect to your server"


    After setting up your server, you receive access using the IP address stated in the console. You can also easily copy the SSH login from the instance card or overview page.

    ![](https://docs.verda.com/assets/connecting-server-login.png)

    If you are using a command line tool/terminal, you can connect to your instance using the following command:

    ```bash
    ssh -i /path/to/your/key/id_rsa root@135.181.63.202
    ```

    Alternatively, you can use your favorite SSH client to connect to the server. Below is an example using Putty:

    ![](https://docs.verda.com/assets/connecting-server-putty-session.png)

    Add your server info to Putty and click `Save`. After saving, you will need to add your private key:

    ![](https://docs.verda.com/assets/connecting-server-putty-key.png)

    Add your key, go back to `session` and save again. Don’t forget to click save again on `session`, or your private key won’t be saved! 

    Next, we click `Open` and are greeted with our login screen. Use username `root` to proceed. If you used an authentication key with a passphrase, you will be prompted to type it in. You should now be logged in now!

    !!! tip "Tip"
        You can paste text into your terminal in Putty by right-clicking. You can copy things from your terminal to your Windows desktop by just selecting text (no need to press `ctrl+c` or copy), it will save the text in the clipboard.

=== "Remote desktop access"

    Sometimes it is useful to manage the CPU and GPU instances from a visual desktop interface.

    Follow these steps to set up a remote desktop environment with VNC server using [TigerVNC](https://tigervnc.org/) on Linux systems like Ubuntu 24.04. This setup allows you to remotely access a lightweight graphical desktop on Verda virtual machine instances.

    #### Connect to your instance using SSH

    ```bash
    ssh user@INSTANCE_IP_ADDRESS
    ```

    #### Update The System

    Follow the instructions on [Securing Your Instance](https://docs.verda.com/instances/secure-your-instance/) if you have not done that before

    ```bash
    apt update
    apt upgrade
    ```

    #### Install XFCE Desktop Environment and tigerVNC server

    ```bash
    apt install xfce4 xfce4-goodies tigervnc-standalone-server tigervnc-common
    ```

    #### Remove nvidia drivers and reboot <mark style="color:red;">if</mark> using CPU only node

    ```bash
    # Do only if using CPU node
    apt remove *nvidia*
    reboot
    ```

    #### Start the VNC server:

    ```bash
    tigervncserver -xstartup /usr/bin/startxfce4
    ```

    Now your instance has a VNC server running and is ready for the VNC connection. Next commands are run on the machine that you want to use for viewing and controlling the desktop.

    #### Create an SSH tunnel to secure the VNC connetion

    Run this command on the machine that you will use to connect to your instance. If you want to keep the SSH tunnel connection in the background, you can use `screen` or `tmux` commands.

    ```
    ssh -L 5901:localhost:5901 username@REMOTE_IP
    ```

    #### Connect Using a VNC Client

    Use any VNC viewer (e.g., TigerVNC Viewer, RealVNC, or Remmina) and connect to localhost:5901.

    #### Tips

    * You can change the vnc ports and make multiple connections, they will get assigned different ports 5901, 5902 etc..
    * You can also use other compatible Linux desktop environments like Ubuntu Desktop (Gnome), KDE Plasma on the instances. [XFCE Desktop](https://www.xfce.org/) is recommended for most users since it is lightweight and simple to use without much configuration and works with default Verda OS images.
