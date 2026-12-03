<!-- Source: https://docs.boat.dev/api/reference/agent/get-desktop-streaming-url | fetched 2026-12-02 | verbatim copy -->

# Get the desktop URL
Source: https://docs.boat.dev/api/reference/agent/get-desktop-streaming-url

openapi/boat-v1.yaml POST /sandboxes/{sandboxId}/desktop
Create or fetch a secret-bearing desktop/noVNC URL for live computer-use visibility. Use `?vnc=1` for noVNC; a `provisioning: true` response means poll again.
