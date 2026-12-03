<!-- Source: https://docs.boat.dev/api/reference/sandboxes/get-stop | fetched 2026-12-02 | verbatim copy -->

# Get a stop
Source: https://docs.boat.dev/api/reference/sandboxes/get-stop

openapi/boat-v1.yaml GET /sandboxes/{sandboxId}/stops/{stopId}
Returns one stop of this sandbox by the id that `POST /sandboxes/{sandboxId}/stop` returned. Old stops stay readable after a resume or a later stop. Returns 404 when the id is unknown or belongs to another sandbox.
