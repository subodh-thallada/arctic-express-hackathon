<!-- Source: https://docs.verda.com/confidential-computing/protecting-your-data/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Protect data at rest inside a Verda Confidential VM: create a user with an encrypted home folder and verify the encryption."
revision_date: 25.11.2026
---

# Protecting Your Confidential Data

When running a Confidential VM, you can create a user with an encrypted home folder so that your data at rest is also protected.

## Create an encrypted user

```console
$ sudo adduser --encrypt-home newusername
$ sudo usermod -aG sudo newusername
```

Log in to your user with `login` (this will ask for your password and decrypt the home folder):

```console
$ login newusername
```

## Verify home folder encryption

Create a test file from your user session:

```console
$ echo "secret 123" > ~/test.txt
```

Then exit and inspect the home folder as root. If encryption is working correctly, you will not see `test.txt` but instead encrypted directory entries:

```console
$ exit
root@ncc-vm:~# ls -lah /home/newusername/
total 8.0K
dr-x------ 2 newusername newusername   4.0K Mar  2 14:25 .
drwxr-xr-x 4 root        root          4.0K Mar  2 14:44 ..
lrwxrwxrwx 1 newusername newusername   33 Mar  2 14:25 .Private -> /home/.ecryptfs/newusername/.Private
lrwxrwxrwx 1 newusername newusername   34 Mar  2 14:25 .ecryptfs -> /home/.ecryptfs/newusername/.ecryptfs
```
