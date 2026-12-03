<!-- Source: https://docs.boat.dev/api/reference/environments/create-sandbox-environment | fetched 2026-12-02 | verbatim copy -->

# Create an environment
Source: https://docs.boat.dev/api/reference/environments/create-sandbox-environment

openapi/boat-v1.yaml POST /environments
Create a new named environment. It starts on version 1 with `safeForThirdParties` on, so nothing of yours goes into its sandboxes. Send `safeForThirdParties` false to pass your GitHub access, secrets and credentials.
