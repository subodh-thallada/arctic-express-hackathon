<!-- Source: https://docs.boat.dev/api/reference/account/update-organization | fetched 2026-12-02 | verbatim copy -->

# Update organization settings
Source: https://docs.boat.dev/api/reference/account/update-organization

openapi/boat-v1.yaml PATCH /orgs/{org}
The owner renames the organization with `name`. Requests that name the organization by its old name fail after the rename; its id does not change. The billing name on new invoices follows when it is still the organization name. If Stripe does not answer, the request fails with 502 and nothing changes. Owners and admins set whether new sandboxes of the organization start private (only their creator can use them) or shared (every member can use those that hold none of their creator's logins). The default is shared. Existing sandboxes keep their setting; their creators change it with `POST /sandboxes/{sandboxId}/share` and `POST /sandboxes/{sandboxId}/unshare`. A fork of a private sandbox is private.
