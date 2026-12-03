<!-- Source: https://api.verda.com/llms.txt | fetched 2026-12-02 | verbatim copy -->

# Verda Cloud Public API

- **OpenAPI Version:** `3.1.0`
- **API Version:** `v1`

# Introduction

Verda Cloud API allows you to deploy, control instances & more via external code.

## Open API schema

Download OpenAPI 3.1.0 schema here: [/v1/openapi.json](/v1/openapi.json)

The API is a RESTful API over HTTPS, all requests & responses use JSON as the data exchange format.

## Official SDKs

The following SDK packages maintained by Verda Cloud and use this API:

- **Python SDK**: <https://github.com/verda-cloud/sdk-python>
- **Go SDK**: <https://github.com/verda-cloud/verdacloud-sdk-go>
- **Terraform** and **OpenTofu** provider: <https://github.com/verda-cloud/terraform-provider-verda>



# Quick Start Guide

We use [OAuth 2.0 Client Credentials](https://oauth.net/2/grant-types/client-credentials/) authentication scheme.

You can generate credentials via the console UI <https://console.verda.com> for external applications to use Verda API. The credentials are used to generate Access & Refresh tokens. All requests to this API must be authenticated using the Access token, except for a few open endpoints. Access tokens have a short lifespan, and can be regenerated using the Refresh token.

## 1. Get Credentials from the Verda Cloud Dashboard

Go to the Project page => **Keys** => **Cloud API Credentials** section and click on **Create**.

These credentials will be used like a username & password for your application. Store the client secret safely - like a password.



## 2. Generate Access Token

An Access Token is needed to be sent with any API call for authentication. The Access Token has a limited lifetime and is expired after a while as defined in `expires_in`.

It is used as a [bearer token](https://developer.mozilla.org/en-US/docs/Web/HTTP/Authentication#bearer)



### To get an access token, call the token endpoint with the credentials obtained in step 1:

```json
{
  "method": "post",
  "url": "https://api.verda.com/v1/oauth2/token",
  "headers": {
    "Content-Type": "application/json"
  },
  "body": {
    "grant_type": "client_credentials",
    "client_id": "<YOUR_CLIENT_ID>",
    "client_secret": "<YOUR_CLIENT_SECRET>"
  }
}
```

A valid response would look similar to this:

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJoZXkiOiJ5b3UgYWN1YWxseSBjaGVja2VkIHRoaXM_In0.0RjcdKQ1NJP9gbRyXITE6LFFLwKGzeeshuubnkkfkb8",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ3b3ciOiJhbmQgdGhpcyB0b28_In0.AC5gk-o-MOptUgrouEErlhr8WT3Hg_RR6px6A0I7ZEk",
  "scope": "cloud-api-v1"
}
```

`access_token` is the token value, to be used in the next step.

`expires_in` is the duration in seconds until the token is expired.

`refresh_token` can be used to create a new access token if expired.

When an Access Token expires, create a new one using the refresh token:

```json
{
  "method": "post",
  "url": "https://api.verda.com/v1/oauth2/token",
  "headers": {
    "Content-Type": "application/json"
  },
  "body": {
    "grant_type": "refresh_token",
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ3b3ciOiJhbmQgdGhpcyB0b28_In0.AC5gk-o-MOptUgrouEErlhr8WT3Hg_RR6px6A0I7ZEk"
  }
}
```

The response will include a new token.



## 3. Make REST API Calls

That's it, you are ready to use the API, don't forget to add the Access Token to your calls:

Let's call the `/balance` endpoint.

Add the Access Token value to the `Authorization` header, preceded by the "Bearer" string and a space:

```json
{
  "method": "get",
  "url": "https://api.verda.com/v1/balance",
  "headers": {
    "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJoZXkiOiJ5b3UgYWN1YWxseSBjaGVja2VkIHRoaXM_In0.0RjcdKQ1NJP9gbRyXITE6LFFLwKGzeeshuubnkkfkb8"
  }
}
```



# Rate Limits

Authenticated public API requests are rate limited per project in 60 second windows.

## Limits enforced

- **Project limit**: 500 requests per minute for all authenticated API requests made for the same project
- **Endpoint limit**: 60 requests per minute for the same project, HTTP method, and request path combination

The endpoint limit key includes the full request path. Route-specific endpoint policies override the regular endpoint limit for the matching request path.

## Headers

Rate limit information is returned in response headers on authenticated requests:

- `RateLimit-Policy`: configured limits and window
- `RateLimit`: current remaining quota and reset time per limit

If a limit is exceeded, the API will return HTTP `429 Too Many Requests` and also include a `Retry-After` header with the number of seconds until requests are allowed again.

### Example of successful response with rate limits policy specified

```curl
curl -X GET --verbose https://api.verda.com/v1/instances
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8
Content-Length: 213
RateLimit-Policy: "project";q=500;w=60, "endpoint";q=60;w=60
RateLimit: "project";r=486;t=37, "endpoint";r=48;t=37

{...}
```

### Example of throttled response

```curl
curl -X GET --verbose https://api.verda.com/v1/instances

HTTP/1.1 429 Too Many Requests
Content-Type: application/json; charset=utf-8
Content-Length: 11
RateLimit-Policy: "project";q=500;w=60, "endpoint";q=50;w=60
RateLimit: "project";r=419;t=44, "endpoint";r=0;t=49
Retry-After: 49
```



# Pagination

Some endpoints support pagination using the `page` and `pageSize` query parameters. For backward compatibility, pagination does not change the JSON response payload format. Instead, clients request a page with query parameters and read pagination metadata from response headers.

## Request and response format

- `page`: `1`
- `pageSize`: `10` (can be extended to a maximum of 100 records per page)

When pagination is available, the response includes these headers:

- `X-Page`: current page number
- `X-Page-Size`: current page size
- `X-Total-Count`: total number of matching items

Example request:

```bash
GET /v1/scripts?page=1&pageSize=100
```

Example response:

```http
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 11111
X-Page: 1
X-Page-Size: 100
X-Total-Count: 10000

[{ "id": "2b1af58-7537-4edb-ba81-82cee082c5e9", "name": "My startup script" }]
```



# Errors

Error response body has following schema:

| Key     | Info                                     |
| ------- | ---------------------------------------- |
| code    | Error type                               |
| message | Textual description of the error details |

## Error types

| Code                  | Description                                                                     | Matching HTTP error code |
| --------------------- | ------------------------------------------------------------------------------- | ------------------------ |
| invalid\_request      | Invalid request, usually an input error - missing or invalid property etc.      | 400                      |
| unauthorized\_request | Access token is missing or invalid                                              | 401                      |
| insufficient\_funds   | Not enough funds to perform the action                                          | 402                      |
| forbidden\_action     | Can't perform the current action                                                | 403                      |
| not\_found            | Resource not found, or invalid path                                             | 404                      |
| payload\_too\_large   | Request body is larger than the endpoint accepts                                | 413                      |
| rate\_limit\_exceeded | Too many requests for the current project or endpoint window                    | 429                      |
| server\_error         | Error on datacrunch's side                                                      | 500                      |
| bad\_gateway          | An upstream service failed or could not be reached                              | 502                      |
| service\_unavailable  | Not enough resources at the moment, try again later or use a different resource | 503                      |
| gateway\_timeout      | An upstream service did not respond in time; the action may still complete      | 504                      |



# Compatibility

The API is versioned in the path (`/v1`) and evolves in place. We add to it regularly, so your client should tolerate the following without breaking:

- **New response fields.** Ignore properties you do not recognise rather than rejecting the response. Avoid strict schema validation that fails on unknown properties.
- **New enum values.** Treat every enumerated set as open-ended. Handle unrecognised values with a sensible default rather than an exhaustive match that throws.



# Changelog

API changes are published in the Verda release notes at [docs.verda.com/release-notes/verda-api-changes](https://docs.verda.com/release-notes/verda-api-changes/).

## Servers

- **URL:** `http://localhost:3010`

## Operations

### Create a private network

- **Method:** `POST`
- **Path:** `/v1/private-networks`
- **Tags:** Private Networks

#### Request Body

##### Content-Type: application/json

- **`name` (required)**

  `string` — Private network name (unique within the project). The network is global — its subnets are per-location.

- **`is_default`**

  `boolean`, default: `false`

- **`mode`**

  `string`, possible values: `"auto", "custom"`, default: `"custom"`

**Example:**

```json
{
  "name": "prod-net",
  "mode": "custom",
  "is_default": false
}
```

#### Responses

##### Status: 201

###### Content-Type: application/json

- **`created_at` (required)**

  `string`, format: `date-time`

- **`created_by_user_id` (required)**

  `string` — Who created the network

- **`id` (required)**

  `string`

- **`is_default` (required)**

  `boolean` — The network a deploy attaches to when it names neither \`network\` nor \`subnet\`

- **`mode` (required)**

  `string`, possible values: `"auto", "custom"` — \`auto\`: subnets are created per location on first use. \`custom\`: you create them.

- **`name` (required)**

  `string`

**Example:**

```json
{
  "id": "pn_d90ky5tk",
  "name": "prod-net",
  "mode": "auto",
  "is_default": true,
  "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "created_at": ""
}
```

### List private networks

- **Method:** `GET`
- **Path:** `/v1/private-networks`
- **Tags:** Private Networks

#### Responses

##### Status: 200

###### Content-Type: application/json

**Array of:**

- **`created_at` (required)**

  `string`, format: `date-time`

- **`created_by_user_id` (required)**

  `string` — Who created the network

- **`id` (required)**

  `string`

- **`is_default` (required)**

  `boolean` — The network a deploy attaches to when it names neither \`network\` nor \`subnet\`

- **`mode` (required)**

  `string`, possible values: `"auto", "custom"` — \`auto\`: subnets are created per location on first use. \`custom\`: you create them.

- **`name` (required)**

  `string`

**Example:**

```json
[
  {
    "id": "pn_d90ky5tk",
    "name": "prod-net",
    "mode": "auto",
    "is_default": true,
    "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
    "created_at": ""
  }
]
```

### Get a private network

- **Method:** `GET`
- **Path:** `/v1/private-networks/{id}`
- **Tags:** Private Networks

#### Responses

##### Status: 200

###### Content-Type: application/json

- **`created_at` (required)**

  `string`, format: `date-time`

- **`created_by_user_id` (required)**

  `string` — Who created the network

- **`id` (required)**

  `string`

- **`is_default` (required)**

  `boolean` — The network a deploy attaches to when it names neither \`network\` nor \`subnet\`

- **`mode` (required)**

  `string`, possible values: `"auto", "custom"` — \`auto\`: subnets are created per location on first use. \`custom\`: you create them.

- **`name` (required)**

  `string`

**Example:**

```json
{
  "id": "pn_d90ky5tk",
  "name": "prod-net",
  "mode": "auto",
  "is_default": true,
  "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "created_at": ""
}
```

### Rename a private network, or make it the default

- **Method:** `PATCH`
- **Path:** `/v1/private-networks/{id}`
- **Tags:** Private Networks

#### Request Body

##### Content-Type: application/json

- **`is_default`**

  `boolean` — The network a deploy attaches to when it names neither \`network\` nor \`subnet\`

- **`name`**

  `string` — Private network name (unique within the project)

**Example:**

```json
{
  "name": "prod-net",
  "is_default": true
}
```

#### Responses

##### Status: 200

###### Content-Type: application/json

- **`created_at` (required)**

  `string`, format: `date-time`

- **`created_by_user_id` (required)**

  `string` — Who created the network

- **`id` (required)**

  `string`

- **`is_default` (required)**

  `boolean` — The network a deploy attaches to when it names neither \`network\` nor \`subnet\`

- **`mode` (required)**

  `string`, possible values: `"auto", "custom"` — \`auto\`: subnets are created per location on first use. \`custom\`: you create them.

- **`name` (required)**

  `string`

**Example:**

```json
{
  "id": "pn_d90ky5tk",
  "name": "prod-net",
  "mode": "auto",
  "is_default": true,
  "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "created_at": ""
}
```

### Delete a private network and its subnets/workloads

- **Method:** `DELETE`
- **Path:** `/v1/private-networks/{id}`
- **Tags:** Private Networks

#### Responses

##### Status: 204

### List the instances and cluster nodes on a private network

- **Method:** `GET`
- **Path:** `/v1/private-networks/{id}/workloads`
- **Tags:** Private Networks

#### Responses

##### Status: 200

###### Content-Type: application/json

**Array of:**

- **`cluster_id` (required)**

  `string` — The cluster a \`cluster\_node\` belongs to; null for an instance

- **`created_at` (required)**

  `string`, format: `date-time`

- **`created_by_user_id` (required)**

  `object`

- **`hostname` (required)**

  `string`

- **`id` (required)**

  `string` — The instance id; for a \`cluster\_node\`, the node id as \`worker\_nodes\[].id\` of the cluster reports it

- **`kind` (required)**

  `string`, possible values: `"instance", "cluster_node"`

- **`location` (required)**

  `object` — Datacenter it runs in — the subnet's

- **`model` (required)**

  `object` — For a \`cluster\_node\`, its cluster's

- **`private_ip` (required)**

  `string` — Address on the private network

- **`public_ip` (required)**

  `object` — Public address, null when it has none

- **`status` (required)**

  `string`, possible values: `"running", "provisioning", "offline", "discontinued", "unknown", "ordered", "notfound", "new", "error", "deleting", "validating", "no_capacity", "installation_failed"`

- **`subnet_id` (required)**

  `string` — Subnet it draws its address from

- **`template` (required)**

  `object` — For a \`cluster\_node\`, its cluster's

**Example:**

```json
[
  {
    "id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
    "kind": "instance",
    "cluster_id": "b0c1b7e4-6b0f-4f0e-9d53-0c4c1d2b7a11",
    "subnet_id": "sn_82gp8jck",
    "location": {
      "code": "FIN-01",
      "name": "Finland 1",
      "country_code": "FI"
    },
    "hostname": "hazy-star-swims-fin-01",
    "status": "running",
    "model": {
      "code": "L40S",
      "name": "NVIDIA L40S",
      "category": "GPU",
      "manufacturer": "NVIDIA",
      "cluster_model_code": null
    },
    "template": {
      "instance_type": "CPU.4V",
      "cpu_cores": 4,
      "cpu_model": "AMD Turin",
      "gpu_number": 0,
      "gpu_vram_gb": 0,
      "ram_gb": 22
    },
    "private_ip": "10.0.0.5",
    "public_ip": "203.0.113.5",
    "created_at": "",
    "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef"
  }
]
```

### Create a subnet in a private network

- **Method:** `POST`
- **Path:** `/v1/private-networks/{id}/subnets`
- **Tags:** Private Networks

#### Request Body

##### Content-Type: application/json

- **`cidr` (required)**

  `string` — IPv4 CIDR the workload overlay IPs are allocated from

- **`location_code` (required)**

  `string` — Datacenter location code this subnet lives in

- **`name` (required)**

  `string`

- **`is_default`**

  `boolean` — If true, this subnet is the default subnet in its datacenter. A datacenter can have only one default subnet. When omitted, this subnet is the default if no other subnet is.

**Example:**

```json
{
  "location_code": "FIN-01",
  "name": "workers",
  "cidr": "10.0.0.0/24",
  "is_default": true
}
```

#### Responses

##### Status: 201

###### Content-Type: application/json

- **`cidr` (required)**

  `string`

- **`created_at` (required)**

  `string`, format: `date-time`

- **`created_by_user_id` (required)**

  `string` — Who created the subnet

- **`default_route_instance` (required)**

  `object` — Instance carrying this subnet’s internet traffic; null when it has no default route

  **All of:**

  - **`hostname` (required)**

    `string`

  - **`id` (required)**

    `string`

  - **`private_ip` (required)**

    `string` — Address on the private network

  - **`public_ip` (required)**

    `object` — Public address, null when the instance has none

  - **`status` (required)**

    `string`, possible values: `"running", "provisioning", "offline", "discontinued", "unknown", "ordered", "notfound", "new", "error", "deleting", "validating", "no_capacity", "installation_failed"` — The instance's lifecycle status

- **`id` (required)**

  `string`

- **`is_default` (required)**

  `boolean` — The subnet a deploy takes when it names this network but no subnet, in this datacenter

- **`location` (required)**

  `object` — Datacenter this subnet lives in

- **`name` (required)**

  `string`

- **`total_ip_count` (required)**

  `number` — Addresses this subnet can hand out in total

- **`used_ip_count` (required)**

  `number` — Addresses in this subnet currently held by an instance or a cluster node

**Example:**

```json
{
  "id": "sn_82gp8jck",
  "location": {
    "code": "FIN-01",
    "name": "Finland 1",
    "country_code": "FI"
  },
  "name": "workers",
  "cidr": "10.0.0.0/24",
  "is_default": true,
  "used_ip_count": 3,
  "total_ip_count": 254,
  "default_route_instance": {
    "id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
    "hostname": "hazy-star-swims-fin-01",
    "private_ip": "10.0.0.5",
    "public_ip": "203.0.113.5",
    "status": "running"
  },
  "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "created_at": ""
}
```

### List subnets in a private network

- **Method:** `GET`
- **Path:** `/v1/private-networks/{id}/subnets`
- **Tags:** Private Networks

#### Responses

##### Status: 200

###### Content-Type: application/json

**Array of:**

- **`cidr` (required)**

  `string`

- **`created_at` (required)**

  `string`, format: `date-time`

- **`created_by_user_id` (required)**

  `string` — Who created the subnet

- **`default_route_instance` (required)**

  `object` — Instance carrying this subnet’s internet traffic; null when it has no default route

  **All of:**

  - **`hostname` (required)**

    `string`

  - **`id` (required)**

    `string`

  - **`private_ip` (required)**

    `string` — Address on the private network

  - **`public_ip` (required)**

    `object` — Public address, null when the instance has none

  - **`status` (required)**

    `string`, possible values: `"running", "provisioning", "offline", "discontinued", "unknown", "ordered", "notfound", "new", "error", "deleting", "validating", "no_capacity", "installation_failed"` — The instance's lifecycle status

- **`id` (required)**

  `string`

- **`is_default` (required)**

  `boolean` — The subnet a deploy takes when it names this network but no subnet, in this datacenter

- **`location` (required)**

  `object` — Datacenter this subnet lives in

- **`name` (required)**

  `string`

- **`total_ip_count` (required)**

  `number` — Addresses this subnet can hand out in total

- **`used_ip_count` (required)**

  `number` — Addresses in this subnet currently held by an instance or a cluster node

**Example:**

```json
[
  {
    "id": "sn_82gp8jck",
    "location": {
      "code": "FIN-01",
      "name": "Finland 1",
      "country_code": "FI"
    },
    "name": "workers",
    "cidr": "10.0.0.0/24",
    "is_default": true,
    "used_ip_count": 3,
    "total_ip_count": 254,
    "default_route_instance": {
      "id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
      "hostname": "hazy-star-swims-fin-01",
      "private_ip": "10.0.0.5",
      "public_ip": "203.0.113.5",
      "status": "running"
    },
    "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
    "created_at": ""
  }
]
```

### Get a subnet

- **Method:** `GET`
- **Path:** `/v1/private-networks/{id}/subnets/{subnetId}`
- **Tags:** Private Networks

#### Responses

##### Status: 200

###### Content-Type: application/json

- **`cidr` (required)**

  `string`

- **`created_at` (required)**

  `string`, format: `date-time`

- **`created_by_user_id` (required)**

  `string` — Who created the subnet

- **`default_route_instance` (required)**

  `object` — Instance carrying this subnet’s internet traffic; null when it has no default route

  **All of:**

  - **`hostname` (required)**

    `string`

  - **`id` (required)**

    `string`

  - **`private_ip` (required)**

    `string` — Address on the private network

  - **`public_ip` (required)**

    `object` — Public address, null when the instance has none

  - **`status` (required)**

    `string`, possible values: `"running", "provisioning", "offline", "discontinued", "unknown", "ordered", "notfound", "new", "error", "deleting", "validating", "no_capacity", "installation_failed"` — The instance's lifecycle status

- **`id` (required)**

  `string`

- **`is_default` (required)**

  `boolean` — The subnet a deploy takes when it names this network but no subnet, in this datacenter

- **`location` (required)**

  `object` — Datacenter this subnet lives in

- **`name` (required)**

  `string`

- **`total_ip_count` (required)**

  `number` — Addresses this subnet can hand out in total

- **`used_ip_count` (required)**

  `number` — Addresses in this subnet currently held by an instance or a cluster node

**Example:**

```json
{
  "id": "sn_82gp8jck",
  "location": {
    "code": "FIN-01",
    "name": "Finland 1",
    "country_code": "FI"
  },
  "name": "workers",
  "cidr": "10.0.0.0/24",
  "is_default": true,
  "used_ip_count": 3,
  "total_ip_count": 254,
  "default_route_instance": {
    "id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
    "hostname": "hazy-star-swims-fin-01",
    "private_ip": "10.0.0.5",
    "public_ip": "203.0.113.5",
    "status": "running"
  },
  "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "created_at": ""
}
```

### Rename a subnet, or make it its datacenter's default. Its range cannot change.

- **Method:** `PATCH`
- **Path:** `/v1/private-networks/{id}/subnets/{subnetId}`
- **Tags:** Private Networks

#### Request Body

##### Content-Type: application/json

- **`is_default`**

  `boolean` — Default subnet for this datacenter

- **`name`**

  `string`

**Example:**

```json
{
  "name": "workers",
  "is_default": true
}
```

#### Responses

##### Status: 200

###### Content-Type: application/json

- **`cidr` (required)**

  `string`

- **`created_at` (required)**

  `string`, format: `date-time`

- **`created_by_user_id` (required)**

  `string` — Who created the subnet

- **`default_route_instance` (required)**

  `object` — Instance carrying this subnet’s internet traffic; null when it has no default route

  **All of:**

  - **`hostname` (required)**

    `string`

  - **`id` (required)**

    `string`

  - **`private_ip` (required)**

    `string` — Address on the private network

  - **`public_ip` (required)**

    `object` — Public address, null when the instance has none

  - **`status` (required)**

    `string`, possible values: `"running", "provisioning", "offline", "discontinued", "unknown", "ordered", "notfound", "new", "error", "deleting", "validating", "no_capacity", "installation_failed"` — The instance's lifecycle status

- **`id` (required)**

  `string`

- **`is_default` (required)**

  `boolean` — The subnet a deploy takes when it names this network but no subnet, in this datacenter

- **`location` (required)**

  `object` — Datacenter this subnet lives in

- **`name` (required)**

  `string`

- **`total_ip_count` (required)**

  `number` — Addresses this subnet can hand out in total

- **`used_ip_count` (required)**

  `number` — Addresses in this subnet currently held by an instance or a cluster node

**Example:**

```json
{
  "id": "sn_82gp8jck",
  "location": {
    "code": "FIN-01",
    "name": "Finland 1",
    "country_code": "FI"
  },
  "name": "workers",
  "cidr": "10.0.0.0/24",
  "is_default": true,
  "used_ip_count": 3,
  "total_ip_count": 254,
  "default_route_instance": {
    "id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
    "hostname": "hazy-star-swims-fin-01",
    "private_ip": "10.0.0.5",
    "public_ip": "203.0.113.5",
    "status": "running"
  },
  "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "created_at": ""
}
```

### Delete a subnet

- **Method:** `DELETE`
- **Path:** `/v1/private-networks/{id}/subnets/{subnetId}`
- **Tags:** Private Networks

#### Responses

##### Status: 204

### List the instances and cluster nodes holding an address in a subnet

- **Method:** `GET`
- **Path:** `/v1/private-networks/{id}/subnets/{subnetId}/workloads`
- **Tags:** Private Networks

#### Responses

##### Status: 200

###### Content-Type: application/json

**Array of:**

- **`cluster_id` (required)**

  `string` — The cluster a \`cluster\_node\` belongs to; null for an instance

- **`created_at` (required)**

  `string`, format: `date-time`

- **`created_by_user_id` (required)**

  `object`

- **`hostname` (required)**

  `string`

- **`id` (required)**

  `string` — The instance id; for a \`cluster\_node\`, the node id as \`worker\_nodes\[].id\` of the cluster reports it

- **`kind` (required)**

  `string`, possible values: `"instance", "cluster_node"`

- **`location` (required)**

  `object` — Datacenter it runs in — the subnet's

- **`model` (required)**

  `object` — For a \`cluster\_node\`, its cluster's

- **`private_ip` (required)**

  `string` — Address on the private network

- **`public_ip` (required)**

  `object` — Public address, null when it has none

- **`status` (required)**

  `string`, possible values: `"running", "provisioning", "offline", "discontinued", "unknown", "ordered", "notfound", "new", "error", "deleting", "validating", "no_capacity", "installation_failed"`

- **`subnet_id` (required)**

  `string` — Subnet it draws its address from

- **`template` (required)**

  `object` — For a \`cluster\_node\`, its cluster's

**Example:**

```json
[
  {
    "id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
    "kind": "instance",
    "cluster_id": "b0c1b7e4-6b0f-4f0e-9d53-0c4c1d2b7a11",
    "subnet_id": "sn_82gp8jck",
    "location": {
      "code": "FIN-01",
      "name": "Finland 1",
      "country_code": "FI"
    },
    "hostname": "hazy-star-swims-fin-01",
    "status": "running",
    "model": {
      "code": "L40S",
      "name": "NVIDIA L40S",
      "category": "GPU",
      "manufacturer": "NVIDIA",
      "cluster_model_code": null
    },
    "template": {
      "instance_type": "CPU.4V",
      "cpu_cores": 4,
      "cpu_model": "AMD Turin",
      "gpu_number": 0,
      "gpu_vram_gb": 0,
      "ram_gb": 22
    },
    "private_ip": "10.0.0.5",
    "public_ip": "203.0.113.5",
    "created_at": "",
    "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef"
  }
]
```

### Route a subnet's traffic through one of the network's instances

- **Method:** `POST`
- **Path:** `/v1/private-networks/{id}/subnets/{subnetId}/routes`
- **Tags:** Private Networks

A subnet has at most one route per destination. Sending an existing destination with another instance moves that route to it, keeping its `id` and `created_at`; sending the same instance again changes nothing.

The instance must be on this network, in the subnet’s location and have a public IP. It need not be running: the route stays while the instance is stopped. Traffic is dropped unless the instance forwards it (IP forwarding and NAT configured in the guest).

#### Request Body

##### Content-Type: application/json

- **`destination` (required)**

  `string` — Where this traffic is going. Only \`0.0.0.0/0\` (the internet) is supported for now.

- **`instance_id` (required)**

  `string` — Instance to route the traffic through. It must be in the subnet's datacenter and have a public IP.

**Example:**

```json
{
  "destination": "0.0.0.0/0",
  "instance_id": ""
}
```

#### Responses

##### Status: 201

###### Content-Type: application/json

- **`created_at` (required)**

  `string`, format: `date-time`

- **`created_by_user_id` (required)**

  `string`

- **`destination` (required)**

  `string` — Where this traffic is going

- **`id` (required)**

  `string`

- **`instance` (required)**

  `object` — The instance the traffic goes through

  **All of:**

  - **`hostname` (required)**

    `string`

  - **`id` (required)**

    `string`

  - **`private_ip` (required)**

    `string` — Address on the private network

  - **`public_ip` (required)**

    `object` — Public address, null when the instance has none

  - **`status` (required)**

    `string`, possible values: `"running", "provisioning", "offline", "discontinued", "unknown", "ordered", "notfound", "new", "error", "deleting", "validating", "no_capacity", "installation_failed"` — The instance's lifecycle status

- **`location` (required)**

  `object` — Datacenter this route applies in — the subnet's

- **`subnet_id` (required)**

  `string` — Subnet whose traffic this route applies to

**Example:**

```json
{
  "id": "rt_82gp8jck",
  "subnet_id": "sn_82gp8jck",
  "location": {
    "code": "FIN-01",
    "name": "Finland 1",
    "country_code": "FI"
  },
  "instance": {
    "id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
    "hostname": "hazy-star-swims-fin-01",
    "private_ip": "10.0.0.5",
    "public_ip": "203.0.113.5",
    "status": "running"
  },
  "destination": "0.0.0.0/0",
  "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "created_at": ""
}
```

### List a subnet's routes

- **Method:** `GET`
- **Path:** `/v1/private-networks/{id}/subnets/{subnetId}/routes`
- **Tags:** Private Networks

#### Responses

##### Status: 200

###### Content-Type: application/json

**Array of:**

- **`created_at` (required)**

  `string`, format: `date-time`

- **`created_by_user_id` (required)**

  `string`

- **`destination` (required)**

  `string` — Where this traffic is going

- **`id` (required)**

  `string`

- **`instance` (required)**

  `object` — The instance the traffic goes through

  **All of:**

  - **`hostname` (required)**

    `string`

  - **`id` (required)**

    `string`

  - **`private_ip` (required)**

    `string` — Address on the private network

  - **`public_ip` (required)**

    `object` — Public address, null when the instance has none

  - **`status` (required)**

    `string`, possible values: `"running", "provisioning", "offline", "discontinued", "unknown", "ordered", "notfound", "new", "error", "deleting", "validating", "no_capacity", "installation_failed"` — The instance's lifecycle status

- **`location` (required)**

  `object` — Datacenter this route applies in — the subnet's

- **`subnet_id` (required)**

  `string` — Subnet whose traffic this route applies to

**Example:**

```json
[
  {
    "id": "rt_82gp8jck",
    "subnet_id": "sn_82gp8jck",
    "location": {
      "code": "FIN-01",
      "name": "Finland 1",
      "country_code": "FI"
    },
    "instance": {
      "id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
      "hostname": "hazy-star-swims-fin-01",
      "private_ip": "10.0.0.5",
      "public_ip": "203.0.113.5",
      "status": "running"
    },
    "destination": "0.0.0.0/0",
    "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
    "created_at": ""
  }
]
```

### Delete a route

- **Method:** `DELETE`
- **Path:** `/v1/private-networks/{id}/subnets/{subnetId}/routes/{routeId}`
- **Tags:** Private Networks

#### Responses

##### Status: 204

### Get access token

- **Method:** `POST`
- **Path:** `/v1/oauth2/token`
- **Tags:** Authentication

Get access token for public API using client credentials or refresh token.You can manage your credentials at <https://console.verda.com>, under the **Keys** => **Cloud API credentials** section.

#### Request Body

##### Content-Type: application/json

**One of:**

- **`client_id` (required)**

  `string`

- **`client_secret` (required)**

  `string`

- **`grant_type` (required)**

  `string`, possible values: `"client_credentials", "refresh_token"`

* **`grant_type` (required)**

  `string`, possible values: `"client_credentials", "refresh_token"`

* **`refresh_token` (required)**

  `string`

**Example:**

```json
{
  "grant_type": "client_credentials",
  "client_id": "6a51jsgnISg6JOyE7wYZh",
  "client_secret": "TvSBFujsqloJb4Jbcezths1OPK9my3zodM3zot9Fn5"
}
```

#### Responses

##### Status: 200 Valid credentials

###### Content-Type: application/json

- **`access_token` (required)**

  `string` — Access token value

- **`expires_in` (required)**

  `number` — Token expiration time in seconds

- **`refresh_token` (required)**

  `string` — Refresh token value

- **`scope` (required)**

  `string` — Access scope

- **`token_type` (required)**

  `string` — Token type

**Example:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiI...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "OU4O2BwA690cKg2OfGS8pgIfGSTD2vJ...",
  "scope": "cloud-api-v1"
}
```

##### Status: 400 Invalid request

###### Content-Type: application/json

- **`code` (required)**

  `string`, possible values: `"invalid_request", "unauthorized_request", "insufficient_funds", "forbidden_action", "not_found", "conflict", "payload_too_large", "server_error", "bad_gateway", "service_unavailable", "gateway_timeout"`

- **`message` (required)**

  `string` — Error message

**Example:**

```json
{
  "code": "invalid_request",
  "message": ""
}
```

##### Status: 401 Unauthorized

###### Content-Type: application/json

- **`code` (required)**

  `string`, possible values: `"invalid_request", "unauthorized_request", "insufficient_funds", "forbidden_action", "not_found", "conflict", "payload_too_large", "server_error", "bad_gateway", "service_unavailable", "gateway_timeout"`

- **`message` (required)**

  `string` — Error message

**Example:**

```json
{
  "code": "invalid_request",
  "message": ""
}
```

### Get project balance

- **Method:** `GET`
- **Path:** `/v1/balance`
- **Tags:** Balance

#### Responses

##### Status: 200 Returns the project balance

###### Content-Type: application/json

- **`amount` (required)**

  `number` — Project balance

- **`currency` (required)**

  `string`, possible values: `"usd", "eur"`, default: `"usd"` — Currency type

**Example:**

```json
{
  "amount": 1000,
  "currency": "usd"
}
```

### Get images types for instances

- **Method:** `GET`
- **Path:** `/v1/images`
- **Tags:** Images

#### Responses

##### Status: 200 Returns available image types for instances

###### Content-Type: application/json

**Array of:**

- **`category` (required)**

  `string` — Image category

- **`details` (required)**

  `array` — Image details

  **Items:**

  `string`

- **`id` (required)**

  `string` — Image id

- **`image_type` (required)**

  `string` — Image type

- **`is_cluster` (required)**

  `boolean` — Is cluster

- **`is_default` (required)**

  `boolean` — Is default image

- **`name` (required)**

  `string` — Image name

**Example:**

```json
[
  {
    "id": "86942dfe-416e-4621-a73b-89ba65de4ced",
    "image_type": "ubuntu-24.04",
    "name": "Ubuntu 24.04",
    "is_default": false,
    "details": [
      "Ubuntu 24.04",
      "Minimal Image"
    ],
    "category": "ubuntu",
    "is_cluster": false
  }
]
```

##### Status: 404 Instance type not found

### Get images types for cluster

- **Method:** `GET`
- **Path:** `/v1/images/cluster`
- **Tags:** Images, Clusters

#### Responses

##### Status: 200 Returns available image types for cluster

###### Content-Type: application/json

**Array of:**

- **`category` (required)**

  `string` — Image category

- **`details` (required)**

  `array` — Image details

  **Items:**

  `string`

- **`id` (required)**

  `string` — Image id

- **`image_type` (required)**

  `string` — Image type

- **`is_cluster` (required)**

  `boolean` — Is cluster

- **`is_default` (required)**

  `boolean` — Is default image

- **`name` (required)**

  `string` — Image name

**Example:**

```json
[
  {
    "id": "86942dfe-416e-4621-a73b-89ba65de4ced",
    "image_type": "ubuntu-24.04",
    "name": "Ubuntu 24.04",
    "is_default": false,
    "details": [
      "Ubuntu 24.04",
      "Minimal Image"
    ],
    "category": "ubuntu",
    "is_cluster": false
  }
]
```

##### Status: 404 Instance type not found

### Get all volumes

- **Method:** `GET`
- **Path:** `/v1/volumes`
- **Tags:** Volumes

#### Responses

##### Status: 200 Returns a list of all volumes ### Rate limits This endpoint is rate limited to 120 requests per minute per project.

###### Content-Type: application/json

**Array of:**

- **`base_hourly_cost` (required)**

  `number` — Volume base hourly cost

- **`contract` (required)**

  `string` — Volume contract type

- **`create_directory_command` (required)**

  `object` — Create directory command

- **`created_at` (required)**

  `string` — Volume creation date

- **`currency` (required)**

  `string`, possible values: `"usd", "eur"` — Volume currency

- **`filesystem_to_fstab_command` (required)**

  `object` — Filesystem to fstab command

- **`id` (required)**

  `string` — Volume ID

- **`instance_id` (required)**

  `object` — Instance ID

- **`instances` (required)**

  `array` — Instance info the volume is attached to

  **Items:**

  `string`

- **`is_os_volume` (required)**

  `boolean` — Is OS volume

- **`location` (required)**

  `string` — Volume location

- **`long_term` (required)**

  `object` — Long term contract details

- **`monthly_price` (required)**

  `number` — Volume monthly price

- **`mount_command` (required)**

  `object` — Mount command

- **`name` (required)**

  `string` — Volume name

- **`pseudo_path` (required)**

  `object` — Volume pseudo path. Unique identifier for your filesystem

- **`size` (required)**

  `number` — Volume size in GB

- **`ssh_key_ids` (required)**

  `array` — Array of SSH key IDs that are linked to the volume if it is an OS volume

  **Items:**

  `string`

- **`status` (required)**

  `string`, possible values: `"ordered", "attached", "attaching", "detached", "deleted", "cloning", "detaching", "deleting", "restoring", "created", "exported", "canceled", "canceling"` — Volume status

- **`tags` (required)**

  `array`

  **Items:**

  - **`id` (required)**

    `string`

  - **`key` (required)**

    `string`

  - **`value` (required)**

    `string` — Empty string for a freeform tag

- **`target` (required)**

  `object` — Volume target

- **`type` (required)**

  `string`, possible values: `"HDD", "NVMe", "HDD_Shared", "NVMe_Shared", "NVMe_Local_Storage", "NVMe_Shared_Cluster", "NVMe_OS_Cluster"` — Volume type

- **`created_by_user_id`**

  `object`

**Example:**

```json
[
  {
    "id": "125a018e-309f-462e-99fd-fa98b771ff1a",
    "instance_id": "f0c9d7e8-6036-4fda-826c-5bf3281d3548",
    "instances": [
      {
        "id": "f0c9d7e8-6036-4fda-826c-5bf3281d3548",
        "auto_rental_extension": null,
        "ip": "123.123.123.123",
        "instance_type": "4A100.88V",
        "status": "running",
        "os_volume_id": "a14d4778-ccbc-4f5a-84e4-78739f27f9f1",
        "hostname": "hazy-star-swims-fin-01",
        "instance_template": {
          "instance_type": "4A100.88V",
          "cpu_cores": 128,
          "gpu_number": 4,
          "gpu_vram_gb": 80,
          "ram_gb": 512
        },
        "instance_model": {
          "code": "A100_80G",
          "manufacturer": "NVIDIA",
          "category": "GPU",
          "cluster_model_code": null
        }
      }
    ],
    "name": "OS-NVMe-84Ca37Jf",
    "created_at": "2024-07-08T19:19:54.247Z",
    "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
    "status": "attached",
    "size": 100,
    "is_os_volume": true,
    "target": "vda",
    "type": "NVMe",
    "location": "FIN-01",
    "ssh_key_ids": [
      "68a609ec-ce7d-45b2-9fc5-1b8b2f3f6db2"
    ],
    "pseudo_path": "volume-84Ca37Jf",
    "create_directory_command": "mkdir -p /mnt/volume",
    "mount_command": "mount -t nfs -o nconnect=16 nfs.fin-01.datacrunch.io:volume-88eb67d0 /mnt/volume",
    "filesystem_to_fstab_command": "grep -qxF 'nfs.fin-01.datacrunch.io:volume-88eb67d0 /mnt/volume nfs defaults 0 0' /etc/fstab || echo 'nfs.fin-01.datacrunch.io:volume-88eb67d0 /mnt/volume nfs defaults 0 0' | sudo tee -a /etc/fstab",
    "contract": "LONG_TERM",
    "base_hourly_cost": 0.0273972602739726,
    "monthly_price": 20,
    "currency": "eur",
    "long_term": {
      "end_date": "2025-01-08T19:34:16.663Z",
      "long_term_period": "3 months",
      "discount_percentage": 14,
      "auto_rental_extension": false,
      "next_period_price": 49.93356,
      "current_period_price": 49.93356
    },
    "tags": [
      {
        "id": "tag_0aB1cD2eF3gH4iJ5kL6mN7",
        "key": "environment",
        "value": "production"
      }
    ]
  }
]
```

### Create volume

- **Method:** `POST`
- **Path:** `/v1/volumes`
- **Tags:** Volumes

#### Request Body

##### Content-Type: application/json

- **`location_code` (required)**

  `string` — Location code

- **`name` (required)**

  `string` — Volume name

- **`size` (required)**

  `number` — Volume size in GB

- **`type` (required)**

  `string`, possible values: `"HDD", "NVMe", "HDD_Shared", "NVMe_Shared", "NVMe_Local_Storage", "NVMe_Shared_Cluster", "NVMe_OS_Cluster"` — Volume type

- **`instance_id`**

  `string` — Instance ID to attach the volume to

- **`instance_ids`**

  `array` — Array of instance IDs to attach the volume to

  **Items:**

  `string`

- **`tags`**

  `array` — Key-value tags for the new volume. Maximum 10. Omit \`value\` for a freeform tag. Keys are lowercased.

  **Items:**

  - **`key` (required)**

    `string`

  - **`value`**

    `string` — Omit for a freeform tag with no value

**Example:**

```json
{
  "type": "NVMe",
  "location_code": "FIN-01",
  "size": 50,
  "instance_id": "1313c89f-fa49-4ad1-be99-12bf6e41b4cc",
  "instance_ids": [
    "d3b2037d-caf6-4866-b238-15184a7deb4d",
    "cd39f079-68ac-46a0-8c27-e844d978f2bd"
  ],
  "name": "my-volume",
  "tags": [
    {
      "key": "environment",
      "value": "production"
    }
  ]
}
```

#### Responses

##### Status: 202 Volume ID

###### Content-Type: application/json

##### Status: 403 One or more of the specified instances is not shut down

### Perform action on a volume or multiple volumes

- **Method:** `PUT`
- **Path:** `/v1/volumes`
- **Tags:** Volumes

#### Request Body

##### Content-Type: application/json

- **`action` (required)**

  `string`, possible values: `"attach", "detach", "delete", "rename", "resize", "restore", "clone", "cancel", "create", "export", "transfer"` — Action to perform on the volume(s) The \`clone\` action returns its destination volume ID: \`{"id":"..."}\`. Send a \`cancel\` action with that same ID to interrupt a cross-datacenter clone.

- **`id` (required)**

  `object` — Volume ID(s) to perform the action on. Single volume id or an array of volume ids

- **`instance_id`**

  `string` — Instance ID to attach the volume to, if the action is attach

- **`instance_ids`**

  `array` — Array of instance IDs to attach the volume to, if the action is attach

  **Items:**

  `string`

- **`is_permanent`**

  `boolean` — If deleting volume(s), delete them permanently

- **`location_code`**

  `string` — Target location code if cloning the volume

- **`name`**

  `string` — New volume name

- **`size`**

  `number` — New volume size in GB. Can't be lower than current size

- **`type`**

  `string` — Target volume type

**Example:**

```json
{
  "action": "detach",
  "id": [
    "71965dc8-3619-4cab-b19b-f0c27c5865b9"
  ],
  "size": 100,
  "instance_id": "0c340a69-6d4a-4b2b-a319-9ddecf88bcda",
  "instance_ids": [
    "2c5ce072-98c4-495e-9b90-0acef92b73f9",
    "d4edc24e-945c-4762-942c-b9edc4115858"
  ],
  "name": "volume-name",
  "type": "NVMe",
  "is_permanent": true,
  "location_code": "FIN-01"
}
```

#### Responses

##### Status: 202

### Get all volumes that are in trash

- **Method:** `GET`
- **Path:** `/v1/volumes/trash`
- **Tags:** Volumes

#### Responses

##### Status: 200 Returns a list of all volumes in trash

###### Content-Type: application/json

**Array of:**

- **`base_hourly_cost` (required)**

  `number` — Volume base hourly cost

- **`contract` (required)**

  `string` — Volume contract type

- **`created_at` (required)**

  `string` — Volume creation date

- **`currency` (required)**

  `string`, possible values: `"usd", "eur"` — Volume currency

- **`deleted_at` (required)**

  `object` — Volume deletion date

- **`id` (required)**

  `string` — Volume ID

- **`instance_id` (required)**

  `object` — Instance ID

- **`instances` (required)**

  `array` — Instance info the volume is attached to

  **Items:**

  `string`

- **`is_os_volume` (required)**

  `boolean` — Is OS volume

- **`is_permanently_deleted` (required)**

  `boolean` — Is volume permanently deleted

- **`location` (required)**

  `string` — Volume location

- **`monthly_price` (required)**

  `number` — Volume monthly price

- **`name` (required)**

  `string` — Volume name

- **`size` (required)**

  `number` — Volume size in GB

- **`ssh_key_ids` (required)**

  `array` — Array of SSH key IDs that are linked to the volume if it is an OS volume

  **Items:**

  `string`

- **`status` (required)**

  `string`, possible values: `"ordered", "attached", "attaching", "detached", "deleted", "cloning", "detaching", "deleting", "restoring", "created", "exported", "canceled", "canceling"` — Volume status

- **`tags` (required)**

  `array`

  **Items:**

  - **`id` (required)**

    `string`

  - **`key` (required)**

    `string`

  - **`value` (required)**

    `string` — Empty string for a freeform tag

- **`target` (required)**

  `object` — Volume target

- **`type` (required)**

  `string`, possible values: `"HDD", "NVMe", "HDD_Shared", "NVMe_Shared", "NVMe_Local_Storage", "NVMe_Shared_Cluster", "NVMe_OS_Cluster"` — Volume type

**Example:**

```json
[
  {
    "id": "125a018e-309f-462e-99fd-fa98b771ff1a",
    "instance_id": "f0c9d7e8-6036-4fda-826c-5bf3281d3548",
    "instances": [
      {
        "id": "f0c9d7e8-6036-4fda-826c-5bf3281d3548",
        "auto_rental_extension": null,
        "ip": "123.123.123.123",
        "instance_type": "4A100.88V",
        "status": "running",
        "os_volume_id": "a14d4778-ccbc-4f5a-84e4-78739f27f9f1",
        "hostname": "hazy-star-swims-fin-01",
        "instance_template": {
          "instance_type": "4A100.88V",
          "cpu_cores": 128,
          "gpu_number": 4,
          "gpu_vram_gb": 80,
          "ram_gb": 512
        },
        "instance_model": {
          "code": "A100_80G",
          "manufacturer": "NVIDIA",
          "category": "GPU",
          "cluster_model_code": null
        }
      }
    ],
    "name": "OS-NVMe-84Ca37Jf",
    "created_at": "2024-07-08T19:19:54.247Z",
    "status": "attached",
    "size": 100,
    "is_os_volume": true,
    "target": "vda",
    "type": "NVMe",
    "location": "FIN-01",
    "ssh_key_ids": [
      "68a609ec-ce7d-45b2-9fc5-1b8b2f3f6db2"
    ],
    "contract": "LONG_TERM",
    "base_hourly_cost": 0.0273972602739726,
    "monthly_price": 20,
    "currency": "eur",
    "tags": [
      {
        "id": "tag_0aB1cD2eF3gH4iJ5kL6mN7",
        "key": "environment",
        "value": "production"
      }
    ],
    "deleted_at": "2025-01-10T11:35:47.633Z",
    "is_permanently_deleted": false
  }
]
```

### Get volume by id

- **Method:** `GET`
- **Path:** `/v1/volumes/{volume_id}`
- **Tags:** Volumes

#### Responses

##### Status: 200 Returns volume details

###### Content-Type: application/json

**One of:**

- **`base_hourly_cost` (required)**

  `number` — Volume base hourly cost

- **`contract` (required)**

  `string` — Volume contract type

- **`create_directory_command` (required)**

  `object` — Create directory command

- **`created_at` (required)**

  `string` — Volume creation date

- **`currency` (required)**

  `string`, possible values: `"usd", "eur"` — Volume currency

- **`filesystem_to_fstab_command` (required)**

  `object` — Filesystem to fstab command

- **`id` (required)**

  `string` — Volume ID

- **`instance_id` (required)**

  `object` — Instance ID

- **`instances` (required)**

  `array` — Instance info the volume is attached to

  **Items:**

  `string`

- **`is_os_volume` (required)**

  `boolean` — Is OS volume

- **`location` (required)**

  `string` — Volume location

- **`long_term` (required)**

  `object` — Long term contract details

- **`monthly_price` (required)**

  `number` — Volume monthly price

- **`mount_command` (required)**

  `object` — Mount command

- **`name` (required)**

  `string` — Volume name

- **`pseudo_path` (required)**

  `object` — Volume pseudo path. Unique identifier for your filesystem

- **`size` (required)**

  `number` — Volume size in GB

- **`ssh_key_ids` (required)**

  `array` — Array of SSH key IDs that are linked to the volume if it is an OS volume

  **Items:**

  `string`

- **`status` (required)**

  `string`, possible values: `"ordered", "attached", "attaching", "detached", "deleted", "cloning", "detaching", "deleting", "restoring", "created", "exported", "canceled", "canceling"` — Volume status

- **`tags` (required)**

  `array`

  **Items:**

  - **`id` (required)**

    `string`

  - **`key` (required)**

    `string`

  - **`value` (required)**

    `string` — Empty string for a freeform tag

- **`target` (required)**

  `object` — Volume target

- **`type` (required)**

  `string`, possible values: `"HDD", "NVMe", "HDD_Shared", "NVMe_Shared", "NVMe_Local_Storage", "NVMe_Shared_Cluster", "NVMe_OS_Cluster"` — Volume type

- **`created_by_user_id`**

  `object`

* **`base_hourly_cost` (required)**

  `number` — Volume base hourly cost

* **`contract` (required)**

  `string` — Volume contract type

* **`created_at` (required)**

  `string` — Volume creation date

* **`currency` (required)**

  `string`, possible values: `"usd", "eur"` — Volume currency

* **`deleted_at` (required)**

  `object` — Volume deletion date

* **`id` (required)**

  `string` — Volume ID

* **`instance_id` (required)**

  `object` — Instance ID

* **`instances` (required)**

  `array` — Instance info the volume is attached to

  **Items:**

  `string`

* **`is_os_volume` (required)**

  `boolean` — Is OS volume

* **`is_permanently_deleted` (required)**

  `boolean` — Is volume permanently deleted

* **`location` (required)**

  `string` — Volume location

* **`monthly_price` (required)**

  `number` — Volume monthly price

* **`name` (required)**

  `string` — Volume name

* **`size` (required)**

  `number` — Volume size in GB

* **`ssh_key_ids` (required)**

  `array` — Array of SSH key IDs that are linked to the volume if it is an OS volume

  **Items:**

  `string`

* **`status` (required)**

  `string`, possible values: `"ordered", "attached", "attaching", "detached", "deleted", "cloning", "detaching", "deleting", "restoring", "created", "exported", "canceled", "canceling"` — Volume status

* **`tags` (required)**

  `array`

  **Items:**

  - **`id` (required)**

    `string`

  - **`key` (required)**

    `string`

  - **`value` (required)**

    `string` — Empty string for a freeform tag

* **`target` (required)**

  `object` — Volume target

* **`type` (required)**

  `string`, possible values: `"HDD", "NVMe", "HDD_Shared", "NVMe_Shared", "NVMe_Local_Storage", "NVMe_Shared_Cluster", "NVMe_OS_Cluster"` — Volume type

**Example:**

```json
{
  "id": "125a018e-309f-462e-99fd-fa98b771ff1a",
  "instance_id": "f0c9d7e8-6036-4fda-826c-5bf3281d3548",
  "instances": [
    {
      "id": "f0c9d7e8-6036-4fda-826c-5bf3281d3548",
      "auto_rental_extension": null,
      "ip": "123.123.123.123",
      "instance_type": "4A100.88V",
      "status": "running",
      "os_volume_id": "a14d4778-ccbc-4f5a-84e4-78739f27f9f1",
      "hostname": "hazy-star-swims-fin-01",
      "instance_template": {
        "instance_type": "4A100.88V",
        "cpu_cores": 128,
        "gpu_number": 4,
        "gpu_vram_gb": 80,
        "ram_gb": 512
      },
      "instance_model": {
        "code": "A100_80G",
        "manufacturer": "NVIDIA",
        "category": "GPU",
        "cluster_model_code": null
      }
    }
  ],
  "name": "OS-NVMe-84Ca37Jf",
  "created_at": "2024-07-08T19:19:54.247Z",
  "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "status": "attached",
  "size": 100,
  "is_os_volume": true,
  "target": "vda",
  "type": "NVMe",
  "location": "FIN-01",
  "ssh_key_ids": [
    "68a609ec-ce7d-45b2-9fc5-1b8b2f3f6db2"
  ],
  "pseudo_path": "volume-84Ca37Jf",
  "create_directory_command": "mkdir -p /mnt/volume",
  "mount_command": "mount -t nfs -o nconnect=16 nfs.fin-01.datacrunch.io:volume-88eb67d0 /mnt/volume",
  "filesystem_to_fstab_command": "grep -qxF 'nfs.fin-01.datacrunch.io:volume-88eb67d0 /mnt/volume nfs defaults 0 0' /etc/fstab || echo 'nfs.fin-01.datacrunch.io:volume-88eb67d0 /mnt/volume nfs defaults 0 0' | sudo tee -a /etc/fstab",
  "contract": "LONG_TERM",
  "base_hourly_cost": 0.0273972602739726,
  "monthly_price": 20,
  "currency": "eur",
  "long_term": {
    "end_date": "2025-01-08T19:34:16.663Z",
    "long_term_period": "3 months",
    "discount_percentage": 14,
    "auto_rental_extension": false,
    "next_period_price": 49.93356,
    "current_period_price": 49.93356
  },
  "tags": [
    {
      "id": "tag_0aB1cD2eF3gH4iJ5kL6mN7",
      "key": "environment",
      "value": "production"
    }
  ]
}
```

### Delete volume by id

- **Method:** `DELETE`
- **Path:** `/v1/volumes/{volume_id}`
- **Tags:** Volumes

#### Request Body

##### Content-Type: application/json

- **`is_permanent`**

  `boolean`, default: `false` — If true, the volume will be removed permanently

**Example:**

```json
{
  "is_permanent": false
}
```

#### Responses

##### Status: 202

### Add a tag to a volume

- **Method:** `POST`
- **Path:** `/v1/volumes/{volume_id}/tags`
- **Tags:** Volumes

Add one key-value tag. Maximum 10 tags per volume. Omit `value` for a freeform tag. Keys are lowercased. A matching project tag is reused; adding one already linked to this volume returns 409.

#### Request Body

##### Content-Type: application/json

- **`key` (required)**

  `string`

- **`value`**

  `string` — Omit for a freeform tag with no value

**Example:**

```json
{
  "key": "environment",
  "value": "production"
}
```

#### Responses

##### Status: 201 Tag created

###### Content-Type: application/json

- **`id` (required)**

  `string`

- **`key` (required)**

  `string`

- **`value` (required)**

  `string` — Empty string for a freeform tag

**Example:**

```json
{
  "id": "tag_0aB1cD2eF3gH4iJ5kL6mN7",
  "key": "environment",
  "value": "production"
}
```

##### Status: 403 Forbidden

##### Status: 409 The matching tag is already linked to the volume

### Remove a tag from a volume

- **Method:** `DELETE`
- **Path:** `/v1/volumes/{volume_id}/tags/{tagId}`
- **Tags:** Volumes

#### Responses

##### Status: 204 Tag removed

##### Status: 403 Forbidden

##### Status: 404 Volume or tag not found

### Get volume types

- **Method:** `GET`
- **Path:** `/v1/volume-types`
- **Tags:** Volume Types

#### Responses

##### Status: 200 Returns the list of available volume types

###### Content-Type: application/json

**Array of:**

- **`burst_bandwidth` (required)**

  `number` — Burst bandwidth

- **`continuous_bandwidth` (required)**

  `number` — Continuous bandwidth

- **`internal_network_speed` (required)**

  `number` — Internal network speed

- **`iops` (required)**

  `string` — IOPS

- **`is_shared_fs` (required)**

  `boolean` — Is shared file system

- **`price` (required)**

  `object` — Price details

- **`throughput_gbps` (required)**

  `number` — Throughput in GB/s

- **`type` (required)**

  `string`, possible values: `"HDD", "NVMe", "HDD_Shared", "NVMe_Shared", "NVMe_Local_Storage", "NVMe_Shared_Cluster", "NVMe_OS_Cluster"` — Volume type

**Example:**

```json
[
  {
    "type": "NVMe",
    "price": {
      "price_per_month_per_gb": 0.2,
      "cps_per_gb": 7.6103500761035e-8,
      "currency": "usd"
    },
    "is_shared_fs": false,
    "burst_bandwidth": 2500,
    "continuous_bandwidth": 2000,
    "internal_network_speed": 50,
    "iops": "100k",
    "throughput_gbps": 4
  }
]
```

### Get instances

- **Method:** `GET`
- **Path:** `/v1/instances`
- **Tags:** Instances

Return all instances of the project, optionally filtered by status and/or tags.

Tag filters: `tag=key` matches instances carrying the key with any value, `tag=key=value` matches the value exactly (split at the first `=`). Repeat the parameter to require multiple tags at once.

### Rate limits

This endpoint is rate limited to 120 requests per minute per project.

#### Responses

##### Status: 200 Instance or a list of instances

###### Content-Type: application/json

**Array of:**

- **`contract` (required)**

  `string`, possible values: `"LONG_TERM", "PAY_AS_YOU_GO", "SPOT"`

- **`cpu` (required)**

  `object`

- **`created_at` (required)**

  `string`

- **`description` (required)**

  `string` — Instance description; an empty string when none was supplied.

- **`gpu` (required)**

  `object`

- **`gpu_memory` (required)**

  `object`

- **`hostname` (required)**

  `string`

- **`id` (required)**

  `string`

- **`image` (required)**

  `object`

- **`instance_type` (required)**

  `string`

- **`ip` (required)**

  `object` — Public address; \`null\` when the instance is not reachable from the internet

- **`is_spot` (required)**

  `boolean`

- **`jupyter_token` (required)**

  `object`

- **`location` (required)**

  `string`

- **`memory` (required)**

  `object`

- **`os_name` (required)**

  `object`

- **`os_volume_id` (required)**

  `object`

- **`price_per_hour` (required)**

  `number`

- **`pricing` (required)**

  `string`, possible values: `"DYNAMIC_PRICE", "FIXED_PRICE"`

- **`private_ip` (required)**

  `string` — Address on the private network; \`null\` when the instance is not on one

- **`private_network_id` (required)**

  `string` — Private network the instance is attached to; \`null\` when it is not on one

- **`ssh_key_ids` (required)**

  `array`

  **Items:**

  `string`

- **`startup_script_id` (required)**

  `object` — ID of the \`/v1/scripts\` startup script the instance was deployed with; null when deployed without one or with an inline \`startup\_script\`

- **`status` (required)**

  `string`, possible values: `"running", "provisioning", "offline", "discontinued", "unknown", "ordered", "notfound", "new", "error", "deleting", "validating", "no_capacity", "installation_failed"`

- **`storage` (required)**

  `object`

- **`subnet_id` (required)**

  `string` — Subnet the private address is from; \`null\` when the instance is not on a private network

- **`tags` (required)**

  `array`

  **Items:**

  - **`id` (required)**

    `string`

  - **`key` (required)**

    `string`

  - **`value` (required)**

    `string` — Empty string for a freeform tag

- **`volume_ids` (required)**

  `array`

  **Items:**

  `string`

- **`created_by_user_id`**

  `object`

**Example:**

```json
[
  {
    "id": "d0fefe3e-c78a-4351-82ad-5eb19a283541",
    "ip": "1.2.3.4",
    "private_ip": "10.0.0.5",
    "private_network_id": "pn_d90ky5tk",
    "subnet_id": "sn_82gp8jck",
    "status": "running",
    "created_at": "2023-07-15T14:10:26.654Z",
    "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
    "cpu": {
      "description": "176 CPU",
      "number_of_cores": 176,
      "model": "AMD Genoa"
    },
    "gpu": {
      "description": "8x A100",
      "number_of_gpus": 8
    },
    "gpu_memory": {
      "description": "80GB GPU RAM",
      "size_in_gigabytes": 80
    },
    "memory": {
      "description": "640GB RAM",
      "size_in_gigabytes": 640
    },
    "storage": {
      "description": "dynamic"
    },
    "hostname": "hazy-star-swims-fin-01",
    "description": "ubuntu-22-04-cuda-12-0-docker-fin-01",
    "tags": [
      {
        "id": "tag_0aB1cD2eF3gH4iJ5kL6mN7",
        "key": "environment",
        "value": "production"
      }
    ],
    "location": "FIN-01",
    "price_per_hour": 2.481,
    "is_spot": false,
    "instance_type": "8A100.176V",
    "image": "ubuntu-22-04-cuda-12-0-docker",
    "os_name": "Ubuntu 22.04",
    "startup_script_id": "95cec4c3-af69-42eb-a790-fcacebfdfcea",
    "ssh_key_ids": [
      "dd50b622-1c36-48c2-a485-f4d4937a3ea1"
    ],
    "os_volume_id": "95cec4c3-af69-42eb-a790-fcacebfdfcea",
    "jupyter_token": "b9e6d8517db3a722ccfb309ca599a35f",
    "contract": "PAY_AS_YOU_GO",
    "pricing": "FIXED_PRICE",
    "volume_ids": [
      "95cec4c3-af69-42eb-a790-fcacebfdfcea",
      "dd50b622-1c36-48c2-a485-f4d4937a3ea1"
    ]
  }
]
```

### Deploy instance

- **Method:** `POST`
- **Path:** `/v1/instances`
- **Tags:** Instances

Deploy a new instance.

Before deploying an instance, you need to add at least ssh key to be able to access your instance.

Instance types can be listed using the `GET /instance-types` endpoint.

Available images can be listed using the `GET /images` endpoint, using the `image_type` value from the result.

Existing detached OS volumes could be used as an image, put the volume ID as the `image` value.

It's also possible to define new volumes that will be created and attached to the new instance. New volumes location will be the same as the instance.

Existing detached volumes can be attached to the deployed instance by adding their IDs to the `existing_volumes` property.

To deploy into an instance group, set `instance_group_id` to the group's `id`. The group supplies the instance type and location, and its template supplies the image, OS volume size, SSH keys and startup script unless the request sets its own; see [Instance groups](/v1/docs#tag/instance-groups) and the group examples below.

#### Request Body

##### Content-Type: application/json

- **`hostname` (required)**

  `string`

- **`contract`**

  `string`, possible values: `"LONG_TERM", "PAY_AS_YOU_GO", "SPOT"`

- **`coupon`**

  `string`

- **`description`**

  `string` — Optional instance description.

- **`existing_volumes`**

  `array` — IDs of additional existing detached volumes to attach to this new instance when its created. (To configure instance \*\*OS\*\* volume, use \`"image"\` and \`"os\_volume"\` properties.)

  **Items:**

  `string`

- **`image`**

  `string` — Required unless \`instance\_group\_id\` is set, in which case the group's template supplies the default (a group instance may override it). OS image specification for the created instance. There are two options: 1. OS image type or UUID. For a list of advertised images, check \`GET /images\`. Hidden images can also be deployed directly. The image must be enabled or explicitly enabled for the project owner. To set the name and size, use \`"os\_volume"\` property. 2. Previously customized OS volume ID. (To create an OS volume, first make an instance with existing \`"image"\` type. To customize the volume content, ssh into that instance. Finally, delete the instance but keep the volume.)

- **`instance_group_id`**

  `string` — Create this instance in an instance group: the \`id\` of a group in this project, as returned by \`POST /v1/instance-groups\` or \`GET /v1/instance-groups\`. The group supplies \`instance\_type\` and \`location\_code\`, and its template supplies the defaults for \`image\`, the OS volume size, \`ssh\_key\_ids\` and \`startup\_script\_id\`. See \[Instance groups]\(/v1/docs#tag/instance-groups) for which fields an instance may override.

- **`instance_type`**

  `string` — Required unless \`instance\_group\_id\` is set, in which case the group supplies it; if sent anyway it must equal the group's (400 otherwise).

- **`is_spot`**

  `boolean` — Create a spot instance. Spot instances may be evicted by Verda at any time without warning.

- **`location_code`**

  `string` — Location code for the instance and any newly created volumes. Required unless \`instance\_group\_id\` is set, in which case the group supplies it; if sent anyway it must equal the group's (400 otherwise).

- **`network`**

  `string` — Private network to attach the instance to; redundant when \`subnet\` is given, and a mismatched pair is rejected. Omitting both takes the project's default network, created on first use.

- **`os_volume`**

  `object` — Newly created OS volume name and size (in GB). Use when \`"image"\` property is an OS image type. For a group instance, the size must be at least the group's OS volume size. Object properties: \* \`name\` - Name of the OS volume \* \`size\` - Size of the OS volume in GB \* \`on\_spot\_discontinue\` - Removal policy for the OS volume for spot instances. Optional, by default, nothing is deleted. Allowed values: \`keep\_detached\` (default behavior), \`move\_to\_trash\` (will be deleted after 96 hours and counts towards the storage volume quota), \`delete\_permanently\` (will be deleted immediately).

- **`pricing`**

  `string`, possible values: `"DYNAMIC_PRICE", "FIXED_PRICE"` — This field is deprecated as DYNAMIC\_PRICE is removed. Only FIXED\_PRICE is supported now.

- **`private_ip`**

  `string` — Private network address: \`"auto"\` to attach the instance to a private network with an allocated address, an IPv4 from the subnet, or \`"none"\` for an instance without one. Requires \`public\_ip\`. Omitting both means \`"none"\` today.

- **`public_ip`**

  `string` — Public IPv4: \`"auto"\` to get one, or \`"none"\` to keep the instance off the internet. Requires \`private\_ip\`; an instance without a private address always gets one (\`"auto"\`). On a private network this is a 1:1 NAT address.

- **`ssh_key_ids`**

  `object` — SSH keys to install on the instance. For a group instance, omit them to use the group template's keys; any keys sent replace the template's rather than adding to them.

- **`startup_script`**

  `string` — Inline startup script for this instance only. It must start with \`#!\` (e.g. \`#!/bin/bash\`) and runs once on first boot. It does not count towards the startup scripts limit and cannot be retrieved through \`/v1/scripts\`. Cannot be combined with \`startup\_script\_id\`. For a group instance, it replaces the group template's startup script.

- **`startup_script_id`**

  `string` — Startup script to run on first boot. For a group instance, omit it to use the group template's script; a script sent here replaces it.

- **`subnet`**

  `string` — Subnet to take the private address from. Defaults to the network's default subnet in the instance's location.

- **`tags`**

  `array` — Key-value tags for the new instance. Maximum 10. Omit \`value\` for a freeform tag. Keys are lowercased.

  **Items:**

  - **`key` (required)**

    `string`

  - **`value`**

    `string` — Omit for a freeform tag with no value

- **`volumes`**

  `array` — Additional (\*\*non-OS\*\*) volumes to create and attach to this new instance. (To configure \*\*OS\*\* volume, use \`"image"\` and \`"os\_volume"\` properties.)

  **Items:**

  - **`name` (required)**

    `string`

  - **`size` (required)**

    `number`

  - **`type` (required)**

    `string`, possible values: `"HDD", "NVMe", "HDD_Shared", "NVMe_Shared", "NVMe_Local_Storage", "NVMe_Shared_Cluster", "NVMe_OS_Cluster"`

  - **`on_spot_discontinue`**

    `string`, possible values: `"keep_detached", "move_to_trash", "delete_permanently"` — Optional, by default, nothing is deleted. Should we automatically delete, if instance is deleted because of spot? Allowed values: \* \`keep\_detached\` (default behavior, volume will be detached), \* \`move\_to\_trash\` (will be deleted after 96 hours and counts towards the storage volume quota), \* \`delete\_permanently\` (will be deleted immediately).

  - **`tags`**

    `array` — Key-value tags for the new volume. Maximum 10. Omit \`value\` for a freeform tag. Keys are lowercased.

    **Items:**

    - **`key` (required)**

      `string`

    - **`value`**

      `string` — Omit for a freeform tag with no value

**Example:**

```json
{
  "instance_group_id": "98eee375-e281-4688-8a20-0f652c75d2de",
  "instance_type": "1H100.80S.30V",
  "image": "ubuntu-22.04-cuda-12.4-docker",
  "ssh_key_ids": [
    "c3e92d4c-1083-418f-9a5b-a8f66f5a9252"
  ],
  "startup_script_id": "20c3cd50-ec53-4d26-8e0e-c98adf59af8e",
  "startup_script": "#!/bin/bash\napt-get update && apt-get install -y htop\n",
  "hostname": "my-instance-hostname",
  "description": "",
  "tags": [
    {
      "key": "environment",
      "value": "production"
    },
    {
      "key": "benchmark"
    }
  ],
  "location_code": "FIN-01",
  "os_volume": {
    "name": "custom-os-volume-name",
    "size": 100,
    "on_spot_discontinue": "keep_detached"
  },
  "is_spot": true,
  "coupon": "COUPON-CODE-2026",
  "volumes": [
    {
      "name": "additional-volume-name",
      "size": 1000,
      "type": "NVMe"
    }
  ],
  "existing_volumes": [
    "9ce80a7c-1a29-44e6-aad3-c74784c9be3f"
  ],
  "contract": "PAY_AS_YOU_GO",
  "private_ip": "auto",
  "public_ip": "auto",
  "network": "pn_d90ky5tk",
  "subnet": "sn_82gp8jck"
}
```

#### Responses

##### Status: 202 Instance ID

###### Content-Type: application/json

##### Status: 503 The requested instance type has no capacity in the selected location

###### Content-Type: application/json

### Perform action on an instance or multiple instances

- **Method:** `PUT`
- **Path:** `/v1/instances`
- **Tags:** Instances

Perform an action on a single or multiple instances.

Note: to `hibernate` an instance, you must first `shutdown` it. All instance volumes would be detached and the instance will be deleted.

**Important**: To remove an instance and stop charging your account, you must `delete` it. Using `shutdown` will keep charging your account.

When deleting an instance, you can specify which of its' attached volumes will be deleted by providing `volume_ids` array. Any attached volumes that are not specified in the array would be detached.

Note: If not providing a `volume_ids` array, only the OS volume will be deleted and the rest detached.

#### Request Body

##### Content-Type: application/json

- **`action` (required)**

  `string`, possible values: `"boot", "start", "shutdown", "delete", "discontinue", "hibernate", "configure_spot", "force_shutdown", "delete_stuck", "deploy", "transfer"`

- **`id` (required)**

  `object` — Instance ID or list of instance IDs

- **`delete_permanently`**

  `boolean`, default: `false` — Delete the volumes permanently. Applies to the \`delete\` and \`discontinue\` actions: to the listed \`volume\_ids\`, or to the OS volume when \`volume\_ids\` is omitted.

- **`volume_ids`**

  `array` — Volume IDs to delete. Specify empty array to indicate no volumes should be deleted (previously known as "hibernate")

  **Items:**

  `string`

**Example:**

```json
{
  "action": "boot",
  "id": [
    "f534a4aa-9a57-41b3-a748-39fb2f50f344"
  ],
  "volume_ids": [
    "8d152793-cd12-45ca-b873-3426609a5007"
  ],
  "delete_permanently": false
}
```

#### Responses

##### Status: 202 All actions completed successfully

###### Content-Type: application/json

**Array of:**

- **`action` (required)**

  `string`, possible values: `"boot", "start", "shutdown", "delete", "discontinue", "hibernate", "configure_spot", "force_shutdown", "delete_stuck", "deploy", "transfer"` — Action that was requested

- **`instanceId` (required)**

  `string`, format: `uuid` — Instance ID

- **`status` (required)**

  `string`, possible values: `"success", "error"` — Whether the action succeeded or failed

- **`error`**

  `string` — Error message if the action failed

- **`statusCode`**

  `number` — HTTP status code of the error

**Example:**

```json
[
  {
    "instanceId": "",
    "action": "boot",
    "status": "success",
    "error": "",
    "statusCode": 400
  }
]
```

##### Status: 204 Instance is already in the requested state (single action only)

##### Status: 207 Some actions failed - returns per-action results with individual statuses and errors

###### Content-Type: application/json

**Array of:**

- **`action` (required)**

  `string`, possible values: `"boot", "start", "shutdown", "delete", "discontinue", "hibernate", "configure_spot", "force_shutdown", "delete_stuck", "deploy", "transfer"` — Action that was requested

- **`instanceId` (required)**

  `string`, format: `uuid` — Instance ID

- **`status` (required)**

  `string`, possible values: `"success", "error"` — Whether the action succeeded or failed

- **`error`**

  `string` — Error message if the action failed

- **`statusCode`**

  `number` — HTTP status code of the error

**Example:**

```json
[
  {
    "instanceId": "",
    "action": "boot",
    "status": "success",
    "error": "",
    "statusCode": 400
  }
]
```

##### Status: 400 Invalid request or action not allowed (single action only)

##### Status: 404 Instance not found (single action only)

### Get instance types - deprecated ⚠️ Deprecated

- **Method:** `GET`
- **Path:** `/v1/instances/types`
- **Tags:** Instances

#### Responses

##### Status: 200

### Get instance by id

- **Method:** `GET`
- **Path:** `/v1/instances/{instance_id}`
- **Tags:** Instances

#### Responses

##### Status: 200 Instance details

###### Content-Type: application/json

- **`contract` (required)**

  `string`, possible values: `"LONG_TERM", "PAY_AS_YOU_GO", "SPOT"`

- **`cpu` (required)**

  `object`

- **`created_at` (required)**

  `string`

- **`description` (required)**

  `string` — Instance description; an empty string when none was supplied.

- **`gpu` (required)**

  `object`

- **`gpu_memory` (required)**

  `object`

- **`hostname` (required)**

  `string`

- **`id` (required)**

  `string`

- **`image` (required)**

  `object`

- **`instance_type` (required)**

  `string`

- **`ip` (required)**

  `object` — Public address; \`null\` when the instance is not reachable from the internet

- **`is_spot` (required)**

  `boolean`

- **`jupyter_token` (required)**

  `object`

- **`location` (required)**

  `string`

- **`memory` (required)**

  `object`

- **`os_name` (required)**

  `object`

- **`os_volume_id` (required)**

  `object`

- **`price_per_hour` (required)**

  `number`

- **`pricing` (required)**

  `string`, possible values: `"DYNAMIC_PRICE", "FIXED_PRICE"`

- **`private_ip` (required)**

  `string` — Address on the private network; \`null\` when the instance is not on one

- **`private_network_id` (required)**

  `string` — Private network the instance is attached to; \`null\` when it is not on one

- **`ssh_key_ids` (required)**

  `array`

  **Items:**

  `string`

- **`startup_script_id` (required)**

  `object` — ID of the \`/v1/scripts\` startup script the instance was deployed with; null when deployed without one or with an inline \`startup\_script\`

- **`status` (required)**

  `string`, possible values: `"running", "provisioning", "offline", "discontinued", "unknown", "ordered", "notfound", "new", "error", "deleting", "validating", "no_capacity", "installation_failed"`

- **`storage` (required)**

  `object`

- **`subnet_id` (required)**

  `string` — Subnet the private address is from; \`null\` when the instance is not on a private network

- **`tags` (required)**

  `array`

  **Items:**

  - **`id` (required)**

    `string`

  - **`key` (required)**

    `string`

  - **`value` (required)**

    `string` — Empty string for a freeform tag

- **`volume_ids` (required)**

  `array`

  **Items:**

  `string`

- **`created_by_user_id`**

  `object`

**Example:**

```json
{
  "id": "d0fefe3e-c78a-4351-82ad-5eb19a283541",
  "ip": "1.2.3.4",
  "private_ip": "10.0.0.5",
  "private_network_id": "pn_d90ky5tk",
  "subnet_id": "sn_82gp8jck",
  "status": "running",
  "created_at": "2023-07-15T14:10:26.654Z",
  "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "cpu": {
    "description": "176 CPU",
    "number_of_cores": 176,
    "model": "AMD Genoa"
  },
  "gpu": {
    "description": "8x A100",
    "number_of_gpus": 8
  },
  "gpu_memory": {
    "description": "80GB GPU RAM",
    "size_in_gigabytes": 80
  },
  "memory": {
    "description": "640GB RAM",
    "size_in_gigabytes": 640
  },
  "storage": {
    "description": "dynamic"
  },
  "hostname": "hazy-star-swims-fin-01",
  "description": "ubuntu-22-04-cuda-12-0-docker-fin-01",
  "tags": [
    {
      "id": "tag_0aB1cD2eF3gH4iJ5kL6mN7",
      "key": "environment",
      "value": "production"
    }
  ],
  "location": "FIN-01",
  "price_per_hour": 2.481,
  "is_spot": false,
  "instance_type": "8A100.176V",
  "image": "ubuntu-22-04-cuda-12-0-docker",
  "os_name": "Ubuntu 22.04",
  "startup_script_id": "95cec4c3-af69-42eb-a790-fcacebfdfcea",
  "ssh_key_ids": [
    "dd50b622-1c36-48c2-a485-f4d4937a3ea1"
  ],
  "os_volume_id": "95cec4c3-af69-42eb-a790-fcacebfdfcea",
  "jupyter_token": "b9e6d8517db3a722ccfb309ca599a35f",
  "contract": "PAY_AS_YOU_GO",
  "pricing": "FIXED_PRICE",
  "volume_ids": [
    "95cec4c3-af69-42eb-a790-fcacebfdfcea",
    "dd50b622-1c36-48c2-a485-f4d4937a3ea1"
  ]
}
```

### Check instance type availability - deprecated ⚠️ Deprecated

- **Method:** `GET`
- **Path:** `/v1/instances/availability/{instanceType}`
- **Tags:** Instances

#### Responses

##### Status: 200

### Perform action - deprecated ⚠️ Deprecated

- **Method:** `POST`
- **Path:** `/v1/instances/action`
- **Tags:** Instances

#### Request Body

##### Content-Type: application/json

- **`action` (required)**

  `string`, possible values: `"boot", "start", "shutdown", "delete", "discontinue", "hibernate", "configure_spot", "force_shutdown", "delete_stuck", "deploy", "transfer"`

- **`id` (required)**

  `object` — Instance ID or list of instance IDs

- **`delete_permanently`**

  `boolean`, default: `false` — Delete the volumes permanently. Applies to the \`delete\` and \`discontinue\` actions: to the listed \`volume\_ids\`, or to the OS volume when \`volume\_ids\` is omitted.

- **`volume_ids`**

  `array` — Volume IDs to delete. Specify empty array to indicate no volumes should be deleted (previously known as "hibernate")

  **Items:**

  `string`

**Example:**

```json
{
  "action": "boot",
  "id": [
    "f534a4aa-9a57-41b3-a748-39fb2f50f344"
  ],
  "volume_ids": [
    "8d152793-cd12-45ca-b873-3426609a5007"
  ],
  "delete_permanently": false
}
```

#### Responses

##### Status: 202

### Add a tag to an instance

- **Method:** `POST`
- **Path:** `/v1/instances/{instance_id}/tags`
- **Tags:** Instances

Add one key-value tag. Maximum 10 tags per instance. Omit `value` for a freeform tag. Keys are lowercased. A matching project tag is reused; adding one already linked to this instance returns 409.

#### Request Body

##### Content-Type: application/json

- **`key` (required)**

  `string`

- **`value`**

  `string` — Omit for a freeform tag with no value

**Example:**

```json
{
  "key": "environment",
  "value": "production"
}
```

#### Responses

##### Status: 201 Tag created

###### Content-Type: application/json

- **`id` (required)**

  `string`

- **`key` (required)**

  `string`

- **`value` (required)**

  `string` — Empty string for a freeform tag

**Example:**

```json
{
  "id": "tag_0aB1cD2eF3gH4iJ5kL6mN7",
  "key": "environment",
  "value": "production"
}
```

##### Status: 403 Forbidden

##### Status: 409 The matching tag is already linked to the instance

### Remove a tag from an instance

- **Method:** `DELETE`
- **Path:** `/v1/instances/{instance_id}/tags/{tagId}`
- **Tags:** Instances

#### Responses

##### Status: 204 Tag removed

##### Status: 403 Forbidden

##### Status: 404 Instance or tag not found

### Get instance types

- **Method:** `GET`
- **Path:** `/v1/instance-types`
- **Tags:** Instance Types

#### Responses

##### Status: 200

###### Content-Type: application/json

**Array of:**

- **`best_for` (required)**

  `array` — Use cases for instance type

  **Items:**

  `string`

- **`cpu` (required)**

  `object` — CPU details

- **`currency` (required)**

  `string`, possible values: `"usd", "eur"` — Currency type

- **`description` (required)**

  `string` — Instance type description

- **`display_name` (required)**

  `object` — Display name

- **`gpu` (required)**

  `object` — GPU details

- **`gpu_memory` (required)**

  `object` — GPU memory details

- **`id` (required)**

  `string` — Instance type ID

- **`instance_type` (required)**

  `string` — Instance type

- **`location_prices` (required)**

  `array` — Price in each generally available location: its own price where one is set, else the default price. A price does not mean the type is available there.

  **Items:**

  - **`location_code` (required)**

    `string` — Location code

  - **`price_per_hour` (required)**

    `string` — Price per hour at this location

  - **`spot_price` (required)**

    `string` — Spot price per hour at this location

- **`manufacturer` (required)**

  `string` — Manufacturer

- **`max_dynamic_price` (required)**

  `string` — Ceiling value for dynamic price

- **`memory` (required)**

  `object` — Memory details

- **`model` (required)**

  `string` — GPU model

- **`name` (required)**

  `string` — GPU model name

- **`p2p` (required)**

  `object` — P2P details

- **`price_per_hour` (required)**

  `string` — Default price per hour, used in locations without their own price. Deprecated: read location\_prices.

- **`spot_price` (required)**

  `string` — Default spot price per hour, used in locations without their own price. Deprecated: read location\_prices.

- **`storage` (required)**

  `object` — Storage details

- **`supported_os` (required)**

  `array` — Supported OS image types

  **Items:**

  `string`

- **`deploy_warning`**

  `object` — Deploy warning

- **`dynamic_price`**

  `object` — Current dynamic price

- **`serverless_price`**

  `object` — Current serverless price

- **`serverless_spot_price`**

  `object` — Current serverless spot price

**Example:**

```json
[
  {
    "best_for": [
      "Giant ML models",
      "Multi-GPU training",
      "FP64 calculations",
      "NVLINK"
    ],
    "cpu": {
      "description": "22 CPU",
      "number_of_cores": 22,
      "model": "AMD Genoa"
    },
    "deploy_warning": "Make sure your VM is running on latest Nvidia Driver 525.100+ or newer",
    "description": "Dedicated Hardware Instance",
    "gpu": {
      "description": "1x H100 SXM5 80GB",
      "number_of_gpus": 1
    },
    "gpu_memory": {
      "description": "80GB GPU RAM",
      "size_in_gigabytes": 80
    },
    "id": "c01dd00d-0000-4972-ae4e-d429115d055b",
    "instance_type": "1H100.80S.22V",
    "memory": {
      "description": "187GB RAM",
      "size_in_gigabytes": 187
    },
    "model": "H100",
    "name": "H100 SXM5 80GB",
    "p2p": "600 GB/s",
    "location_prices": [
      {
        "location_code": "FIN-02",
        "price_per_hour": "2.90",
        "spot_price": "0.29"
      }
    ],
    "serverless_price": "1.75",
    "serverless_spot_price": "0.87",
    "storage": {
      "description": "dynamic"
    },
    "currency": "usd",
    "manufacturer": "NVIDIA",
    "display_name": "NVIDIA H100 SXM5 80GB",
    "supported_os": [
      "ubuntu-22.04-cuda-12.3",
      "ubuntu-24.04"
    ]
  }
]
```

### Get daily dynamic price history (only the last price update per day) - Not supported anymore ⚠️ Deprecated

- **Method:** `GET`
- **Path:** `/v1/instance-types/price-history`
- **Tags:** Instance Types

#### Responses

##### Status: 200

### Get all instance type availabilities for all locations

- **Method:** `GET`
- **Path:** `/v1/instance-availability`
- **Tags:** Instance Availability

#### Responses

##### Status: 200 Returns the instance type availabilities for all locations

###### Content-Type: application/json

**Array of:**

- **`availabilities` (required)**

  `array` — Array of available instance types

  **Items:**

  `string`

- **`location_code` (required)**

  `string` — Location code

**Example:**

```json
[
  {
    "location_code": "FIN-01",
    "availabilities": [
      "1H100.80S.22V",
      "2H100.80S.60V",
      "4H100.80S.176V",
      "8H100.80S.352V"
    ]
  }
]
```

### Get instance type availability

- **Method:** `GET`
- **Path:** `/v1/instance-availability/{instance_type}`
- **Tags:** Instance Availability

#### Responses

##### Status: 200 Returns the instance type availability

###### Content-Type: application/json

`boolean`

**Example:**

```json
true
```

### Get SSH keys

- **Method:** `GET`
- **Path:** `/v1/ssh-keys`
- **Tags:** SSH Keys

#### Responses

##### Status: 200 Returns a list of the project's SSH keys

###### Content-Type: application/json

**Array of:**

- **`created_by_user_id` (required)**

  `string`, format: `uuid` — ID of the user who added this SSH key record to the project. \`null\` when the creator is unknown or no longer exists.

- **`fingerprint` (required)**

  `string` — MD5 fingerprint of the public key as colon-separated hex (matches \`ssh-keygen -E md5\`). \`null\` if the stored key cannot be parsed.

- **`id` (required)**

  `string` — SSH key id

- **`key` (required)**

  `string` — Public SSH key

- **`name` (required)**

  `string` — Name of the SSH key

**Example:**

```json
[
  {
    "id": "f7b3b3b3-1b3b-4b3b-8b3b-3b3b3b3b3b3b",
    "name": "my-key",
    "key": "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQD...",
    "fingerprint": "9b:11:74:af:5c:04:48:31:40:ef:b5:ef:e3:dc:33:81",
    "created_by_user_id": ""
  }
]
```

### Add new SSH key

- **Method:** `POST`
- **Path:** `/v1/ssh-keys`
- **Tags:** SSH Keys

#### Request Body

##### Content-Type: application/json

- **`key` (required)**

  `string` — Public SSH key

- **`name` (required)**

  `string` — Name of the SSH key

**Example:**

```json
{
  "name": "my-key",
  "key": "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQD..."
}
```

#### Responses

##### Status: 201 Returns the ID of the newly created SSH key

###### Content-Type: application/json

### Delete ssh keys

- **Method:** `DELETE`
- **Path:** `/v1/ssh-keys`
- **Tags:** SSH Keys

#### Request Body

##### Content-Type: application/json

- **`keys` (required)**

  `array`

  **Items:**

  `string`

**Example:**

```json
{
  "keys": [
    "4deb5408-526d-447c-a38d-4eea85a95c6f"
  ]
}
```

#### Responses

##### Status: 200

### Get single SSH key by ID

- **Method:** `GET`
- **Path:** `/v1/ssh-keys/{sshKeyId}`
- **Tags:** SSH Keys

#### Responses

##### Status: 200 Returns the SSH key

###### Content-Type: application/json

- **`created_by_user_id` (required)**

  `string`, format: `uuid` — ID of the user who added this SSH key record to the project. \`null\` when the creator is unknown or no longer exists.

- **`fingerprint` (required)**

  `string` — MD5 fingerprint of the public key as colon-separated hex (matches \`ssh-keygen -E md5\`). \`null\` if the stored key cannot be parsed.

- **`id` (required)**

  `string` — SSH key id

- **`key` (required)**

  `string` — Public SSH key

- **`name` (required)**

  `string` — Name of the SSH key

**Example:**

```json
{
  "id": "f7b3b3b3-1b3b-4b3b-8b3b-3b3b3b3b3b3b",
  "name": "my-key",
  "key": "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQD...",
  "fingerprint": "9b:11:74:af:5c:04:48:31:40:ef:b5:ef:e3:dc:33:81",
  "created_by_user_id": ""
}
```

### Delete single SSH key by ID

- **Method:** `DELETE`
- **Path:** `/v1/ssh-keys/{sshKeyId}`
- **Tags:** SSH Keys

#### Responses

##### Status: 200

### Get SSH keys ⚠️ Deprecated

- **Method:** `GET`
- **Path:** `/v1/sshkeys`
- **Tags:** SSH Keys

#### Responses

##### Status: 200 Returns a list of the project's SSH keys

###### Content-Type: application/json

**Array of:**

- **`created_by_user_id` (required)**

  `string`, format: `uuid` — ID of the user who added this SSH key record to the project. \`null\` when the creator is unknown or no longer exists.

- **`fingerprint` (required)**

  `string` — MD5 fingerprint of the public key as colon-separated hex (matches \`ssh-keygen -E md5\`). \`null\` if the stored key cannot be parsed.

- **`id` (required)**

  `string` — SSH key id

- **`key` (required)**

  `string` — Public SSH key

- **`name` (required)**

  `string` — Name of the SSH key

**Example:**

```json
[
  {
    "id": "f7b3b3b3-1b3b-4b3b-8b3b-3b3b3b3b3b3b",
    "name": "my-key",
    "key": "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQD...",
    "fingerprint": "9b:11:74:af:5c:04:48:31:40:ef:b5:ef:e3:dc:33:81",
    "created_by_user_id": ""
  }
]
```

### Add new SSH key ⚠️ Deprecated

- **Method:** `POST`
- **Path:** `/v1/sshkeys`
- **Tags:** SSH Keys

#### Request Body

##### Content-Type: application/json

- **`key` (required)**

  `string` — Public SSH key

- **`name` (required)**

  `string` — Name of the SSH key

**Example:**

```json
{
  "name": "my-key",
  "key": "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQD..."
}
```

#### Responses

##### Status: 201 Returns the ID of the newly created SSH key

###### Content-Type: application/json

### Delete ssh keys ⚠️ Deprecated

- **Method:** `DELETE`
- **Path:** `/v1/sshkeys`
- **Tags:** SSH Keys

#### Request Body

##### Content-Type: application/json

- **`keys` (required)**

  `array`

  **Items:**

  `string`

**Example:**

```json
{
  "keys": [
    "4deb5408-526d-447c-a38d-4eea85a95c6f"
  ]
}
```

#### Responses

##### Status: 200

### Get single SSH key by ID ⚠️ Deprecated

- **Method:** `GET`
- **Path:** `/v1/sshkeys/{sshKeyId}`
- **Tags:** SSH Keys

#### Responses

##### Status: 200 Returns the SSH key

###### Content-Type: application/json

- **`created_by_user_id` (required)**

  `string`, format: `uuid` — ID of the user who added this SSH key record to the project. \`null\` when the creator is unknown or no longer exists.

- **`fingerprint` (required)**

  `string` — MD5 fingerprint of the public key as colon-separated hex (matches \`ssh-keygen -E md5\`). \`null\` if the stored key cannot be parsed.

- **`id` (required)**

  `string` — SSH key id

- **`key` (required)**

  `string` — Public SSH key

- **`name` (required)**

  `string` — Name of the SSH key

**Example:**

```json
{
  "id": "f7b3b3b3-1b3b-4b3b-8b3b-3b3b3b3b3b3b",
  "name": "my-key",
  "key": "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQD...",
  "fingerprint": "9b:11:74:af:5c:04:48:31:40:ef:b5:ef:e3:dc:33:81",
  "created_by_user_id": ""
}
```

### Delete single SSH key by ID ⚠️ Deprecated

- **Method:** `DELETE`
- **Path:** `/v1/sshkeys/{sshKeyId}`
- **Tags:** SSH Keys

#### Responses

##### Status: 200

### Get startup scripts

- **Method:** `GET`
- **Path:** `/v1/scripts`
- **Tags:** Startup Scripts

#### Responses

##### Status: 200 Returns a list of the project's startup scripts

###### Content-Type: application/json

**Array of:**

- **`created_at` (required)**

  `string` — Script creation date

- **`id` (required)**

  `string` — Script ID

- **`name` (required)**

  `string` — Script name

- **`script` (required)**

  `string` — Script content

**Example:**

```json
[
  {
    "id": "ceeba4e1-5b5e-4ab5-b8f4-71e133486c64",
    "name": "My startup script",
    "script": "#!/bin/bash\n\necho hello world",
    "created_at": "2026-06-12T10:30:00.000Z"
  }
]
```

### Add new startup script

- **Method:** `POST`
- **Path:** `/v1/scripts`
- **Tags:** Startup Scripts

#### Request Body

##### Content-Type: application/json

- **`name` (required)**

  `string` — Script name

- **`script` (required)**

  `string` — Script content

**Example:**

```json
{
  "name": "My startup script",
  "script": "#!/bin/bash\n\necho hello world"
}
```

#### Responses

##### Status: 201 Returns the ID of the newly created script

###### Content-Type: application/json

### Delete startup scripts

- **Method:** `DELETE`
- **Path:** `/v1/scripts`
- **Tags:** Startup Scripts

#### Request Body

##### Content-Type: application/json

- **`scripts` (required)**

  `array`

  **Items:**

  `string`

**Example:**

```json
{
  "scripts": [
    "bf3f8301-ce45-4688-92c3-7b13d2cadd10"
  ]
}
```

#### Responses

##### Status: 200

### Get single startup script by ID

- **Method:** `GET`
- **Path:** `/v1/scripts/{scriptId}`
- **Tags:** Startup Scripts

#### Responses

##### Status: 200 Return startup script with specific ID

###### Content-Type: application/json

- **`created_at` (required)**

  `string` — Script creation date

- **`id` (required)**

  `string` — Script ID

- **`name` (required)**

  `string` — Script name

- **`script` (required)**

  `string` — Script content

**Example:**

```json
{
  "id": "ceeba4e1-5b5e-4ab5-b8f4-71e133486c64",
  "name": "My startup script",
  "script": "#!/bin/bash\n\necho hello world",
  "created_at": "2026-06-12T10:30:00.000Z"
}
```

### Delete single startup script by ID

- **Method:** `DELETE`
- **Path:** `/v1/scripts/{scriptId}`
- **Tags:** Startup Scripts

#### Responses

##### Status: 200

### Returns a list of available locations

- **Method:** `GET`
- **Path:** `/v1/locations`
- **Tags:** Locations

#### Responses

##### Status: 200 Returns a list of available locations

###### Content-Type: application/json

**Array of:**

- **`code` (required)**

  `string` — Datacenter location code

- **`country_code` (required)**

  `string` — Country code

- **`data_processing` (required)**

  `object` — Who stores and processes customer data in this location

- **`name` (required)**

  `string` — Location name

**Example:**

```json
[
  {
    "code": "FIN-01",
    "name": "Finland 1",
    "country_code": "FI",
    "data_processing": {
      "processor_name": "Verda Cloud US Inc.",
      "processor_role": "affiliate_sub_processor",
      "contracting_entity_name": "Verda Cloud Oy"
    }
  }
]
```

### Get long term periods ⚠️ Deprecated

- **Method:** `GET`
- **Path:** `/v1/long-term/periods`
- **Tags:** Long Term

#### Responses

##### Status: 200 Returns the long term periods

###### Content-Type: application/json

**Array of:**

- **`code` (required)**

  `string` — Long term period code

- **`discount_percentage` (required)**

  `number` — Discount percentage

- **`is_enabled` (required)**

  `boolean` — Is long term period enabled

- **`name` (required)**

  `string` — Long term period name

- **`unit_name` (required)**

  `string`, possible values: `"hour", "day", "week", "month", "year"` — Time unit name

- **`unit_value` (required)**

  `number` — Time unit value

**Example:**

```json
[
  {
    "code": "3_MONTHS",
    "name": "3 months",
    "is_enabled": true,
    "unit_name": "month",
    "unit_value": 3,
    "discount_percentage": 14
  }
]
```

### Get long term periods for instances

- **Method:** `GET`
- **Path:** `/v1/long-term/periods/instances`
- **Tags:** Long Term

#### Responses

##### Status: 200 Returns the long term periods for instances

###### Content-Type: application/json

**Array of:**

- **`code` (required)**

  `string` — Long term period code

- **`discount_percentage` (required)**

  `number` — Discount percentage

- **`is_enabled` (required)**

  `boolean` — Is long term period enabled

- **`name` (required)**

  `string` — Long term period name

- **`unit_name` (required)**

  `string`, possible values: `"hour", "day", "week", "month", "year"` — Time unit name

- **`unit_value` (required)**

  `number` — Time unit value

**Example:**

```json
[
  {
    "code": "3_MONTHS",
    "name": "3 months",
    "is_enabled": true,
    "unit_name": "month",
    "unit_value": 3,
    "discount_percentage": 14
  }
]
```

### Get long term periods for clusters

- **Method:** `GET`
- **Path:** `/v1/long-term/periods/clusters`
- **Tags:** Long Term

#### Responses

##### Status: 200 Returns the long term periods for clusters

###### Content-Type: application/json

**Array of:**

- **`code` (required)**

  `string` — Long term period code

- **`discount_percentage` (required)**

  `number` — Discount percentage

- **`is_enabled` (required)**

  `boolean` — Is long term period enabled

- **`name` (required)**

  `string` — Long term period name

- **`unit_name` (required)**

  `string`, possible values: `"hour", "day", "week", "month", "year"` — Time unit name

- **`unit_value` (required)**

  `number` — Time unit value

**Example:**

```json
[
  {
    "code": "3_MONTHS",
    "name": "3 months",
    "is_enabled": true,
    "unit_name": "month",
    "unit_value": 3,
    "discount_percentage": 14
  }
]
```

### Get container types

- **Method:** `GET`
- **Path:** `/v1/container-types`
- **Tags:** Container Types

#### Responses

##### Status: 200

###### Content-Type: application/json

**Array of:**

- **`cpu` (required)**

  `object` — CPU details

- **`currency` (required)**

  `string`, possible values: `"usd", "eur"` — Currency type

- **`gpu` (required)**

  `object` — GPU details

- **`gpu_memory` (required)**

  `object` — GPU memory details

- **`id` (required)**

  `string` — Instance type ID

- **`instance_type` (required)**

  `string` — Instance type

- **`manufacturer` (required)**

  `string` — Manufacturer

- **`memory` (required)**

  `object` — Memory details

- **`model` (required)**

  `string` — GPU model

- **`name` (required)**

  `string` — GPU model name

- **`serverless_price` (required)**

  `string` — Current serverless price

- **`serverless_spot_price` (required)**

  `string` — Current serverless spot price

**Example:**

```json
[
  {
    "id": "60006000-6000-47af-8ff0-600060006004",
    "model": "RTX PRO 6000",
    "name": "RTX PRO 6000 96GB",
    "instance_type": "8RTXPRO6000.224V",
    "cpu": {
      "description": "224 CPU",
      "number_of_cores": 224,
      "model": "AMD Turin"
    },
    "gpu": {
      "description": "8x RTX PRO 6000 96GB",
      "number_of_gpus": 8
    },
    "gpu_memory": {
      "description": "768GB GPU RAM",
      "size_in_gigabytes": 768
    },
    "memory": {
      "description": "680GB RAM",
      "size_in_gigabytes": 680
    },
    "serverless_price": "1.529",
    "serverless_spot_price": "0.7645",
    "currency": "usd",
    "manufacturer": "NVIDIA"
  }
]
```

### Get managed inference endpoint prices

- **Method:** `GET`
- **Path:** `/v1/managed-endpoints/pricing`
- **Tags:** Managed Endpoints

#### Responses

##### Status: 200

###### Content-Type: application/json

**Array of:**

- **`currency` (required)**

  `string`, possible values: `"usd", "eur"` — Currency type

- **`external_id` (required)**

  `string` — External managed endpoint / inference model identifier

- **`resource` (required)**

  `string` — Managed endpoint / inference model identifier

- **`unit_name` (required)**

  `string`, possible values: `"generation", "image", "video", "input_token", "output_token", "token", "audio_second", "video_second", "inference_second", "vcpu_second", "gb_second", "hour", "second", "minute", "undefined", "gpu_hour", "gb_hour", "gb_month", "request"` — Unit the price is charged per

- **`unit_price` (required)**

  `number` — Unit price in the requested currency

**Example:**

```json
[
  {
    "resource": "NVIDIA-H100-80GB-HBM3",
    "external_id": "meta-llama-3-1-8b-instruct",
    "unit_price": 0.99,
    "unit_name": "hour",
    "currency": "usd"
  }
]
```

### Get container registry price

- **Method:** `GET`
- **Path:** `/v1/container-registry/pricing`
- **Tags:** Container Registry

#### Responses

##### Status: 200 Returns the container registry price per GB per month

###### Content-Type: application/json

- **`currency` (required)**

  `string`, possible values: `"usd", "eur"` — Currency

- **`price_per_month_per_gb` (required)**

  `number` — Price per GB per month

**Example:**

```json
{
  "price_per_month_per_gb": 0.2,
  "currency": "usd"
}
```

### List instance groups

- **Method:** `GET`
- **Path:** `/v1/instance-groups`
- **Tags:** Instance groups

Returns this project’s live instance groups, oldest first.

#### Responses

##### Status: 200

###### Content-Type: application/json

**Array of:**

- **`capacity` (required)**

  `object`

  - **`enforce_max_size` (required)**

    `boolean`

  - **`max_size` (required)**

    `object` — Maximum group size; \`null\` when the group has no size cap. With \`enforce\_max\_size\`, creating a group instance at this size answers 409.

  - **`min_size` (required)**

    `number`

  - **`reserved` (required)**

    `number`

  - **`reserved_free` (required)**

    `number`

- **`created_at` (required)**

  `string`, format: `date-time`

- **`deleted_at` (required)**

  `object` — Non-null only on a tombstoned group. Public and internal reads return live groups only.

- **`description` (required)**

  `object` — Free-text description; \`null\` when the group has none.

- **`id` (required)**

  `string`

- **`instance_type` (required)**

  `string`

- **`instances` (required)**

  `array`

  **Items:**

  - **`hostname` (required)**

    `string`

  - **`id` (required)**

    `string`

  - **`on_reserved` (required)**

    `boolean`

  - **`status` (required)**

    `string`

- **`interconnect` (required)**

  `object`

  - **`domain` (required)**

    `object` — InfiniBand island the group instances are placed on; \`null\` when the group has no island (\`type\` \`NONE\`).

  - **`type` (required)**

    `string`, possible values: `"NONE", "INFINIBAND"` — \`INFINIBAND\` for a group on one InfiniBand island; \`NONE\` for a group not on an InfiniBand fabric.

- **`location_code` (required)**

  `string`

- **`management` (required)**

  `string`, possible values: `"EXTERNAL"`

- **`name` (required)**

  `string`

- **`project_id` (required)**

  `string`

- **`reservations` (required)**

  `array`

  **Items:**

  - **`instance_id` (required)**

    `object` — The group instance on this reserved host; \`null\` when none runs on it (\`state\` tells whether the host is empty or used otherwise).

  - **`state` (required)**

    `string`, possible values: `"empty", "occupied", "occupied_spot", "spot_backfill", "occupied_foreign"`

- **`size` (required)**

  `number` — Number of live instances in the group.

- **`template` (required)**

  `object` — The instance template stored by the group.

- **`updated_at` (required)**

  `string`, format: `date-time`

**Example:**

```json
[
  {
    "id": "",
    "instances": [
      {
        "id": "",
        "hostname": "",
        "status": "",
        "on_reserved": true
      }
    ],
    "size": 1,
    "project_id": "",
    "name": "",
    "description": {},
    "location_code": "",
    "instance_type": "",
    "interconnect": {
      "type": "NONE",
      "domain": {}
    },
    "management": "EXTERNAL",
    "template": {},
    "capacity": {
      "reserved": 1,
      "reserved_free": 1,
      "min_size": 1,
      "max_size": {},
      "enforce_max_size": true
    },
    "reservations": [
      {
        "state": "empty",
        "instance_id": {}
      }
    ],
    "created_at": "",
    "updated_at": "",
    "deleted_at": {}
  }
]
```

### Create an instance group

- **Method:** `POST`
- **Path:** `/v1/instance-groups`
- **Tags:** Instance groups

Creates a project-scoped group with a name, description, location, instance type and template. `capacity.min_size`, `capacity.max_size` and `capacity.enforce_max_size` record the size range the group manager keeps; `min_size` cannot exceed `max_size` (400). Reserving hosts with `capacity.reserved` is not yet available: a value above 0 answers 400. `interconnect.type` accepts only `NONE`, the default, while InfiniBand groups are not available: `INFINIBAND` answers 400.

#### Request Body

##### Content-Type: application/json

- **`instance_type` (required)**

  `string` — A known instance type code. Fixed for the life of the group.

- **`location_code` (required)**

  `string`

- **`name` (required)**

  `string`

- **`template` (required)**

  `object`

  - **`image` (required)**

    `string` — Default image for instances created in this group: an image type or a detached OS volume ID. An instance may set its own \`image\`.

  - **`os_volume`**

    `object`

    - **`size` (required)**

      `number` — Default and minimum OS volume size in GB for instances created in this group.

  - **`ssh_key_ids`**

    `array` — Default SSH keys for instances created in this group. An instance that sends its own \`ssh\_key\_ids\` gets only those keys; they are not added to these.

    **Items:**

    `string`

  - **`startup_script_id`**

    `string` — Default startup script for instances created in this group. An instance that sends its own \`startup\_script\_id\` or inline \`startup\_script\` runs that instead.

- **`capacity`**

  `object`

  - **`enforce_max_size`**

    `boolean`, default: `false` — When true, group instance creation at max\_size is refused.

  - **`max_size`**

    `object` — Advisory maximum size unless enforcement is enabled; \`null\` on update removes the cap. For InfiniBand groups, the selected island must have this many compatible hosts.

  - **`min_size`**

    `number`, default: `0` — Advisory minimum size for the external group manager.

  - **`reserved`**

    `number`, default: `0` — Whole hosts reserved for this group. Not yet available: a value above 0 answers 400.

- **`description`**

  `string`

- **`interconnect`**

  `object` — Capabilities required by every group instance, fixed for the life of the group. \`INFINIBAND\` is not yet available; \`NONE\` is the default.

- **`management`**

  `string`, possible values: `"EXTERNAL"`, default: `"EXTERNAL"`

**Example:**

```json
{
  "name": "hive-b300-pool-1",
  "description": "",
  "location_code": "FIN-02",
  "instance_type": "8B300.640S.176V",
  "management": "EXTERNAL",
  "template": {
    "image": "ubuntu-24.04-cuda-12.8-docker",
    "os_volume": {
      "size": 200
    },
    "ssh_key_ids": [
      ""
    ],
    "startup_script_id": ""
  },
  "capacity": {
    "reserved": 0,
    "min_size": 0,
    "max_size": {},
    "enforce_max_size": false
  },
  "interconnect": {
    "type": "NONE"
  }
}
```

#### Responses

##### Status: 201

###### Content-Type: application/json

- **`capacity` (required)**

  `object`

  - **`enforce_max_size` (required)**

    `boolean`

  - **`max_size` (required)**

    `object` — Maximum group size; \`null\` when the group has no size cap. With \`enforce\_max\_size\`, creating a group instance at this size answers 409.

  - **`min_size` (required)**

    `number`

  - **`reserved` (required)**

    `number`

  - **`reserved_free` (required)**

    `number`

- **`created_at` (required)**

  `string`, format: `date-time`

- **`deleted_at` (required)**

  `object` — Non-null only on a tombstoned group. Public and internal reads return live groups only.

- **`description` (required)**

  `object` — Free-text description; \`null\` when the group has none.

- **`id` (required)**

  `string`

- **`instance_type` (required)**

  `string`

- **`instances` (required)**

  `array`

  **Items:**

  - **`hostname` (required)**

    `string`

  - **`id` (required)**

    `string`

  - **`on_reserved` (required)**

    `boolean`

  - **`status` (required)**

    `string`

- **`interconnect` (required)**

  `object`

  - **`domain` (required)**

    `object` — InfiniBand island the group instances are placed on; \`null\` when the group has no island (\`type\` \`NONE\`).

  - **`type` (required)**

    `string`, possible values: `"NONE", "INFINIBAND"` — \`INFINIBAND\` for a group on one InfiniBand island; \`NONE\` for a group not on an InfiniBand fabric.

- **`location_code` (required)**

  `string`

- **`management` (required)**

  `string`, possible values: `"EXTERNAL"`

- **`name` (required)**

  `string`

- **`project_id` (required)**

  `string`

- **`reservations` (required)**

  `array`

  **Items:**

  - **`instance_id` (required)**

    `object` — The group instance on this reserved host; \`null\` when none runs on it (\`state\` tells whether the host is empty or used otherwise).

  - **`state` (required)**

    `string`, possible values: `"empty", "occupied", "occupied_spot", "spot_backfill", "occupied_foreign"`

- **`size` (required)**

  `number` — Number of live instances in the group.

- **`template` (required)**

  `object` — The instance template stored by the group.

- **`updated_at` (required)**

  `string`, format: `date-time`

**Example:**

```json
{
  "id": "",
  "instances": [
    {
      "id": "",
      "hostname": "",
      "status": "",
      "on_reserved": true
    }
  ],
  "size": 1,
  "project_id": "",
  "name": "",
  "description": {},
  "location_code": "",
  "instance_type": "",
  "interconnect": {
    "type": "NONE",
    "domain": {}
  },
  "management": "EXTERNAL",
  "template": {},
  "capacity": {
    "reserved": 1,
    "reserved_free": 1,
    "min_size": 1,
    "max_size": {},
    "enforce_max_size": true
  },
  "reservations": [
    {
      "state": "empty",
      "instance_id": {}
    }
  ],
  "created_at": "",
  "updated_at": "",
  "deleted_at": {}
}
```

### Get an instance group

- **Method:** `GET`
- **Path:** `/v1/instance-groups/{instance_group_id}`
- **Tags:** Instance groups

#### Responses

##### Status: 200

###### Content-Type: application/json

- **`capacity` (required)**

  `object`

  - **`enforce_max_size` (required)**

    `boolean`

  - **`max_size` (required)**

    `object` — Maximum group size; \`null\` when the group has no size cap. With \`enforce\_max\_size\`, creating a group instance at this size answers 409.

  - **`min_size` (required)**

    `number`

  - **`reserved` (required)**

    `number`

  - **`reserved_free` (required)**

    `number`

- **`created_at` (required)**

  `string`, format: `date-time`

- **`deleted_at` (required)**

  `object` — Non-null only on a tombstoned group. Public and internal reads return live groups only.

- **`description` (required)**

  `object` — Free-text description; \`null\` when the group has none.

- **`id` (required)**

  `string`

- **`instance_type` (required)**

  `string`

- **`instances` (required)**

  `array`

  **Items:**

  - **`hostname` (required)**

    `string`

  - **`id` (required)**

    `string`

  - **`on_reserved` (required)**

    `boolean`

  - **`status` (required)**

    `string`

- **`interconnect` (required)**

  `object`

  - **`domain` (required)**

    `object` — InfiniBand island the group instances are placed on; \`null\` when the group has no island (\`type\` \`NONE\`).

  - **`type` (required)**

    `string`, possible values: `"NONE", "INFINIBAND"` — \`INFINIBAND\` for a group on one InfiniBand island; \`NONE\` for a group not on an InfiniBand fabric.

- **`location_code` (required)**

  `string`

- **`management` (required)**

  `string`, possible values: `"EXTERNAL"`

- **`name` (required)**

  `string`

- **`project_id` (required)**

  `string`

- **`reservations` (required)**

  `array`

  **Items:**

  - **`instance_id` (required)**

    `object` — The group instance on this reserved host; \`null\` when none runs on it (\`state\` tells whether the host is empty or used otherwise).

  - **`state` (required)**

    `string`, possible values: `"empty", "occupied", "occupied_spot", "spot_backfill", "occupied_foreign"`

- **`size` (required)**

  `number` — Number of live instances in the group.

- **`template` (required)**

  `object` — The instance template stored by the group.

- **`updated_at` (required)**

  `string`, format: `date-time`

**Example:**

```json
{
  "id": "",
  "instances": [
    {
      "id": "",
      "hostname": "",
      "status": "",
      "on_reserved": true
    }
  ],
  "size": 1,
  "project_id": "",
  "name": "",
  "description": {},
  "location_code": "",
  "instance_type": "",
  "interconnect": {
    "type": "NONE",
    "domain": {}
  },
  "management": "EXTERNAL",
  "template": {},
  "capacity": {
    "reserved": 1,
    "reserved_free": 1,
    "min_size": 1,
    "max_size": {},
    "enforce_max_size": true
  },
  "reservations": [
    {
      "state": "empty",
      "instance_id": {}
    }
  ],
  "created_at": "",
  "updated_at": "",
  "deleted_at": {}
}
```

### Update an instance group

- **Method:** `PATCH`
- **Path:** `/v1/instance-groups/{instance_group_id}`
- **Tags:** Instance groups

Name, description, template SSH keys or startup script, and `capacity` can change; `capacity.max_size: null` removes the cap. Lowering `max_size` below the current size, or enabling `enforce_max_size` above it, keeps existing instances; only new group instances are refused. `capacity.reserved` above 0 is not yet available (400). Location, instance type, management, image and OS volume are immutable.

#### Request Body

##### Content-Type: application/json

- **`capacity`**

  `object`

  - **`enforce_max_size`**

    `boolean`, default: `false` — When true, group instance creation at max\_size is refused.

  - **`max_size`**

    `object` — Advisory maximum size unless enforcement is enabled; \`null\` on update removes the cap. For InfiniBand groups, the selected island must have this many compatible hosts.

  - **`min_size`**

    `number`, default: `0` — Advisory minimum size for the external group manager.

  - **`reserved`**

    `number`, default: `0` — Whole hosts reserved for this group. Not yet available: a value above 0 answers 400.

- **`description`**

  `object` — Free-text description; \`null\` clears it.

- **`name`**

  `string`

- **`template`**

  `object` — Mutable template defaults.

**Example:**

```json
{
  "name": "",
  "description": {},
  "template": {
    "ssh_key_ids": [
      ""
    ],
    "startup_script_id": {},
    "image": "ubuntu-24.04-cuda-12.8-docker",
    "os_volume": {
      "size": 200
    }
  },
  "capacity": {
    "reserved": 0,
    "min_size": 0,
    "max_size": {},
    "enforce_max_size": false
  }
}
```

#### Responses

##### Status: 200

###### Content-Type: application/json

- **`capacity` (required)**

  `object`

  - **`enforce_max_size` (required)**

    `boolean`

  - **`max_size` (required)**

    `object` — Maximum group size; \`null\` when the group has no size cap. With \`enforce\_max\_size\`, creating a group instance at this size answers 409.

  - **`min_size` (required)**

    `number`

  - **`reserved` (required)**

    `number`

  - **`reserved_free` (required)**

    `number`

- **`created_at` (required)**

  `string`, format: `date-time`

- **`deleted_at` (required)**

  `object` — Non-null only on a tombstoned group. Public and internal reads return live groups only.

- **`description` (required)**

  `object` — Free-text description; \`null\` when the group has none.

- **`id` (required)**

  `string`

- **`instance_type` (required)**

  `string`

- **`instances` (required)**

  `array`

  **Items:**

  - **`hostname` (required)**

    `string`

  - **`id` (required)**

    `string`

  - **`on_reserved` (required)**

    `boolean`

  - **`status` (required)**

    `string`

- **`interconnect` (required)**

  `object`

  - **`domain` (required)**

    `object` — InfiniBand island the group instances are placed on; \`null\` when the group has no island (\`type\` \`NONE\`).

  - **`type` (required)**

    `string`, possible values: `"NONE", "INFINIBAND"` — \`INFINIBAND\` for a group on one InfiniBand island; \`NONE\` for a group not on an InfiniBand fabric.

- **`location_code` (required)**

  `string`

- **`management` (required)**

  `string`, possible values: `"EXTERNAL"`

- **`name` (required)**

  `string`

- **`project_id` (required)**

  `string`

- **`reservations` (required)**

  `array`

  **Items:**

  - **`instance_id` (required)**

    `object` — The group instance on this reserved host; \`null\` when none runs on it (\`state\` tells whether the host is empty or used otherwise).

  - **`state` (required)**

    `string`, possible values: `"empty", "occupied", "occupied_spot", "spot_backfill", "occupied_foreign"`

- **`size` (required)**

  `number` — Number of live instances in the group.

- **`template` (required)**

  `object` — The instance template stored by the group.

- **`updated_at` (required)**

  `string`, format: `date-time`

**Example:**

```json
{
  "id": "",
  "instances": [
    {
      "id": "",
      "hostname": "",
      "status": "",
      "on_reserved": true
    }
  ],
  "size": 1,
  "project_id": "",
  "name": "",
  "description": {},
  "location_code": "",
  "instance_type": "",
  "interconnect": {
    "type": "NONE",
    "domain": {}
  },
  "management": "EXTERNAL",
  "template": {},
  "capacity": {
    "reserved": 1,
    "reserved_free": 1,
    "min_size": 1,
    "max_size": {},
    "enforce_max_size": true
  },
  "reservations": [
    {
      "state": "empty",
      "instance_id": {}
    }
  ],
  "created_at": "",
  "updated_at": "",
  "deleted_at": {}
}
```

##### Status: 400 The patch contains an immutable or invalid field.

##### Status: 409 The update conflicts with the current group state.

### Delete an instance group

- **Method:** `DELETE`
- **Path:** `/v1/instance-groups/{instance_group_id}`
- **Tags:** Instance groups

Removes the group from caller-facing reads while retaining its historical row and allowing its name to be reused.

#### Responses

##### Status: 204

## Schemas

### ModelPriceOfferDto

- **Type:**`object`

* **`discount_percentage` (required)**

  `number` — The cut the quoted price takes off the list price, in percent, whether the offer is a percentage or a fixed price

* **`list_price` (required)**

  `string` — List price per token before the offer, in the same currency

* **`valid_from` (required)**

  `string`, format: `date-time` — Start of the offer validity window, null when it has none

* **`valid_until` (required)**

  `string`, format: `date-time` — End of the offer validity window, null when open-ended

**Example:**

```json
{
  "list_price": "0.0000003",
  "discount_percentage": 50,
  "valid_from": null,
  "valid_until": "2026-11-30T23:59:59.000Z"
}
```

### ModelPricingOffersDto

- **Type:**`object`

* **`cache_read`**

  `object` — Present when \`cache\_read\` is an offer price rather than the list price

* **`input`**

  `object` — Present when \`input\` is an offer price rather than the list price

* **`output`**

  `object` — Present when \`output\` is an offer price rather than the list price

**Example:**

```json
{
  "input": {
    "list_price": "0.0000003",
    "discount_percentage": 50,
    "valid_from": null,
    "valid_until": "2026-11-30T23:59:59.000Z"
  },
  "output": {
    "list_price": "0.0000003",
    "discount_percentage": 50,
    "valid_from": null,
    "valid_until": "2026-11-30T23:59:59.000Z"
  },
  "cache_read": {
    "list_price": "0.0000003",
    "discount_percentage": 50,
    "valid_from": null,
    "valid_until": "2026-11-30T23:59:59.000Z"
  }
}
```

### ModelPricingDto

- **Type:**`object`

* **`cache_read`**

  `string` — Price per input token served from cache, in the project owner billing currency

* **`cache_write`**

  `string` — Price per input token written to cache, in the project owner billing currency

* **`image`**

  `string` — Price per input image, in the project owner billing currency

* **`input`**

  `string` — Price per input token, in the project owner billing currency

* **`offer`**

  `object` — The offers behind \`input\`, \`output\` and \`cache\_read\`; absent when none applies

* **`output`**

  `string` — Price per output token, in the project owner billing currency

* **`request`**

  `string` — Price per request on top of token charges, in the project owner billing currency

**Example:**

```json
{
  "input": "0.0000014",
  "output": "0.0000044",
  "cache_read": "0.00000026",
  "cache_write": "0.00000175",
  "offer": {
    "input": {
      "list_price": "0.0000003",
      "discount_percentage": 50,
      "valid_from": null,
      "valid_until": "2026-11-30T23:59:59.000Z"
    },
    "output": {
      "list_price": "0.0000003",
      "discount_percentage": 50,
      "valid_from": null,
      "valid_until": "2026-11-30T23:59:59.000Z"
    },
    "cache_read": {
      "list_price": "0.0000003",
      "discount_percentage": 50,
      "valid_from": null,
      "valid_until": "2026-11-30T23:59:59.000Z"
    }
  },
  "image": "0.015",
  "request": "0.001"
}
```

### ModelServiceTierPricingDto

- **Type:**`object`

* **`pricing` (required)**

  `object` — Per-token prices for this service tier, in the project owner billing currency

* **`service_tier` (required)**

  `string`, possible values: `"standard", "flex", "batch", "fast"` — The service tier these prices apply to

**Example:**

```json
{
  "service_tier": "standard",
  "pricing": {
    "input": "0.0000014",
    "output": "0.0000044",
    "cache_read": "0.00000026",
    "cache_write": "0.00000175",
    "offer": {
      "input": {
        "list_price": "0.0000003",
        "discount_percentage": 50,
        "valid_from": null,
        "valid_until": "2026-11-30T23:59:59.000Z"
      },
      "output": {
        "list_price": "0.0000003",
        "discount_percentage": 50,
        "valid_from": null,
        "valid_until": "2026-11-30T23:59:59.000Z"
      },
      "cache_read": {
        "list_price": "0.0000003",
        "discount_percentage": 50,
        "valid_from": null,
        "valid_until": "2026-11-30T23:59:59.000Z"
      }
    },
    "image": "0.015",
    "request": "0.001"
  }
}
```

### InferenceAttachmentSource

- **Type:**`string`

Accepted ways to pass an image

**Example:**

### ModelImagePrepareResponseDto

- **Type:**`object`

* **`alpha_mime_type` (required)**

  `string` — MIME type to re-encode to when the image has transparency

* **`max_long_edge` (required)**

  `number` — Downscale so the longer side is at most this many pixels

* **`mime_type` (required)**

  `string` — MIME type to re-encode to

* **`quality` (required)**

  `number` — Encoder quality for lossy formats, 1-100

**Example:**

```json
{
  "max_long_edge": 2048,
  "mime_type": "image/jpeg",
  "quality": 85,
  "alpha_mime_type": "image/png"
}
```

### ModelImageAttachmentsResponseDto

- **Type:**`object`

* **`enabled` (required)**

  `boolean` — Whether the model accepts \`image\_url\` content parts

* **`max_bytes`**

  `number` — Largest size of one image, in bytes, after decoding the data URL

* **`max_per_request`**

  `number` — Most images in one request. Chat requests resend the earlier messages, so this counts every image in the conversation sent, not only the new message. A client can stay under it by leaving the oldest images out of the history it resends

* **`max_pixels`**

  `number` — Largest area of one image, in pixels (width × height)

* **`mime_types`**

  `array` — Accepted image MIME types

  **Items:**

  `string`

* **`prepare`**

  `object` — How a client should prepare images before sending them. Not enforced

* **`sources`**

  `array` — Accepted ways to pass an image

  **Items:**

  `string`, possible values: `"data_url", "https_url"` — Accepted ways to pass an image

**Example:**

```json
{
  "enabled": true,
  "mime_types": [
    "image/png",
    "image/jpeg"
  ],
  "sources": [
    "data_url"
  ],
  "max_per_request": 10,
  "max_bytes": 20971520,
  "max_pixels": 33554432,
  "prepare": {
    "max_long_edge": 2048,
    "mime_type": "image/jpeg",
    "quality": 85,
    "alpha_mime_type": "image/png"
  }
}
```

### ModelTextAttachmentsResponseDto

- **Type:**`object`

* **`enabled` (required)**

  `boolean` — Whether a client may inline text files into the message

* **`max_files_per_message`**

  `number` — Most text files to attach to one message

* **`max_tokens`**

  `number` — Most tokens the text files attached to one message may add together, estimated by the client. Never above \`context\_length\`

* **`mime_types`**

  `array` — Accepted text file MIME types

  **Items:**

  `string`

**Example:**

```json
{
  "enabled": true,
  "mime_types": [
    "text/plain",
    "text/markdown"
  ],
  "max_files_per_message": 5,
  "max_tokens": 100000
}
```

### ModelFileAttachmentsResponseDto

- **Type:**`object`

* **`enabled` (required)**

  `boolean` — Whether the model accepts \`file\` content parts

**Example:**

```json
{
  "enabled": false
}
```

### ModelAttachmentsResponseDto

- **Type:**`object`

* **`file` (required)**

  `object` — \`file\` content parts

* **`image` (required)**

  `object` — \`image\_url\` content parts

* **`max_files_per_message` (required)**

  `number` — Most attachments in one user message, images and text files counted together. The single per-message limit to show users; the per-type limits still apply

* **`max_request_bytes` (required)**

  `number` — Largest body of one chat request, in bytes, as sent (base64 data URLs included). Chat requests resend the earlier messages, so this covers the whole conversation sent

* **`text` (required)**

  `object` — Text files read into the message by the client

**Example:**

```json
{
  "max_request_bytes": 29360128,
  "max_files_per_message": 5,
  "image": {
    "enabled": true,
    "mime_types": [
      "image/png",
      "image/jpeg"
    ],
    "sources": [
      "data_url"
    ],
    "max_per_request": 10,
    "max_bytes": 20971520,
    "max_pixels": 33554432,
    "prepare": {
      "max_long_edge": 2048,
      "mime_type": "image/jpeg",
      "quality": 85,
      "alpha_mime_type": "image/png"
    }
  },
  "text": {
    "enabled": true,
    "mime_types": [
      "text/plain",
      "text/markdown"
    ],
    "max_files_per_message": 5,
    "max_tokens": 100000
  },
  "file": {
    "enabled": false
  }
}
```

### ModelDatacenterDto

- **Type:**`object`

* **`country_code` (required)**

  `string` — ISO 3166-1 alpha-2 country code

**Example:**

```json
{
  "country_code": "FI"
}
```

### ModelReasoningDto

- **Type:**`object`

* **`optional` (required)**

  `boolean` — Whether reasoning can be disabled. False means every request pays for it

* **`supported_efforts` (required)**

  `array` — Accepted effort levels, cheapest first

  **Items:**

  `string`

* **`default_effort`**

  `string` — Effort applied when the request does not ask for one

**Example:**

```json
{
  "optional": true,
  "supported_efforts": [
    "low",
    "high",
    "max"
  ],
  "default_effort": "high"
}
```

### ModelSectionItemDto

- **Type:**`object`

* **`description` (required)**

  `string` — Section body

* **`title` (required)**

  `string` — Section heading

**Example:**

```json
{
  "title": "Long-horizon coding",
  "description": "Sustains multi-step refactors across large repositories."
}
```

### ModelBenchmarkIndexDto

- **Type:**`object`

* **`better_than` (required)**

  `number` — Percentage of compared models this model scores above

* **`label` (required)**

  `string` — Index name

* **`value` (required)**

  `number` — Index score

**Example:**

```json
{
  "label": "Intelligence Index",
  "value": 51.1,
  "better_than": 91
}
```

### ModelBenchmarkItemDto

- **Type:**`object`

* **`description` (required)**

  `string` — What the benchmark measures

* **`name` (required)**

  `string` — Benchmark name

* **`value` (required)**

  `number` — Score as a percentage (0-100)

**Example:**

```json
{
  "name": "GPQA Diamond",
  "description": "Graduate-level scientific reasoning",
  "value": 89.5
}
```

### ModelBenchmarkGroupDto

- **Type:**`object`

* **`items` (required)**

  `array` — Benchmarks in this group

  **Items:**

  - **`description` (required)**

    `string` — What the benchmark measures

  - **`name` (required)**

    `string` — Benchmark name

  - **`value` (required)**

    `number` — Score as a percentage (0-100)

* **`title` (required)**

  `string` — Benchmark group title

**Example:**

```json
{
  "title": "Reasoning",
  "items": [
    {
      "name": "GPQA Diamond",
      "description": "Graduate-level scientific reasoning",
      "value": 89.5
    }
  ]
}
```

### ModelBenchmarkComparisonRowDto

- **Type:**`object`

* **`label` (required)**

  `string` — Benchmark name

* **`values` (required)**

  `array` — One score per entry in \`columns\`, in the same order. Null where a score was not published

  **Items:**

  `number`

**Example:**

```json
{
  "label": "AIME 2025",
  "values": [
    89.6,
    87.2,
    null
  ]
}
```

### ModelBenchmarkComparisonDto

- **Type:**`object`

* **`columns` (required)**

  `array` — Column headers. The first entry is this model

  **Items:**

  `string`

* **`rows` (required)**

  `array` — One row per benchmark

  **Items:**

  - **`label` (required)**

    `string` — Benchmark name

  - **`values` (required)**

    `array` — One score per entry in \`columns\`, in the same order. Null where a score was not published

    **Items:**

    `number`

**Example:**

```json
{
  "columns": [
    "Kimi K2.7 Code",
    "Claude Opus 5",
    "GPT-5.6"
  ],
  "rows": [
    {
      "label": "AIME 2025",
      "values": [
        89.6,
        87.2,
        null
      ]
    }
  ]
}
```

### ModelBenchmarksDto

- **Type:**`object`

* **`groups` (required)**

  `array` — Individual benchmarks, grouped by theme

  **Items:**

  - **`items` (required)**

    `array` — Benchmarks in this group

    **Items:**

    - **`description` (required)**

      `string` — What the benchmark measures

    - **`name` (required)**

      `string` — Benchmark name

    - **`value` (required)**

      `number` — Score as a percentage (0-100)

  - **`title` (required)**

    `string` — Benchmark group title

* **`indices` (required)**

  `array` — Headline composite indices

  **Items:**

  - **`better_than` (required)**

    `number` — Percentage of compared models this model scores above

  - **`label` (required)**

    `string` — Index name

  - **`value` (required)**

    `number` — Index score

* **`comparison`**

  `object` — Head-to-head comparison table

  **All of:**

  - **`columns` (required)**

    `array` — Column headers. The first entry is this model

    **Items:**

    `string`

  - **`rows` (required)**

    `array` — One row per benchmark

    **Items:**

    - **`label` (required)**

      `string` — Benchmark name

    - **`values` (required)**

      `array` — One score per entry in \`columns\`, in the same order. Null where a score was not published

      **Items:**

      `number`

**Example:**

```json
{
  "indices": [
    {
      "label": "Intelligence Index",
      "value": 51.1,
      "better_than": 91
    }
  ],
  "groups": [
    {
      "title": "Reasoning",
      "items": [
        {
          "name": "GPQA Diamond",
          "description": "Graduate-level scientific reasoning",
          "value": 89.5
        }
      ]
    }
  ],
  "comparison": {
    "columns": [
      "Kimi K2.7 Code",
      "Claude Opus 5",
      "GPT-5.6"
    ],
    "rows": [
      {
        "label": "AIME 2025",
        "values": [
          89.6,
          87.2,
          null
        ]
      }
    ]
  }
}
```

### ModelResponseDto

- **Type:**`object`

* **`about` (required)**

  `string` — Long-form "About model" copy

* **`accept_new_subscriptions` (required)**

  `boolean` — Whether the model takes new subscriptions. False while it is out of capacity; existing subscriptions keep working

* **`active_parameters_b` (required)**

  `number` — Parameters activated per token, in billions

* **`benchmarks` (required)**

  `object` — Published benchmark scores, when available

  **All of:**

  - **`groups` (required)**

    `array` — Individual benchmarks, grouped by theme

    **Items:**

    - **`items` (required)**

      `array` — Benchmarks in this group

      **Items:**

      - **`description` (required)**

        `string` — What the benchmark measures

      - **`name` (required)**

        `string` — Benchmark name

      - **`value` (required)**

        `number` — Score as a percentage (0-100)

    - **`title` (required)**

      `string` — Benchmark group title

  - **`indices` (required)**

    `array` — Headline composite indices

    **Items:**

    - **`better_than` (required)**

      `number` — Percentage of compared models this model scores above

    - **`label` (required)**

      `string` — Index name

    - **`value` (required)**

      `number` — Index score

  - **`comparison`**

    `object` — Head-to-head comparison table

    **All of:**

    - **`columns` (required)**

      `array` — Column headers. The first entry is this model

      **Items:**

      `string`

    - **`rows` (required)**

      `array` — One row per benchmark

      **Items:**

      - **`label` (required)**

        `string` — Benchmark name

      - **`values` (required)**

        `array` — One score per entry in \`columns\`, in the same order. Null where a score was not published

        **Items:**

        `number`

* **`capabilities` (required)**

  `array` — Key capabilities, when published

  **Items:**

  - **`description` (required)**

    `string` — Section body

  - **`title` (required)**

    `string` — Section heading

* **`category` (required)**

  `string`, possible values: `"text", "image", "audio", "video", "embedding", "rerank"` — Catalog section the model belongs to

* **`code` (required)**

  `string` — Our catalog id for the model, and the \`{code}\` parameter of the single-model route

* **`created_at` (required)**

  `string`, format: `date-time` — When the catalog entry was created

* **`dashboard_priority` (required)**

  `integer` — Sort key for the catalog dashboard, ascending. Null sorts last, ties broken by name

* **`description` (required)**

  `string` — Long-form description

* **`endpoint_model` (required)**

  `string` — The id to send as \`model\` in an inference request. Usually the same as \`code\`, and always present

* **`input_modalities` (required)**

  `array` — Accepted input modalities

  **Items:**

  `string`, possible values: `"text", "image", "file", "audio", "video", "embeddings", "rerank", "speech", "transcription"`

* **`is_free` (required)**

  `boolean` — Whether calls are free under every offered service tier

* **`knowledge_cutoff` (required)**

  `string`, format: `date` — Training data cutoff (YYYY-MM-DD)

* **`license` (required)**

  `string` — Weight license

* **`license_url` (required)**

  `string` — Full license text

* **`logo_url` (required)**

  `string` — Absolute URL of the model or provider logo. Consumers fall back to a generated tile when null

* **`name` (required)**

  `string` — Display name of the model

* **`output_modalities` (required)**

  `array` — Produced output modalities

  **Items:**

  `string`, possible values: `"text", "image", "file", "audio", "video", "embeddings", "rerank", "speech", "transcription"`

* **`pricing` (required)**

  `object` — Per-token prices in the project owner billing currency. Empty when the model has no published rate

* **`provider_id` (required)**

  `string` — Organization id (namespace) that produced the model; the leading segment of the slug

* **`provider_name` (required)**

  `string` — Organization name that produced the model

* **`reasoning` (required)**

  `object` — Reasoning controls, when the model reasons at all

  **All of:**

  - **`optional` (required)**

    `boolean` — Whether reasoning can be disabled. False means every request pays for it

  - **`supported_efforts` (required)**

    `array` — Accepted effort levels, cheapest first

    **Items:**

    `string`

  - **`default_effort`**

    `string` — Effort applied when the request does not ask for one

* **`release_date` (required)**

  `string`, format: `date` — Release date of this model version (YYYY-MM-DD), when the model was released to the public by the provider.

* **`replacement_code` (required)**

  `string` — Code of the model that supersedes this one

* **`request_rate_limit_per_min` (required)**

  `integer` — Same value as \`capacity\_rpm\`. Use \`capacity\_rpm\` instead; per-project limits are returned by \`GET /v1/inference/rate-limits\`

* **`service_tier_pricing` (required)**

  `array` — Per-token prices in the project owner billing currency, broken down by service tier, one entry per value in \`service\_tiers\` that has prices of its own. A tier without prices is left out

  **Items:**

  - **`pricing` (required)**

    `object` — Per-token prices for this service tier, in the project owner billing currency

  - **`service_tier` (required)**

    `string`, possible values: `"standard", "flex", "batch", "fast"` — The service tier these prices apply to

* **`service_tiers` (required)**

  `array` — Service tiers this model is served under, similar to OpenAI \`service\_tier\`. Always includes \`standard\`

  **Items:**

  `string`, possible values: `"standard", "flex", "batch", "fast"`

* **`slug` (required)**

  `string` — Namespaced model identifier, derived as \`\<provider\_id>/\<code>\`. Contains a slash, so it is not a route parameter

* **`status` (required)**

  `string`, possible values: `"coming_soon", "beta", "available"` — Lifecycle state of the model

* **`supported_features` (required)**

  `array` — Capabilities a client can branch on. Streaming is absent because it is always supported

  **Items:**

  `string`, possible values: `"tools", "json_mode", "structured_outputs", "logprobs", "web_search", "reasoning"`

* **`supported_sampling_parameters` (required)**

  `array` — Sampling parameters the model honours. Anything absent is rejected or ignored

  **Items:**

  `string`, possible values: `"temperature", "top_p", "top_k", "min_p", "top_a", "frequency_penalty", "presence_penalty", "repetition_penalty", "stop", "seed", "max_tokens", "logit_bias"`

* **`tagline` (required)**

  `string` — Short headline shown on a catalog card

* **`tags` (required)**

  `array` — Capability labels shown as chips

  **Items:**

  `string`

* **`tokenizer` (required)**

  `string` — Tokenizer family, used to estimate cost before calling

* **`total_parameters_b` (required)**

  `number` — Total parameter count in billions

* **`updated_at` (required)**

  `string`, format: `date-time` — When the catalog entry was last edited

* **`uses` (required)**

  `array` — Suggested use cases

  **Items:**

  `string`

* **`weights_url` (required)**

  `string` — Where the weights can be downloaded

* **`attachments`**

  `object` — What a chat client may attach to a message, and the limits. Absent when the model accepts neither text nor image input

* **`capacity_rpm`**

  `number` — Total requests per minute of the deployment on the standard service tier, shared by all customers

* **`capacity_tpm`**

  `number` — Total tokens per minute of the deployment on the standard service tier, shared by all customers

* **`context_length`**

  `number` — Largest prompt the model accepts, in tokens

* **`datacenters`**

  `array` — Datacenters serving this deployment

  **Items:**

  - **`country_code` (required)**

    `string` — ISO 3166-1 alpha-2 country code

* **`deprecation_date`**

  `string` — When the model stops being served (YYYY-MM-DD). Absent unless a retirement has been announced

* **`discount_to_user`**

  `number` — Fraction of the published price charged to end users. Below 1.0

* **`hugging_face_id`**

  `string` — Hugging Face repository holding the weights. Published for open-weights models so consumers can dedupe us against other hosts of the same model

* **`max_output_length`**

  `number` — Largest completion the model will produce, in tokens

* **`quantization`**

  `string`, possible values: `"int4", "int8", "fp4", "mxfp4", "nvfp4", "fp6", "fp8", "mxfp8", "fp16", "bf16", "fp32"` — Weight quantisation this deployment is served at. Omitted, never guessed

**Example:**

```json
{
  "code": "kimi-k3",
  "slug": "moonshotai/kimi-k3",
  "endpoint_model": "moonshotai/Kimi-K3",
  "name": "Kimi K3",
  "provider_id": "moonshotai",
  "provider_name": "Moonshot AI",
  "category": "text",
  "status": "available",
  "accept_new_subscriptions": true,
  "is_free": false,
  "discount_to_user": 0.85,
  "dashboard_priority": 0,
  "tagline": "Frontier reasoning + tool use",
  "description": "Moonshot AI's flagship open-weights model for agentic work.",
  "about": "A 2.8T-parameter mixture-of-experts model that routes 16 of 896 experts per token.",
  "tags": [
    "Reasoning",
    "Chat",
    "Code"
  ],
  "uses": [
    "Agentic coding",
    "Reasoning"
  ],
  "logo_url": "https://avatars.githubusercontent.com/u/129152888",
  "input_modalities": [
    "text",
    "image"
  ],
  "output_modalities": [
    "text"
  ],
  "supported_sampling_parameters": [
    "temperature",
    "top_p"
  ],
  "supported_features": [
    "tools",
    "json_mode"
  ],
  "pricing": {
    "input": "0.0000014",
    "output": "0.0000044",
    "cache_read": "0.00000026",
    "cache_write": "0.00000175",
    "offer": {
      "input": {
        "list_price": "0.0000003",
        "discount_percentage": 50,
        "valid_from": null,
        "valid_until": "2026-11-30T23:59:59.000Z"
      },
      "output": {
        "list_price": "0.0000003",
        "discount_percentage": 50,
        "valid_from": null,
        "valid_until": "2026-11-30T23:59:59.000Z"
      },
      "cache_read": {
        "list_price": "0.0000003",
        "discount_percentage": 50,
        "valid_from": null,
        "valid_until": "2026-11-30T23:59:59.000Z"
      }
    },
    "image": "0.015",
    "request": "0.001"
  },
  "service_tiers": [
    "standard"
  ],
  "service_tier_pricing": [
    {
      "service_tier": "standard",
      "pricing": {
        "input": "0.0000014",
        "output": "0.0000044",
        "cache_read": "0.00000026",
        "cache_write": "0.00000175",
        "offer": {
          "input": {
            "list_price": "0.0000003",
            "discount_percentage": 50,
            "valid_from": null,
            "valid_until": "2026-11-30T23:59:59.000Z"
          },
          "output": {
            "list_price": "0.0000003",
            "discount_percentage": 50,
            "valid_from": null,
            "valid_until": "2026-11-30T23:59:59.000Z"
          },
          "cache_read": {
            "list_price": "0.0000003",
            "discount_percentage": 50,
            "valid_from": null,
            "valid_until": "2026-11-30T23:59:59.000Z"
          }
        },
        "image": "0.015",
        "request": "0.001"
      }
    }
  ],
  "created_at": "2026-07-25T08:00:00.000Z",
  "context_length": 1048576,
  "max_output_length": 131072,
  "attachments": {
    "max_request_bytes": 29360128,
    "max_files_per_message": 5,
    "image": {
      "enabled": true,
      "mime_types": [
        "image/png",
        "image/jpeg"
      ],
      "sources": [
        "data_url"
      ],
      "max_per_request": 10,
      "max_bytes": 20971520,
      "max_pixels": 33554432,
      "prepare": {
        "max_long_edge": 2048,
        "mime_type": "image/jpeg",
        "quality": 85,
        "alpha_mime_type": "image/png"
      }
    },
    "text": {
      "enabled": true,
      "mime_types": [
        "text/plain",
        "text/markdown"
      ],
      "max_files_per_message": 5,
      "max_tokens": 100000
    },
    "file": {
      "enabled": false
    }
  },
  "quantization": "int4",
  "capacity_tpm": 500000,
  "capacity_rpm": 120,
  "datacenters": [
    {
      "country_code": "FI"
    }
  ],
  "total_parameters_b": 2800,
  "active_parameters_b": 40,
  "tokenizer": "Moonshot",
  "hugging_face_id": "moonshotai/Kimi-K3",
  "weights_url": "https://huggingface.co/moonshotai/Kimi-K3",
  "license": "MIT",
  "license_url": "https://opensource.org/license/mit",
  "release_date": "2026-07-15",
  "knowledge_cutoff": "2026-02-16",
  "deprecation_date": "2027-01-31",
  "replacement_code": "kimi-k4",
  "reasoning": {
    "optional": true,
    "supported_efforts": [
      "low",
      "high",
      "max"
    ],
    "default_effort": "high"
  },
  "capabilities": [
    {
      "title": "Long-horizon coding",
      "description": "Sustains multi-step refactors across large repositories."
    }
  ],
  "benchmarks": {
    "indices": [
      {
        "label": "Intelligence Index",
        "value": 51.1,
        "better_than": 91
      }
    ],
    "groups": [
      {
        "title": "Reasoning",
        "items": [
          {
            "name": "GPQA Diamond",
            "description": "Graduate-level scientific reasoning",
            "value": 89.5
          }
        ]
      }
    ],
    "comparison": {
      "columns": [
        "Kimi K2.7 Code",
        "Claude Opus 5",
        "GPT-5.6"
      ],
      "rows": [
        {
          "label": "AIME 2025",
          "values": [
            89.6,
            87.2,
            null
          ]
        }
      ]
    }
  },
  "updated_at": "2026-07-30T09:12:44.000Z"
}
```

### ModelsResponseDto

- **Type:**`object`

* **`data` (required)**

  `array` — One entry per catalog model

  **Items:**

  - **`about` (required)**

    `string` — Long-form "About model" copy

  - **`accept_new_subscriptions` (required)**

    `boolean` — Whether the model takes new subscriptions. False while it is out of capacity; existing subscriptions keep working

  - **`active_parameters_b` (required)**

    `number` — Parameters activated per token, in billions

  - **`benchmarks` (required)**

    `object` — Published benchmark scores, when available

    **All of:**

    - **`groups` (required)**

      `array` — Individual benchmarks, grouped by theme

      **Items:**

      - **`items` (required)**

        `array` — Benchmarks in this group

        **Items:**

        - **`description` (required)**

          `string` — What the benchmark measures

        - **`name` (required)**

          `string` — Benchmark name

        - **`value` (required)**

          `number` — Score as a percentage (0-100)

      - **`title` (required)**

        `string` — Benchmark group title

    - **`indices` (required)**

      `array` — Headline composite indices

      **Items:**

      - **`better_than` (required)**

        `number` — Percentage of compared models this model scores above

      - **`label` (required)**

        `string` — Index name

      - **`value` (required)**

        `number` — Index score

    - **`comparison`**

      `object` — Head-to-head comparison table

      **All of:**

      - **`columns` (required)**

        `array` — Column headers. The first entry is this model

        **Items:**

        `string`

      - **`rows` (required)**

        `array` — One row per benchmark

        **Items:**

        - **`label` (required)**

          `string` — Benchmark name

        - **`values` (required)**

          `array` — One score per entry in \`columns\`, in the same order. Null where a score was not published

          **Items:**

          `number`

  - **`capabilities` (required)**

    `array` — Key capabilities, when published

    **Items:**

    - **`description` (required)**

      `string` — Section body

    - **`title` (required)**

      `string` — Section heading

  - **`category` (required)**

    `string`, possible values: `"text", "image", "audio", "video", "embedding", "rerank"` — Catalog section the model belongs to

  - **`code` (required)**

    `string` — Our catalog id for the model, and the \`{code}\` parameter of the single-model route

  - **`created_at` (required)**

    `string`, format: `date-time` — When the catalog entry was created

  - **`dashboard_priority` (required)**

    `integer` — Sort key for the catalog dashboard, ascending. Null sorts last, ties broken by name

  - **`description` (required)**

    `string` — Long-form description

  - **`endpoint_model` (required)**

    `string` — The id to send as \`model\` in an inference request. Usually the same as \`code\`, and always present

  - **`input_modalities` (required)**

    `array` — Accepted input modalities

    **Items:**

    `string`, possible values: `"text", "image", "file", "audio", "video", "embeddings", "rerank", "speech", "transcription"`

  - **`is_free` (required)**

    `boolean` — Whether calls are free under every offered service tier

  - **`knowledge_cutoff` (required)**

    `string`, format: `date` — Training data cutoff (YYYY-MM-DD)

  - **`license` (required)**

    `string` — Weight license

  - **`license_url` (required)**

    `string` — Full license text

  - **`logo_url` (required)**

    `string` — Absolute URL of the model or provider logo. Consumers fall back to a generated tile when null

  - **`name` (required)**

    `string` — Display name of the model

  - **`output_modalities` (required)**

    `array` — Produced output modalities

    **Items:**

    `string`, possible values: `"text", "image", "file", "audio", "video", "embeddings", "rerank", "speech", "transcription"`

  - **`pricing` (required)**

    `object` — Per-token prices in the project owner billing currency. Empty when the model has no published rate

  - **`provider_id` (required)**

    `string` — Organization id (namespace) that produced the model; the leading segment of the slug

  - **`provider_name` (required)**

    `string` — Organization name that produced the model

  - **`reasoning` (required)**

    `object` — Reasoning controls, when the model reasons at all

    **All of:**

    - **`optional` (required)**

      `boolean` — Whether reasoning can be disabled. False means every request pays for it

    - **`supported_efforts` (required)**

      `array` — Accepted effort levels, cheapest first

      **Items:**

      `string`

    - **`default_effort`**

      `string` — Effort applied when the request does not ask for one

  - **`release_date` (required)**

    `string`, format: `date` — Release date of this model version (YYYY-MM-DD), when the model was released to the public by the provider.

  - **`replacement_code` (required)**

    `string` — Code of the model that supersedes this one

  - **`request_rate_limit_per_min` (required)**

    `integer` — Same value as \`capacity\_rpm\`. Use \`capacity\_rpm\` instead; per-project limits are returned by \`GET /v1/inference/rate-limits\`

  - **`service_tier_pricing` (required)**

    `array` — Per-token prices in the project owner billing currency, broken down by service tier, one entry per value in \`service\_tiers\` that has prices of its own. A tier without prices is left out

    **Items:**

    - **`pricing` (required)**

      `object` — Per-token prices for this service tier, in the project owner billing currency

    - **`service_tier` (required)**

      `string`, possible values: `"standard", "flex", "batch", "fast"` — The service tier these prices apply to

  - **`service_tiers` (required)**

    `array` — Service tiers this model is served under, similar to OpenAI \`service\_tier\`. Always includes \`standard\`

    **Items:**

    `string`, possible values: `"standard", "flex", "batch", "fast"`

  - **`slug` (required)**

    `string` — Namespaced model identifier, derived as \`\<provider\_id>/\<code>\`. Contains a slash, so it is not a route parameter

  - **`status` (required)**

    `string`, possible values: `"coming_soon", "beta", "available"` — Lifecycle state of the model

  - **`supported_features` (required)**

    `array` — Capabilities a client can branch on. Streaming is absent because it is always supported

    **Items:**

    `string`, possible values: `"tools", "json_mode", "structured_outputs", "logprobs", "web_search", "reasoning"`

  - **`supported_sampling_parameters` (required)**

    `array` — Sampling parameters the model honours. Anything absent is rejected or ignored

    **Items:**

    `string`, possible values: `"temperature", "top_p", "top_k", "min_p", "top_a", "frequency_penalty", "presence_penalty", "repetition_penalty", "stop", "seed", "max_tokens", "logit_bias"`

  - **`tagline` (required)**

    `string` — Short headline shown on a catalog card

  - **`tags` (required)**

    `array` — Capability labels shown as chips

    **Items:**

    `string`

  - **`tokenizer` (required)**

    `string` — Tokenizer family, used to estimate cost before calling

  - **`total_parameters_b` (required)**

    `number` — Total parameter count in billions

  - **`updated_at` (required)**

    `string`, format: `date-time` — When the catalog entry was last edited

  - **`uses` (required)**

    `array` — Suggested use cases

    **Items:**

    `string`

  - **`weights_url` (required)**

    `string` — Where the weights can be downloaded

  - **`attachments`**

    `object` — What a chat client may attach to a message, and the limits. Absent when the model accepts neither text nor image input

  - **`capacity_rpm`**

    `number` — Total requests per minute of the deployment on the standard service tier, shared by all customers

  - **`capacity_tpm`**

    `number` — Total tokens per minute of the deployment on the standard service tier, shared by all customers

  - **`context_length`**

    `number` — Largest prompt the model accepts, in tokens

  - **`datacenters`**

    `array` — Datacenters serving this deployment

    **Items:**

    - **`country_code` (required)**

      `string` — ISO 3166-1 alpha-2 country code

  - **`deprecation_date`**

    `string` — When the model stops being served (YYYY-MM-DD). Absent unless a retirement has been announced

  - **`discount_to_user`**

    `number` — Fraction of the published price charged to end users. Below 1.0

  - **`hugging_face_id`**

    `string` — Hugging Face repository holding the weights. Published for open-weights models so consumers can dedupe us against other hosts of the same model

  - **`max_output_length`**

    `number` — Largest completion the model will produce, in tokens

  - **`quantization`**

    `string`, possible values: `"int4", "int8", "fp4", "mxfp4", "nvfp4", "fp6", "fp8", "mxfp8", "fp16", "bf16", "fp32"` — Weight quantisation this deployment is served at. Omitted, never guessed

**Example:**

```json
{
  "data": [
    {
      "code": "kimi-k3",
      "slug": "moonshotai/kimi-k3",
      "endpoint_model": "moonshotai/Kimi-K3",
      "name": "Kimi K3",
      "provider_id": "moonshotai",
      "provider_name": "Moonshot AI",
      "category": "text",
      "status": "available",
      "accept_new_subscriptions": true,
      "is_free": false,
      "discount_to_user": 0.85,
      "dashboard_priority": 0,
      "tagline": "Frontier reasoning + tool use",
      "description": "Moonshot AI's flagship open-weights model for agentic work.",
      "about": "A 2.8T-parameter mixture-of-experts model that routes 16 of 896 experts per token.",
      "tags": [
        "Reasoning",
        "Chat",
        "Code"
      ],
      "uses": [
        "Agentic coding",
        "Reasoning"
      ],
      "logo_url": "https://avatars.githubusercontent.com/u/129152888",
      "input_modalities": [
        "text",
        "image"
      ],
      "output_modalities": [
        "text"
      ],
      "supported_sampling_parameters": [
        "temperature",
        "top_p"
      ],
      "supported_features": [
        "tools",
        "json_mode"
      ],
      "pricing": {
        "input": "0.0000014",
        "output": "0.0000044",
        "cache_read": "0.00000026",
        "cache_write": "0.00000175",
        "offer": {
          "input": {
            "list_price": "0.0000003",
            "discount_percentage": 50,
            "valid_from": null,
            "valid_until": "2026-11-30T23:59:59.000Z"
          },
          "output": {
            "list_price": "0.0000003",
            "discount_percentage": 50,
            "valid_from": null,
            "valid_until": "2026-11-30T23:59:59.000Z"
          },
          "cache_read": {
            "list_price": "0.0000003",
            "discount_percentage": 50,
            "valid_from": null,
            "valid_until": "2026-11-30T23:59:59.000Z"
          }
        },
        "image": "0.015",
        "request": "0.001"
      },
      "service_tiers": [
        "standard"
      ],
      "service_tier_pricing": [
        {
          "service_tier": "standard",
          "pricing": {
            "input": "0.0000014",
            "output": "0.0000044",
            "cache_read": "0.00000026",
            "cache_write": "0.00000175",
            "offer": {
              "input": {
                "list_price": "0.0000003",
                "discount_percentage": 50,
                "valid_from": null,
                "valid_until": "2026-11-30T23:59:59.000Z"
              },
              "output": {
                "list_price": "0.0000003",
                "discount_percentage": 50,
                "valid_from": null,
                "valid_until": "2026-11-30T23:59:59.000Z"
              },
              "cache_read": {
                "list_price": "0.0000003",
                "discount_percentage": 50,
                "valid_from": null,
                "valid_until": "2026-11-30T23:59:59.000Z"
              }
            },
            "image": "0.015",
            "request": "0.001"
          }
        }
      ],
      "created_at": "2026-07-25T08:00:00.000Z",
      "context_length": 1048576,
      "max_output_length": 131072,
      "attachments": {
        "max_request_bytes": 29360128,
        "max_files_per_message": 5,
        "image": {
          "enabled": true,
          "mime_types": [
            "image/png",
            "image/jpeg"
          ],
          "sources": [
            "data_url"
          ],
          "max_per_request": 10,
          "max_bytes": 20971520,
          "max_pixels": 33554432,
          "prepare": {
            "max_long_edge": 2048,
            "mime_type": "image/jpeg",
            "quality": 85,
            "alpha_mime_type": "image/png"
          }
        },
        "text": {
          "enabled": true,
          "mime_types": [
            "text/plain",
            "text/markdown"
          ],
          "max_files_per_message": 5,
          "max_tokens": 100000
        },
        "file": {
          "enabled": false
        }
      },
      "quantization": "int4",
      "capacity_tpm": 500000,
      "capacity_rpm": 120,
      "datacenters": [
        {
          "country_code": "FI"
        }
      ],
      "total_parameters_b": 2800,
      "active_parameters_b": 40,
      "tokenizer": "Moonshot",
      "hugging_face_id": "moonshotai/Kimi-K3",
      "weights_url": "https://huggingface.co/moonshotai/Kimi-K3",
      "license": "MIT",
      "license_url": "https://opensource.org/license/mit",
      "release_date": "2026-07-15",
      "knowledge_cutoff": "2026-02-16",
      "deprecation_date": "2027-01-31",
      "replacement_code": "kimi-k4",
      "reasoning": {
        "optional": true,
        "supported_efforts": [
          "low",
          "high",
          "max"
        ],
        "default_effort": "high"
      },
      "capabilities": [
        {
          "title": "Long-horizon coding",
          "description": "Sustains multi-step refactors across large repositories."
        }
      ],
      "benchmarks": {
        "indices": [
          {
            "label": "Intelligence Index",
            "value": 51.1,
            "better_than": 91
          }
        ],
        "groups": [
          {
            "title": "Reasoning",
            "items": [
              {
                "name": "GPQA Diamond",
                "description": "Graduate-level scientific reasoning",
                "value": 89.5
              }
            ]
          }
        ],
        "comparison": {
          "columns": [
            "Kimi K2.7 Code",
            "Claude Opus 5",
            "GPT-5.6"
          ],
          "rows": [
            {
              "label": "AIME 2025",
              "values": [
                89.6,
                87.2,
                null
              ]
            }
          ]
        }
      },
      "updated_at": "2026-07-30T09:12:44.000Z"
    }
  ]
}
```

### ModelQuotaDto

- **Type:**`object`

* **`max_enqueued_tokens` (required)**

  `integer` — Tokens that can be queued at once. Set only for the batch service tier

* **`rpm` (required)**

  `integer` — Requests per minute. Null for the batch service tier

* **`tpm` (required)**

  `integer` — Tokens per minute. Null for the batch service tier

**Example:**

```json
{
  "rpm": 60,
  "tpm": 100000,
  "max_enqueued_tokens": null
}
```

### ModelServiceTierQuotaDto

- **Type:**`object`

* **`quota` (required)**

  `object` — Rate limits of the project for this model on this service tier

* **`service_tier` (required)**

  `string`, possible values: `"standard", "flex", "batch", "fast"` — The service tier this quota applies to

**Example:**

```json
{
  "service_tier": "standard",
  "quota": {
    "rpm": 60,
    "tpm": 100000,
    "max_enqueued_tokens": null
  }
}
```

### ModelDetailResponseDto

- **Type:**`object`

* **`about` (required)**

  `string` — Long-form "About model" copy

* **`accept_new_subscriptions` (required)**

  `boolean` — Whether the model takes new subscriptions. False while it is out of capacity; existing subscriptions keep working

* **`active_parameters_b` (required)**

  `number` — Parameters activated per token, in billions

* **`benchmarks` (required)**

  `object` — Published benchmark scores, when available

  **All of:**

  - **`groups` (required)**

    `array` — Individual benchmarks, grouped by theme

    **Items:**

    - **`items` (required)**

      `array` — Benchmarks in this group

      **Items:**

      - **`description` (required)**

        `string` — What the benchmark measures

      - **`name` (required)**

        `string` — Benchmark name

      - **`value` (required)**

        `number` — Score as a percentage (0-100)

    - **`title` (required)**

      `string` — Benchmark group title

  - **`indices` (required)**

    `array` — Headline composite indices

    **Items:**

    - **`better_than` (required)**

      `number` — Percentage of compared models this model scores above

    - **`label` (required)**

      `string` — Index name

    - **`value` (required)**

      `number` — Index score

  - **`comparison`**

    `object` — Head-to-head comparison table

    **All of:**

    - **`columns` (required)**

      `array` — Column headers. The first entry is this model

      **Items:**

      `string`

    - **`rows` (required)**

      `array` — One row per benchmark

      **Items:**

      - **`label` (required)**

        `string` — Benchmark name

      - **`values` (required)**

        `array` — One score per entry in \`columns\`, in the same order. Null where a score was not published

        **Items:**

        `number`

* **`capabilities` (required)**

  `array` — Key capabilities, when published

  **Items:**

  - **`description` (required)**

    `string` — Section body

  - **`title` (required)**

    `string` — Section heading

* **`category` (required)**

  `string`, possible values: `"text", "image", "audio", "video", "embedding", "rerank"` — Catalog section the model belongs to

* **`code` (required)**

  `string` — Our catalog id for the model, and the \`{code}\` parameter of the single-model route

* **`created_at` (required)**

  `string`, format: `date-time` — When the catalog entry was created

* **`dashboard_priority` (required)**

  `integer` — Sort key for the catalog dashboard, ascending. Null sorts last, ties broken by name

* **`description` (required)**

  `string` — Long-form description

* **`endpoint_model` (required)**

  `string` — The id to send as \`model\` in an inference request. Usually the same as \`code\`, and always present

* **`input_modalities` (required)**

  `array` — Accepted input modalities

  **Items:**

  `string`, possible values: `"text", "image", "file", "audio", "video", "embeddings", "rerank", "speech", "transcription"`

* **`is_free` (required)**

  `boolean` — Whether calls are free under every offered service tier

* **`knowledge_cutoff` (required)**

  `string`, format: `date` — Training data cutoff (YYYY-MM-DD)

* **`license` (required)**

  `string` — Weight license

* **`license_url` (required)**

  `string` — Full license text

* **`logo_url` (required)**

  `string` — Absolute URL of the model or provider logo. Consumers fall back to a generated tile when null

* **`name` (required)**

  `string` — Display name of the model

* **`output_modalities` (required)**

  `array` — Produced output modalities

  **Items:**

  `string`, possible values: `"text", "image", "file", "audio", "video", "embeddings", "rerank", "speech", "transcription"`

* **`pricing` (required)**

  `object` — Per-token prices in the project owner billing currency. Empty when the model has no published rate

* **`provider_id` (required)**

  `string` — Organization id (namespace) that produced the model; the leading segment of the slug

* **`provider_name` (required)**

  `string` — Organization name that produced the model

* **`quota_rpm` (required)**

  `number` — Requests per minute of the project for this model on the standard service tier. 0 when standard is not available on this tier

* **`quota_tier` (required)**

  `number` — The project owner's inference tier, which sets the quotas below

* **`quota_tpm` (required)**

  `number` — Tokens per minute of the project for this model on the standard service tier. 0 when standard is not available on this tier

* **`reasoning` (required)**

  `object` — Reasoning controls, when the model reasons at all

  **All of:**

  - **`optional` (required)**

    `boolean` — Whether reasoning can be disabled. False means every request pays for it

  - **`supported_efforts` (required)**

    `array` — Accepted effort levels, cheapest first

    **Items:**

    `string`

  - **`default_effort`**

    `string` — Effort applied when the request does not ask for one

* **`release_date` (required)**

  `string`, format: `date` — Release date of this model version (YYYY-MM-DD), when the model was released to the public by the provider.

* **`replacement_code` (required)**

  `string` — Code of the model that supersedes this one

* **`request_rate_limit_per_min` (required)**

  `integer` — Same value as \`capacity\_rpm\`. Use \`capacity\_rpm\` instead; per-project limits are returned by \`GET /v1/inference/rate-limits\`

* **`service_tier_pricing` (required)**

  `array` — Per-token prices in the project owner billing currency, broken down by service tier, one entry per value in \`service\_tiers\` that has prices of its own. A tier without prices is left out

  **Items:**

  - **`pricing` (required)**

    `object` — Per-token prices for this service tier, in the project owner billing currency

  - **`service_tier` (required)**

    `string`, possible values: `"standard", "flex", "batch", "fast"` — The service tier these prices apply to

* **`service_tier_quota` (required)**

  `array` — Rate limits of the project per service tier, one entry per value in \`service\_tiers\` available on this tier. Each project has its own quota

  **Items:**

  - **`quota` (required)**

    `object` — Rate limits of the project for this model on this service tier

  - **`service_tier` (required)**

    `string`, possible values: `"standard", "flex", "batch", "fast"` — The service tier this quota applies to

* **`service_tiers` (required)**

  `array` — Service tiers this model is served under, similar to OpenAI \`service\_tier\`. Always includes \`standard\`

  **Items:**

  `string`, possible values: `"standard", "flex", "batch", "fast"`

* **`slug` (required)**

  `string` — Namespaced model identifier, derived as \`\<provider\_id>/\<code>\`. Contains a slash, so it is not a route parameter

* **`status` (required)**

  `string`, possible values: `"coming_soon", "beta", "available"` — Lifecycle state of the model

* **`supported_features` (required)**

  `array` — Capabilities a client can branch on. Streaming is absent because it is always supported

  **Items:**

  `string`, possible values: `"tools", "json_mode", "structured_outputs", "logprobs", "web_search", "reasoning"`

* **`supported_sampling_parameters` (required)**

  `array` — Sampling parameters the model honours. Anything absent is rejected or ignored

  **Items:**

  `string`, possible values: `"temperature", "top_p", "top_k", "min_p", "top_a", "frequency_penalty", "presence_penalty", "repetition_penalty", "stop", "seed", "max_tokens", "logit_bias"`

* **`tagline` (required)**

  `string` — Short headline shown on a catalog card

* **`tags` (required)**

  `array` — Capability labels shown as chips

  **Items:**

  `string`

* **`tokenizer` (required)**

  `string` — Tokenizer family, used to estimate cost before calling

* **`total_parameters_b` (required)**

  `number` — Total parameter count in billions

* **`updated_at` (required)**

  `string`, format: `date-time` — When the catalog entry was last edited

* **`uses` (required)**

  `array` — Suggested use cases

  **Items:**

  `string`

* **`weights_url` (required)**

  `string` — Where the weights can be downloaded

* **`attachments`**

  `object` — What a chat client may attach to a message, and the limits. Absent when the model accepts neither text nor image input

* **`capacity_rpm`**

  `number` — Total requests per minute of the deployment on the standard service tier, shared by all customers

* **`capacity_tpm`**

  `number` — Total tokens per minute of the deployment on the standard service tier, shared by all customers

* **`context_length`**

  `number` — Largest prompt the model accepts, in tokens

* **`datacenters`**

  `array` — Datacenters serving this deployment

  **Items:**

  - **`country_code` (required)**

    `string` — ISO 3166-1 alpha-2 country code

* **`deprecation_date`**

  `string` — When the model stops being served (YYYY-MM-DD). Absent unless a retirement has been announced

* **`discount_to_user`**

  `number` — Fraction of the published price charged to end users. Below 1.0

* **`hugging_face_id`**

  `string` — Hugging Face repository holding the weights. Published for open-weights models so consumers can dedupe us against other hosts of the same model

* **`max_output_length`**

  `number` — Largest completion the model will produce, in tokens

* **`quantization`**

  `string`, possible values: `"int4", "int8", "fp4", "mxfp4", "nvfp4", "fp6", "fp8", "mxfp8", "fp16", "bf16", "fp32"` — Weight quantisation this deployment is served at. Omitted, never guessed

**Example:**

```json
{
  "code": "kimi-k3",
  "slug": "moonshotai/kimi-k3",
  "endpoint_model": "moonshotai/Kimi-K3",
  "name": "Kimi K3",
  "provider_id": "moonshotai",
  "provider_name": "Moonshot AI",
  "category": "text",
  "status": "available",
  "accept_new_subscriptions": true,
  "is_free": false,
  "discount_to_user": 0.85,
  "dashboard_priority": 0,
  "tagline": "Frontier reasoning + tool use",
  "description": "Moonshot AI's flagship open-weights model for agentic work.",
  "about": "A 2.8T-parameter mixture-of-experts model that routes 16 of 896 experts per token.",
  "tags": [
    "Reasoning",
    "Chat",
    "Code"
  ],
  "uses": [
    "Agentic coding",
    "Reasoning"
  ],
  "logo_url": "https://avatars.githubusercontent.com/u/129152888",
  "input_modalities": [
    "text",
    "image"
  ],
  "output_modalities": [
    "text"
  ],
  "supported_sampling_parameters": [
    "temperature",
    "top_p"
  ],
  "supported_features": [
    "tools",
    "json_mode"
  ],
  "pricing": {
    "input": "0.0000014",
    "output": "0.0000044",
    "cache_read": "0.00000026",
    "cache_write": "0.00000175",
    "offer": {
      "input": {
        "list_price": "0.0000003",
        "discount_percentage": 50,
        "valid_from": null,
        "valid_until": "2026-11-30T23:59:59.000Z"
      },
      "output": {
        "list_price": "0.0000003",
        "discount_percentage": 50,
        "valid_from": null,
        "valid_until": "2026-11-30T23:59:59.000Z"
      },
      "cache_read": {
        "list_price": "0.0000003",
        "discount_percentage": 50,
        "valid_from": null,
        "valid_until": "2026-11-30T23:59:59.000Z"
      }
    },
    "image": "0.015",
    "request": "0.001"
  },
  "service_tiers": [
    "standard"
  ],
  "service_tier_pricing": [
    {
      "service_tier": "standard",
      "pricing": {
        "input": "0.0000014",
        "output": "0.0000044",
        "cache_read": "0.00000026",
        "cache_write": "0.00000175",
        "offer": {
          "input": {
            "list_price": "0.0000003",
            "discount_percentage": 50,
            "valid_from": null,
            "valid_until": "2026-11-30T23:59:59.000Z"
          },
          "output": {
            "list_price": "0.0000003",
            "discount_percentage": 50,
            "valid_from": null,
            "valid_until": "2026-11-30T23:59:59.000Z"
          },
          "cache_read": {
            "list_price": "0.0000003",
            "discount_percentage": 50,
            "valid_from": null,
            "valid_until": "2026-11-30T23:59:59.000Z"
          }
        },
        "image": "0.015",
        "request": "0.001"
      }
    }
  ],
  "created_at": "2026-07-25T08:00:00.000Z",
  "context_length": 1048576,
  "max_output_length": 131072,
  "attachments": {
    "max_request_bytes": 29360128,
    "max_files_per_message": 5,
    "image": {
      "enabled": true,
      "mime_types": [
        "image/png",
        "image/jpeg"
      ],
      "sources": [
        "data_url"
      ],
      "max_per_request": 10,
      "max_bytes": 20971520,
      "max_pixels": 33554432,
      "prepare": {
        "max_long_edge": 2048,
        "mime_type": "image/jpeg",
        "quality": 85,
        "alpha_mime_type": "image/png"
      }
    },
    "text": {
      "enabled": true,
      "mime_types": [
        "text/plain",
        "text/markdown"
      ],
      "max_files_per_message": 5,
      "max_tokens": 100000
    },
    "file": {
      "enabled": false
    }
  },
  "quantization": "int4",
  "capacity_tpm": 500000,
  "capacity_rpm": 120,
  "datacenters": [
    {
      "country_code": "FI"
    }
  ],
  "total_parameters_b": 2800,
  "active_parameters_b": 40,
  "tokenizer": "Moonshot",
  "hugging_face_id": "moonshotai/Kimi-K3",
  "weights_url": "https://huggingface.co/moonshotai/Kimi-K3",
  "license": "MIT",
  "license_url": "https://opensource.org/license/mit",
  "release_date": "2026-07-15",
  "knowledge_cutoff": "2026-02-16",
  "deprecation_date": "2027-01-31",
  "replacement_code": "kimi-k4",
  "reasoning": {
    "optional": true,
    "supported_efforts": [
      "low",
      "high",
      "max"
    ],
    "default_effort": "high"
  },
  "capabilities": [
    {
      "title": "Long-horizon coding",
      "description": "Sustains multi-step refactors across large repositories."
    }
  ],
  "benchmarks": {
    "indices": [
      {
        "label": "Intelligence Index",
        "value": 51.1,
        "better_than": 91
      }
    ],
    "groups": [
      {
        "title": "Reasoning",
        "items": [
          {
            "name": "GPQA Diamond",
            "description": "Graduate-level scientific reasoning",
            "value": 89.5
          }
        ]
      }
    ],
    "comparison": {
      "columns": [
        "Kimi K2.7 Code",
        "Claude Opus 5",
        "GPT-5.6"
      ],
      "rows": [
        {
          "label": "AIME 2025",
          "values": [
            89.6,
            87.2,
            null
          ]
        }
      ]
    }
  },
  "updated_at": "2026-07-30T09:12:44.000Z",
  "quota_tier": 1,
  "quota_rpm": 60,
  "quota_tpm": 100000,
  "service_tier_quota": [
    {
      "service_tier": "standard",
      "quota": {
        "rpm": 60,
        "tpm": 100000,
        "max_enqueued_tokens": null
      }
    }
  ]
}
```

### InferenceUsageRowDto

- **Type:**`object`

* **`cache_read_tokens` (required)**

  `number` — Prompt tokens served from cache

* **`day` (required)**

  `string` — UTC calendar day

* **`input_tokens` (required)**

  `number` — Uncached prompt tokens

* **`model` (required)**

  `string`

* **`output_tokens` (required)**

  `number`

* **`requests` (required)**

  `number`

**Example:**

```json
{
  "requests": 42,
  "input_tokens": 120000,
  "cache_read_tokens": 980000,
  "output_tokens": 15000,
  "day": "2026-09-16",
  "model": "kimi-k3"
}
```

### InferenceUsageTotalsDto

- **Type:**`object`

* **`cache_read_tokens` (required)**

  `number` — Prompt tokens served from cache

* **`input_tokens` (required)**

  `number` — Uncached prompt tokens

* **`output_tokens` (required)**

  `number`

* **`requests` (required)**

  `number`

**Example:**

```json
{
  "requests": 42,
  "input_tokens": 120000,
  "cache_read_tokens": 980000,
  "output_tokens": 15000
}
```

### InferenceUsageRangeDto

- **Type:**`object`

* **`end` (required)**

  `string`

* **`start` (required)**

  `string`

**Example:**

```json
{
  "start": "2026-08-17T12:00:00.000Z",
  "end": "2026-09-16T12:00:00.000Z"
}
```

### InferenceUsageResponseDto

- **Type:**`object`

* **`range` (required)**

  `object`

  - **`end` (required)**

    `string`

  - **`start` (required)**

    `string`

* **`rows` (required)**

  `array` — One row per (day, model), newest day first

  **Items:**

  - **`cache_read_tokens` (required)**

    `number` — Prompt tokens served from cache

  - **`day` (required)**

    `string` — UTC calendar day

  - **`input_tokens` (required)**

    `number` — Uncached prompt tokens

  - **`model` (required)**

    `string`

  - **`output_tokens` (required)**

    `number`

  - **`requests` (required)**

    `number`

* **`totals` (required)**

  `object`

  - **`cache_read_tokens` (required)**

    `number` — Prompt tokens served from cache

  - **`input_tokens` (required)**

    `number` — Uncached prompt tokens

  - **`output_tokens` (required)**

    `number`

  - **`requests` (required)**

    `number`

**Example:**

```json
{
  "rows": [
    {
      "requests": 42,
      "input_tokens": 120000,
      "cache_read_tokens": 980000,
      "output_tokens": 15000,
      "day": "2026-09-16",
      "model": "kimi-k3"
    }
  ],
  "totals": {
    "requests": 42,
    "input_tokens": 120000,
    "cache_read_tokens": 980000,
    "output_tokens": 15000
  },
  "range": {
    "start": "2026-08-17T12:00:00.000Z",
    "end": "2026-09-16T12:00:00.000Z"
  }
}
```

### InferenceRateLimitResponseDto

- **Type:**`object`

* **`max_enqueued_tokens` (required)**

  `integer` — Tokens that can be queued at once. Set only for the batch service tier

* **`model_code` (required)**

  `string` — The model code

* **`rpm` (required)**

  `integer` — Requests per minute. Null for the batch service tier

* **`service_tier` (required)**

  `string`, possible values: `"standard", "flex", "batch", "fast"` — Service tier the limit applies to

* **`tpm` (required)**

  `integer` — Tokens per minute. Null for the batch service tier

**Example:**

```json
{
  "model_code": "kimi-k3",
  "service_tier": "standard",
  "rpm": 60,
  "tpm": 100000,
  "max_enqueued_tokens": null
}
```

### InferenceRateLimitsResponseDto

- **Type:**`object`

* **`rate_limits` (required)**

  `array` — Limits of this project, one entry per model and service tier it may use. Other projects of the same owner have their own, separate limits

  **Items:**

  - **`max_enqueued_tokens` (required)**

    `integer` — Tokens that can be queued at once. Set only for the batch service tier

  - **`model_code` (required)**

    `string` — The model code

  - **`rpm` (required)**

    `integer` — Requests per minute. Null for the batch service tier

  - **`service_tier` (required)**

    `string`, possible values: `"standard", "flex", "batch", "fast"` — Service tier the limit applies to

  - **`tpm` (required)**

    `integer` — Tokens per minute. Null for the batch service tier

* **`tier` (required)**

  `number` — The project owner's inference tier

**Example:**

```json
{
  "tier": 1,
  "rate_limits": [
    {
      "model_code": "kimi-k3",
      "service_tier": "standard",
      "rpm": 60,
      "tpm": 100000,
      "max_enqueued_tokens": null
    }
  ]
}
```

### InferenceTierResponseDto

- **Type:**`object`

* **`rate_limits` (required)**

  `array` — Limits this tier applies to projects, one entry per model and service tier

  **Items:**

  - **`max_enqueued_tokens` (required)**

    `integer` — Tokens that can be queued at once. Set only for the batch service tier

  - **`model_code` (required)**

    `string` — The model code

  - **`rpm` (required)**

    `integer` — Requests per minute. Null for the batch service tier

  - **`service_tier` (required)**

    `string`, possible values: `"standard", "flex", "batch", "fast"` — Service tier the limit applies to

  - **`tpm` (required)**

    `integer` — Tokens per minute. Null for the batch service tier

* **`tier` (required)**

  `number` — The inference tier

**Example:**

```json
{
  "tier": 1,
  "rate_limits": [
    {
      "model_code": "kimi-k3",
      "service_tier": "standard",
      "rpm": 60,
      "tpm": 100000,
      "max_enqueued_tokens": null
    }
  ]
}
```

### InferenceSubscriptionResponseDto

- **Type:**`object`

* **`created_at` (required)**

  `string`, format: `date-time`

* **`model_code` (required)**

  `string`

* **`project_id` (required)**

  `string`, format: `uuid`

* **`quota_tier` (required)**

  `number` — The project owner's inference tier when subscribing

* **`rpm` (required)**

  `integer` — Requests per minute currently applied to the project for this model and service tier. Overrides are taken into account.

* **`service_tier` (required)**

  `string`, possible values: `"standard", "flex", "batch", "fast"`

* **`tpm` (required)**

  `integer` — Tokens per minute currently applied to the project for this model and service tier. Overrides are taken into account.

* **`updated_at` (required)**

  `string`, format: `date-time`

**Example:**

```json
{
  "project_id": "",
  "model_code": "kimi-k3",
  "service_tier": "standard",
  "quota_tier": 1,
  "rpm": 60,
  "tpm": 100000,
  "created_at": "",
  "updated_at": ""
}
```

### InferenceSuspendReason

- **Type:**`string`

Why inference was suspended. `by_admin` means Verda suspended it by hand. Null while active

**Example:**

### InferenceTenantStatusResponseDto

- **Type:**`object`

* **`has_minimum_balance` (required)**

  `boolean` — Whether the project balance, including its credit limit, reaches the minimum needed to subscribe to inference models. Subscribing without it answers 402; existing subscriptions keep working

* **`is_manual_suspend` (required)**

  `boolean` — Whether Verda suspended inference by hand. False while active and when inference was suspended automatically

* **`public_comment` (required)**

  `string` — Explanation shown to the project members when Verda suspended inference by hand. Null otherwise and when none is given

* **`status` (required)**

  `string`, possible values: `"active", "suspended"` — Whether the project can use inference. While suspended, inference requests are refused and the project cannot subscribe; its subscriptions are kept

* **`suspend_reason` (required)**

  `object` — Why inference was suspended. \`by\_admin\` means Verda suspended it by hand. Null while active

**Example:**

```json
{
  "status": "active",
  "is_manual_suspend": true,
  "suspend_reason": "insufficient_balance",
  "public_comment": "Continuous misuse of inference",
  "has_minimum_balance": true
}
```

### InferenceApiKeyResponseDto

- **Type:**`object`

* **`created_at` (required)**

  `string` — When the key was created

* **`id` (required)**

  `string` — ID of the inference API key

* **`label` (required)**

  `string` — Name of the key

* **`masked_key` (required)**

  `string` — The key with all but its first and last characters hidden

**Example:**

```json
{
  "id": "",
  "label": "",
  "masked_key": "dcs_abcd...wxyz",
  "created_at": ""
}
```

### CreateInferenceApiKeyDto

- **Type:**`object`

* **`label` (required)**

  `string` — Name of the key, shown when listing keys

**Example:**

```json
{
  "label": "my-agent"
}
```

### CreatedInferenceApiKeyResponseDto

- **Type:**`object`

* **`created_at` (required)**

  `string` — When the key was created

* **`id` (required)**

  `string` — ID of the inference API key

* **`key` (required)**

  `string` — The key to send as \`Authorization: Bearer \<key>\` in inference requests. It is returned only once and cannot be retrieved later.

* **`label` (required)**

  `string` — Name of the key

* **`masked_key` (required)**

  `string` — The key with all but its first and last characters hidden

**Example:**

```json
{
  "id": "",
  "label": "",
  "masked_key": "dcs_abcd...wxyz",
  "created_at": "",
  "key": "dcs_..."
}
```

### CreatePrivateNetworkDto

- **Type:**`object`

* **`name` (required)**

  `string` — Private network name (unique within the project). The network is global — its subnets are per-location.

* **`is_default`**

  `boolean`, default: `false`

* **`mode`**

  `string`, possible values: `"auto", "custom"`, default: `"custom"`

**Example:**

```json
{
  "name": "prod-net",
  "mode": "custom",
  "is_default": false
}
```

### PrivateNetworkResponseDto

- **Type:**`object`

* **`created_at` (required)**

  `string`, format: `date-time`

* **`created_by_user_id` (required)**

  `string` — Who created the network

* **`id` (required)**

  `string`

* **`is_default` (required)**

  `boolean` — The network a deploy attaches to when it names neither \`network\` nor \`subnet\`

* **`mode` (required)**

  `string`, possible values: `"auto", "custom"` — \`auto\`: subnets are created per location on first use. \`custom\`: you create them.

* **`name` (required)**

  `string`

**Example:**

```json
{
  "id": "pn_d90ky5tk",
  "name": "prod-net",
  "mode": "auto",
  "is_default": true,
  "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "created_at": ""
}
```

### LocationSummaryResponseDto

- **Type:**`object`

* **`code` (required)**

  `string` — Datacenter location code

* **`country_code` (required)**

  `string` — Country code

* **`name` (required)**

  `string` — Location name

**Example:**

```json
{
  "code": "FIN-01",
  "name": "Finland 1",
  "country_code": "FI"
}
```

### PrivateNetworkWorkloadResponseDto

- **Type:**`object`

* **`cluster_id` (required)**

  `string` — The cluster a \`cluster\_node\` belongs to; null for an instance

* **`created_at` (required)**

  `string`, format: `date-time`

* **`created_by_user_id` (required)**

  `object`

* **`hostname` (required)**

  `string`

* **`id` (required)**

  `string` — The instance id; for a \`cluster\_node\`, the node id as \`worker\_nodes\[].id\` of the cluster reports it

* **`kind` (required)**

  `string`, possible values: `"instance", "cluster_node"`

* **`location` (required)**

  `object` — Datacenter it runs in — the subnet's

* **`model` (required)**

  `object` — For a \`cluster\_node\`, its cluster's

* **`private_ip` (required)**

  `string` — Address on the private network

* **`public_ip` (required)**

  `object` — Public address, null when it has none

* **`status` (required)**

  `string`, possible values: `"running", "provisioning", "offline", "discontinued", "unknown", "ordered", "notfound", "new", "error", "deleting", "validating", "no_capacity", "installation_failed"`

* **`subnet_id` (required)**

  `string` — Subnet it draws its address from

* **`template` (required)**

  `object` — For a \`cluster\_node\`, its cluster's

**Example:**

```json
{
  "id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "kind": "instance",
  "cluster_id": "b0c1b7e4-6b0f-4f0e-9d53-0c4c1d2b7a11",
  "subnet_id": "sn_82gp8jck",
  "location": {
    "code": "FIN-01",
    "name": "Finland 1",
    "country_code": "FI"
  },
  "hostname": "hazy-star-swims-fin-01",
  "status": "running",
  "model": {
    "code": "L40S",
    "name": "NVIDIA L40S",
    "category": "GPU",
    "manufacturer": "NVIDIA",
    "cluster_model_code": null
  },
  "template": {
    "instance_type": "CPU.4V",
    "cpu_cores": 4,
    "cpu_model": "AMD Turin",
    "gpu_number": 0,
    "gpu_vram_gb": 0,
    "ram_gb": 22
  },
  "private_ip": "10.0.0.5",
  "public_ip": "203.0.113.5",
  "created_at": "",
  "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef"
}
```

### UpdatePrivateNetworkDto

- **Type:**`object`

* **`is_default`**

  `boolean` — The network a deploy attaches to when it names neither \`network\` nor \`subnet\`

* **`name`**

  `string` — Private network name (unique within the project)

**Example:**

```json
{
  "name": "prod-net",
  "is_default": true
}
```

### CreateSubnetDto

- **Type:**`object`

* **`cidr` (required)**

  `string` — IPv4 CIDR the workload overlay IPs are allocated from

* **`location_code` (required)**

  `string` — Datacenter location code this subnet lives in

* **`name` (required)**

  `string`

* **`is_default`**

  `boolean` — If true, this subnet is the default subnet in its datacenter. A datacenter can have only one default subnet. When omitted, this subnet is the default if no other subnet is.

**Example:**

```json
{
  "location_code": "FIN-01",
  "name": "workers",
  "cidr": "10.0.0.0/24",
  "is_default": true
}
```

### AttachedInstanceResponseDto

- **Type:**`object`

* **`hostname` (required)**

  `string`

* **`id` (required)**

  `string`

* **`private_ip` (required)**

  `string` — Address on the private network

* **`public_ip` (required)**

  `object` — Public address, null when the instance has none

* **`status` (required)**

  `string`, possible values: `"running", "provisioning", "offline", "discontinued", "unknown", "ordered", "notfound", "new", "error", "deleting", "validating", "no_capacity", "installation_failed"` — The instance's lifecycle status

**Example:**

```json
{
  "id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "hostname": "hazy-star-swims-fin-01",
  "private_ip": "10.0.0.5",
  "public_ip": "203.0.113.5",
  "status": "running"
}
```

### SubnetResponseDto

- **Type:**`object`

* **`cidr` (required)**

  `string`

* **`created_at` (required)**

  `string`, format: `date-time`

* **`created_by_user_id` (required)**

  `string` — Who created the subnet

* **`default_route_instance` (required)**

  `object` — Instance carrying this subnet’s internet traffic; null when it has no default route

  **All of:**

  - **`hostname` (required)**

    `string`

  - **`id` (required)**

    `string`

  - **`private_ip` (required)**

    `string` — Address on the private network

  - **`public_ip` (required)**

    `object` — Public address, null when the instance has none

  - **`status` (required)**

    `string`, possible values: `"running", "provisioning", "offline", "discontinued", "unknown", "ordered", "notfound", "new", "error", "deleting", "validating", "no_capacity", "installation_failed"` — The instance's lifecycle status

* **`id` (required)**

  `string`

* **`is_default` (required)**

  `boolean` — The subnet a deploy takes when it names this network but no subnet, in this datacenter

* **`location` (required)**

  `object` — Datacenter this subnet lives in

* **`name` (required)**

  `string`

* **`total_ip_count` (required)**

  `number` — Addresses this subnet can hand out in total

* **`used_ip_count` (required)**

  `number` — Addresses in this subnet currently held by an instance or a cluster node

**Example:**

```json
{
  "id": "sn_82gp8jck",
  "location": {
    "code": "FIN-01",
    "name": "Finland 1",
    "country_code": "FI"
  },
  "name": "workers",
  "cidr": "10.0.0.0/24",
  "is_default": true,
  "used_ip_count": 3,
  "total_ip_count": 254,
  "default_route_instance": {
    "id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
    "hostname": "hazy-star-swims-fin-01",
    "private_ip": "10.0.0.5",
    "public_ip": "203.0.113.5",
    "status": "running"
  },
  "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "created_at": ""
}
```

### UpdateSubnetDto

- **Type:**`object`

* **`is_default`**

  `boolean` — Default subnet for this datacenter

* **`name`**

  `string`

**Example:**

```json
{
  "name": "workers",
  "is_default": true
}
```

### CreateRouteDto

- **Type:**`object`

* **`destination` (required)**

  `string` — Where this traffic is going. Only \`0.0.0.0/0\` (the internet) is supported for now.

* **`instance_id` (required)**

  `string` — Instance to route the traffic through. It must be in the subnet's datacenter and have a public IP.

**Example:**

```json
{
  "destination": "0.0.0.0/0",
  "instance_id": ""
}
```

### RouteResponseDto

- **Type:**`object`

* **`created_at` (required)**

  `string`, format: `date-time`

* **`created_by_user_id` (required)**

  `string`

* **`destination` (required)**

  `string` — Where this traffic is going

* **`id` (required)**

  `string`

* **`instance` (required)**

  `object` — The instance the traffic goes through

  **All of:**

  - **`hostname` (required)**

    `string`

  - **`id` (required)**

    `string`

  - **`private_ip` (required)**

    `string` — Address on the private network

  - **`public_ip` (required)**

    `object` — Public address, null when the instance has none

  - **`status` (required)**

    `string`, possible values: `"running", "provisioning", "offline", "discontinued", "unknown", "ordered", "notfound", "new", "error", "deleting", "validating", "no_capacity", "installation_failed"` — The instance's lifecycle status

* **`location` (required)**

  `object` — Datacenter this route applies in — the subnet's

* **`subnet_id` (required)**

  `string` — Subnet whose traffic this route applies to

**Example:**

```json
{
  "id": "rt_82gp8jck",
  "subnet_id": "sn_82gp8jck",
  "location": {
    "code": "FIN-01",
    "name": "Finland 1",
    "country_code": "FI"
  },
  "instance": {
    "id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
    "hostname": "hazy-star-swims-fin-01",
    "private_ip": "10.0.0.5",
    "public_ip": "203.0.113.5",
    "status": "running"
  },
  "destination": "0.0.0.0/0",
  "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "created_at": ""
}
```

### CreatePrivateNetworkAddressMappingDto

- **Type:**`object`

* **`location_code` (required)**

  `string`

* **`service` (required)**

  `string`

* **`source_cidr` (required)**

  `string`

* **`source_private_network_id` (required)**

  `string`

* **`target_cidr` (required)**

  `string`

* **`target_private_network_id` (required)**

  `string`

**Example:**

```json
{
  "service": "mk8s",
  "location_code": "FIN-01",
  "source_private_network_id": "pn_4hs96f02",
  "source_cidr": "10.0.1.0/24",
  "target_private_network_id": "pn_d90ky5tk",
  "target_cidr": "10.100.1.0/24"
}
```

### PrivateNetworkAddressMappingResponseDto

- **Type:**`object`

* **`created_at` (required)**

  `string`, format: `date-time`

* **`id` (required)**

  `string`

* **`location` (required)**

  `object` — Datacenter this mapping applies in

* **`service` (required)**

  `string`

* **`source_cidr` (required)**

  `string` — Original IPv4 prefix in the source network

* **`source_private_network_id` (required)**

  `string` — Network containing the original addresses

* **`target_cidr` (required)**

  `string` — IPv4 prefix representing the source addresses in the target network

* **`target_private_network_id` (required)**

  `string` — Network in which the mapped addresses are reachable

**Example:**

```json
{
  "id": "am_rh9sph53",
  "service": "mk8s",
  "location": {
    "code": "FIN-01",
    "name": "Finland 1",
    "country_code": "FI"
  },
  "source_private_network_id": "pn_4hs96f02",
  "source_cidr": "10.0.1.0/24",
  "target_private_network_id": "pn_d90ky5tk",
  "target_cidr": "10.100.1.0/24",
  "created_at": ""
}
```

### CreatePrivateNetworkEndpointBindingDto

- **Type:**`object`

* **`endpoint_ip` (required)**

  `string` — IPv4 address clients dial

* **`service` (required)**

  `string`

* **`source_private_network_id` (required)**

  `string`

* **`target_workload_id` (required)**

  `string` — Target workload; determines the location and target network

**Example:**

```json
{
  "service": "mk8s",
  "source_private_network_id": "pn_4hs96f02",
  "endpoint_ip": "1.2.3.4",
  "target_workload_id": "11111111-1111-1111-1111-111111111111"
}
```

### PrivateNetworkEndpointBindingResponseDto

- **Type:**`object`

* **`created_at` (required)**

  `string`, format: `date-time`

* **`endpoint_id` (required)**

  `string`

* **`endpoint_ip` (required)**

  `string` — IPv4 address clients dial

* **`id` (required)**

  `string`

* **`location` (required)**

  `object` — Datacenter containing the target workload

* **`service` (required)**

  `string`

* **`source_private_network_id` (required)**

  `string` — Network authorized to use the endpoint

* **`target_kind` (required)**

  `string`, possible values: `"workload"`

* **`target_overlay_ip` (required)**

  `string` — Target workload overlay IPv4 address

* **`target_private_network_id` (required)**

  `string` — Network containing the target workload

* **`target_workload_id` (required)**

  `string`

**Example:**

```json
{
  "id": "epb_4hs96f02",
  "endpoint_id": "ep_d90ky5tk",
  "service": "mk8s",
  "source_private_network_id": "pn_4hs96f02",
  "endpoint_ip": "1.2.3.4",
  "target_kind": "workload",
  "target_workload_id": "11111111-1111-1111-1111-111111111111",
  "target_private_network_id": "pn_d90ky5tk",
  "target_overlay_ip": "10.0.2.2",
  "location": {
    "code": "FIN-01",
    "name": "Finland 1",
    "country_code": "FI"
  },
  "created_at": ""
}
```

### MovePrivateNetworkWorkloadDto

- **Type:**`object`

* **`server_name` (required)**

  `string` — Host the VM moves to

**Example:**

```json
{
  "server_name": "a100-40s-001"
}
```

### PrivateNetworkWorkloadPlacementResponseDto

- **Type:**`object`

* **`id` (required)**

  `string` — The VM id: the instance or cluster node id

* **`server_name` (required)**

  `string`

* **`vf_index` (required)**

  `number` — VF index on the host

**Example:**

```json
{
  "id": "9f1c0f5e-2b6a-4f6d-9a3f-7c2e2b8d4a11",
  "server_name": "a100-40s-001",
  "vf_index": 0
}
```

### GetAccessTokenDto

- **Type:**`object`

* **`client_id` (required)**

  `string`

* **`client_secret` (required)**

  `string`

* **`grant_type` (required)**

  `string`, possible values: `"client_credentials", "refresh_token"`

**Example:**

```json
{
  "grant_type": "client_credentials",
  "client_id": "6a51jsgnISg6JOyE7wYZh",
  "client_secret": "TvSBFujsqloJb4Jbcezths1OPK9my3zodM3zot9Fn5"
}
```

### RefreshAccessTokenPublicApiDto

- **Type:**`object`

* **`grant_type` (required)**

  `string`, possible values: `"client_credentials", "refresh_token"`

* **`refresh_token` (required)**

  `string`

**Example:**

```json
{
  "grant_type": "refresh_token",
  "refresh_token": "OU4O2BwA690cKg2OfGS8pgIfGSTD2vJ..."
}
```

### GetAccessTokenResponseDto

- **Type:**`object`

* **`access_token` (required)**

  `string` — Access token value

* **`expires_in` (required)**

  `number` — Token expiration time in seconds

* **`refresh_token` (required)**

  `string` — Refresh token value

* **`scope` (required)**

  `string` — Access scope

* **`token_type` (required)**

  `string` — Token type

**Example:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiI...",
  "token_type": "Bearer",
  "expires_in": 3600,
  "refresh_token": "OU4O2BwA690cKg2OfGS8pgIfGSTD2vJ...",
  "scope": "cloud-api-v1"
}
```

### PublicApiErrorResponseDto

- **Type:**`object`

* **`code` (required)**

  `string`, possible values: `"invalid_request", "unauthorized_request", "insufficient_funds", "forbidden_action", "not_found", "conflict", "payload_too_large", "server_error", "bad_gateway", "service_unavailable", "gateway_timeout"`

* **`message` (required)**

  `string` — Error message

**Example:**

```json
{
  "code": "invalid_request",
  "message": ""
}
```

### BalanceResponseDto

- **Type:**`object`

* **`amount` (required)**

  `number` — Project balance

* **`currency` (required)**

  `string`, possible values: `"usd", "eur"`, default: `"usd"` — Currency type

**Example:**

```json
{
  "amount": 1000,
  "currency": "usd"
}
```

### Os

- **Type:**`object`

* **`category` (required)**

  `string` — Image category

* **`details` (required)**

  `array` — Image details

  **Items:**

  `string`

* **`id` (required)**

  `string` — Image id

* **`image_type` (required)**

  `string` — Image type

* **`is_cluster` (required)**

  `boolean` — Is cluster

* **`is_default` (required)**

  `boolean` — Is default image

* **`name` (required)**

  `string` — Image name

**Example:**

```json
{
  "id": "86942dfe-416e-4621-a73b-89ba65de4ced",
  "image_type": "ubuntu-24.04",
  "name": "Ubuntu 24.04",
  "is_default": false,
  "details": [
    "Ubuntu 24.04",
    "Minimal Image"
  ],
  "category": "ubuntu",
  "is_cluster": false
}
```

### AuditLogResponseDto

- **Type:**`object`

* **`data` (required)**

  `object` — The data of the event, varies for different object types. For the subject of the event, the corresponding object is embedded; other related objects are referenced by ID.

* **`id` (required)**

  `string`

* **`source` (required)**

  `string`

* **`specversion` (required)**

  `string` — The version of the CloudEvents specification that the event uses.

* **`subject` (required)**

  `string` — This identifies the subject of the event in the context of the event producer. Typically it is ID of the object that the event is related to.

* **`time` (required)**

  `string` — The time the event occurred.

* **`type` (required)**

  `string` — The type of event that occurred, as \`com.verda.api.\<producer>.\<object\_type>.\<action>.v1\`.

**Example:**

```json
{
  "specversion": "1.0",
  "id": "log_033FNaNcc0AtphhH71DLBW",
  "source": "https://api.verda.com/project/d6e7f8a9-b0c1-2345-defa-456789012345",
  "type": "com.verda.api.cloud.compute.create.v1",
  "subject": "7bdb4161-c7d2-478c-9850-05719adc8381",
  "time": "2026-03-17T14:15:52.872Z",
  "data": {
    "location_code": "FIN-01",
    "request_origin": "console-11.17.0",
    "actor_id": "5bbb59cb-fced-44a4-85c6-5005e7480a8f",
    "compute": {
      "id": "7bdb4161-c7d2-478c-9850-05719adc8381",
      "hostname": "tiny-tree-unfolds-fin-01",
      "instance_type": "CPU.4V.16G",
      "is_cluster": false,
      "ip": "1.1.1.1",
      "os_volume_id": "a6e77869-5012-42c0-b98e-792b4ba2cad9",
      "location_code": "FIN-01"
    }
  }
}
```

### GetAuditLogResponseListDto

- **Type:**`object`

* **`data` (required)**

  `array` — List of audit log events

  **Items:**

  - **`data` (required)**

    `object` — The data of the event, varies for different object types. For the subject of the event, the corresponding object is embedded; other related objects are referenced by ID.

  - **`id` (required)**

    `string`

  - **`source` (required)**

    `string`

  - **`specversion` (required)**

    `string` — The version of the CloudEvents specification that the event uses.

  - **`subject` (required)**

    `string` — This identifies the subject of the event in the context of the event producer. Typically it is ID of the object that the event is related to.

  - **`time` (required)**

    `string` — The time the event occurred.

  - **`type` (required)**

    `string` — The type of event that occurred, as \`com.verda.api.\<producer>.\<object\_type>.\<action>.v1\`.

* **`cursor`**

  `string` — Cursor for next page, if there are more results

**Example:**

```json
{
  "data": [
    {
      "specversion": "1.0",
      "id": "log_033FNaNcc0AtphhH71DLBW",
      "source": "https://api.verda.com/project/d6e7f8a9-b0c1-2345-defa-456789012345",
      "type": "com.verda.api.cloud.compute.create.v1",
      "subject": "7bdb4161-c7d2-478c-9850-05719adc8381",
      "time": "2026-03-17T14:15:52.872Z",
      "data": {
        "location_code": "FIN-01",
        "request_origin": "console-11.17.0",
        "actor_id": "5bbb59cb-fced-44a4-85c6-5005e7480a8f",
        "compute": {
          "id": "7bdb4161-c7d2-478c-9850-05719adc8381",
          "hostname": "tiny-tree-unfolds-fin-01",
          "instance_type": "CPU.4V.16G",
          "is_cluster": false,
          "ip": "1.1.1.1",
          "os_volume_id": "a6e77869-5012-42c0-b98e-792b4ba2cad9",
          "location_code": "FIN-01"
        }
      }
    }
  ],
  "cursor": "log_033FNaNcc0AtphhH71DLBW"
}
```

### DownloadAuditLogParamsDto

- **Type:**`object`

* **`action`**

  `string`, possible values: `"other", "create", "start", "start_complete", "shutdown_complete", "shutdown", "delete", "delete_complete", "attach", "attach_complete", "detach", "detach_complete", "clone", "resize", "rename", "transfer", "trash", "trash_complete", "restore", "cancel", "provisioning", "running", "configure_spot", "authenticate", "expire", "accept", "update_role", "revoke", "login", "logout", "login_failed", "auth_mfa_enable", "auth_mfa_disable", "auth_mfa_challenge", "auth_mfa_verify", "password_reset", "complete", "redeem", "suspend", "unsuspend", "approve", "decline", "update", "rotate_secret", "disable", "enable", "restart", "pause", "resume", "download_kubeconfig"` — Filter by action type

* **`end_date`**

  `string` — Return events created at or before this timestamp. Cannot be before the start date.

* **`object_type`**

  `string`, possible values: `"compute", "volume", "ssh_key", "invite", "user", "member", "cloud_api_credential", "object_storage_bucket", "object_storage_key_pair", "custom_image", "startup_script", "topup", "coupon", "bank_transfer", "bank_transfer_account", "balance", "other", "object_storage", "quota_request", "webhook", "auto_top_up", "inference", "private_network", "private_network_subnet", "private_network_route"` — Filter by object type

* **`start_date`**

  `string` — Return events created at or after this timestamp. Cannot be earlier than 90 days ago. Default is 90 days ago.

**Example:**

```json
{
  "action": "other",
  "object_type": "compute",
  "start_date": "2026-01-01T00:00:00.000Z",
  "end_date": ""
}
```

### DownloadAuditLogResponseDto

- **Type:**`object`

* **`expires_at` (required)**

  `string` — ISO timestamp after which the download URL expires.

* **`url` (required)**

  `string` — Pre-signed URL to download the exported audit log JSON file. Short-lived; request a new export once it expires.

**Example:**

```json
{
  "url": "https://object.storage.com/project-id/audit-log-20260317-141552-uuid.json?X-Amz-Signature=...",
  "expires_at": "2026-03-17T14:30:52.872Z"
}
```

### ActivityVolumeDto

- **Type:**`object`

* **`created_at` (required)**

  `string`

* **`gb` (required)**

  `number`

* **`id` (required)**

  `string`

* **`is_shared_fs` (required)**

  `boolean`

* **`location_code` (required)**

  `string`

* **`name` (required)**

  `string`

* **`template_type` (required)**

  `string`, possible values: `"HDD", "NVMe", "HDD_Shared", "NVMe_Shared", "NVMe_Local_Storage", "NVMe_Shared_Cluster", "NVMe_OS_Cluster"`

**Example:**

```json
{
  "id": "94a0c60b-ff13-41f1-9cfe-c3094904c07f",
  "name": "volume-1",
  "created_at": "2026-03-17T14:15:52.872Z",
  "gb": 100,
  "is_shared_fs": false,
  "template_type": "NVMe",
  "location_code": "FIN-01"
}
```

### ActivityComputeDto

- **Type:**`object`

* **`compute_type` (required)**

  `string`

* **`hostname` (required)**

  `string`

* **`id` (required)**

  `string`

* **`is_cluster` (required)**

  `boolean`

* **`ip`**

  `object`

* **`location_code`**

  `object`

* **`os_volume_id`**

  `object`

**Example:**

```json
{
  "id": "1251ff01-e48d-44f9-84a8-7c9d1ba34521",
  "hostname": "example-fin-01",
  "compute_type": "4A100.88V",
  "is_cluster": false,
  "ip": "1.2.3.4",
  "os_volume_id": "a5c78eed-f116-47cd-a35d-1225e30840fd",
  "location_code": "FIN-01"
}
```

### GetActivityJournalResponseDto

- **Type:**`object`

* **`action_code` (required)**

  `string`, possible values: `"create", "start", "start:complete", "shutdown:complete", "shutdown", "delete", "delete:complete", "attach", "attach:complete", "detach", "detach:complete", "clone", "resize", "rename", "restore", "transfer", "trash", "trash:complete", "configure_spot", "cancel", "provisioning", "running", "installation:failed", "validating", "deleting", "error"` — Action that was performed on the object.

* **`id` (required)**

  `string` — Event ID, unique within the project. Please note that it is not UUID but a combined string to identify the event.

* **`location_code` (required)**

  `string` — Datacenter location code where the event happened or this object is located.

* **`object_id` (required)**

  `string` — ID of the object that the event is related to.

* **`object_type` (required)**

  `string`, possible values: `"compute", "volume"` — Object type that the event is related to.

* **`project_id` (required)**

  `string` — ID of the project that the event is related to.

* **`timestamp` (required)**

  `string` — When the event happened.

* **`actor_email`**

  `object` — Email of the actor that performed the action.

* **`actor_id`**

  `object` — ID of the actor that performed the action. For some actions, such as spot discontinue, the actor is not available and assumed to be system.

* **`compute`**

  `object` — Detailed compute object, if the object type is a compute.

* **`error_message`**

  `string` — For error events, the error message

* **`parent_id`**

  `string` — For some events, for example attach volume during instance provisioning, the ID of the parent event.

* **`properties`**

  `object` — Additional properties of the event.

* **`request_ip`**

  `string` — IP address of the request that caused the event.

* **`request_origin`**

  `string` — Origin of the request that caused the event. For example, public API, Console UI, or undefined for the internal system.

* **`service`**

  `string` — For some events, the internal service that caused the event.

* **`source_compute`**

  `object` — Associated source compute object

  **All of:**

  - **`compute_type` (required)**

    `string`

  - **`hostname` (required)**

    `string`

  - **`id` (required)**

    `string`

  - **`is_cluster` (required)**

    `boolean`

  - **`ip`**

    `object`

  - **`location_code`**

    `object`

  - **`os_volume_id`**

    `object`

* **`source_compute_id`**

  `string` — For some events, the ID of the source compute.

* **`source_volume`**

  `object` — Associated source volume object

  **All of:**

  - **`created_at` (required)**

    `string`

  - **`gb` (required)**

    `number`

  - **`id` (required)**

    `string`

  - **`is_shared_fs` (required)**

    `boolean`

  - **`location_code` (required)**

    `string`

  - **`name` (required)**

    `string`

  - **`template_type` (required)**

    `string`, possible values: `"HDD", "NVMe", "HDD_Shared", "NVMe_Shared", "NVMe_Local_Storage", "NVMe_Shared_Cluster", "NVMe_OS_Cluster"`

* **`source_volume_id`**

  `string` — For some events, the ID of the source volume.

* **`target_compute`**

  `object` — Associated target compute object

  **All of:**

  - **`compute_type` (required)**

    `string`

  - **`hostname` (required)**

    `string`

  - **`id` (required)**

    `string`

  - **`is_cluster` (required)**

    `boolean`

  - **`ip`**

    `object`

  - **`location_code`**

    `object`

  - **`os_volume_id`**

    `object`

* **`target_compute_id`**

  `string` — For some events, the ID of the target compute.

* **`target_location_code`**

  `string` — For cross-datacenter events, the location code of the target location.

* **`target_volume`**

  `object` — Associated target volume object

  **All of:**

  - **`created_at` (required)**

    `string`

  - **`gb` (required)**

    `number`

  - **`id` (required)**

    `string`

  - **`is_shared_fs` (required)**

    `boolean`

  - **`location_code` (required)**

    `string`

  - **`name` (required)**

    `string`

  - **`template_type` (required)**

    `string`, possible values: `"HDD", "NVMe", "HDD_Shared", "NVMe_Shared", "NVMe_Local_Storage", "NVMe_Shared_Cluster", "NVMe_OS_Cluster"`

* **`target_volume_id`**

  `string` — For some events, the ID of the target volume.

* **`volume`**

  `object` — Associated volume object, if the object is a volume.

**Example:**

```json
{
  "id": "instance-log-123",
  "object_id": "a3c67625-b433-4ca0-bfb9-4d744cc2e7e7",
  "object_type": "compute",
  "action_code": "start",
  "actor_id": "06033361-ccd4-47de-aa69-ad8a40293d16",
  "actor_email": "user@datacrunch.io",
  "project_id": "54363b9d-16f3-4f14-a3d3-1fddc15f2307",
  "timestamp": "2026-03-17T14:15:52.872Z",
  "location_code": "FIN-01",
  "request_origin": "public-api-v1",
  "request_ip": "127.0.0.1",
  "error_message": "GPU_QUOTA_EXCEEDED",
  "parent_id": "compute-log-123",
  "service": "VolumeProvider",
  "target_location_code": "ICE-01",
  "volume": {
    "id": "94a0c60b-ff13-41f1-9cfe-c3094904c07f",
    "name": "volume-1",
    "created_at": "2026-03-17T14:15:52.872Z",
    "gb": 100,
    "is_shared_fs": false,
    "template_type": "NVMe",
    "location_code": "FIN-01"
  },
  "compute": {
    "id": "1251ff01-e48d-44f9-84a8-7c9d1ba34521",
    "hostname": "example-fin-01",
    "compute_type": "4A100.88V",
    "is_cluster": false,
    "ip": "1.2.3.4",
    "os_volume_id": "a5c78eed-f116-47cd-a35d-1225e30840fd",
    "location_code": "FIN-01"
  },
  "target_volume_id": "93aaf91a-0835-4f01-b841-e2663ee38a8c",
  "target_volume": {
    "id": "94a0c60b-ff13-41f1-9cfe-c3094904c07f",
    "name": "volume-1",
    "created_at": "2026-03-17T14:15:52.872Z",
    "gb": 100,
    "is_shared_fs": false,
    "template_type": "NVMe",
    "location_code": "FIN-01"
  },
  "target_compute_id": "05d6b832-176c-4a53-b9bf-07e7f39b25d8",
  "target_compute": {
    "id": "1251ff01-e48d-44f9-84a8-7c9d1ba34521",
    "hostname": "example-fin-01",
    "compute_type": "4A100.88V",
    "is_cluster": false,
    "ip": "1.2.3.4",
    "os_volume_id": "a5c78eed-f116-47cd-a35d-1225e30840fd",
    "location_code": "FIN-01"
  },
  "source_volume_id": "84eabb7c-6a06-4e53-a3c6-3696888be4fc",
  "source_volume": {
    "id": "94a0c60b-ff13-41f1-9cfe-c3094904c07f",
    "name": "volume-1",
    "created_at": "2026-03-17T14:15:52.872Z",
    "gb": 100,
    "is_shared_fs": false,
    "template_type": "NVMe",
    "location_code": "FIN-01"
  },
  "source_compute_id": "b8006a1e-95a5-47f4-8a7d-3fe64930231d",
  "source_compute": {
    "id": "1251ff01-e48d-44f9-84a8-7c9d1ba34521",
    "hostname": "example-fin-01",
    "compute_type": "4A100.88V",
    "is_cluster": false,
    "ip": "1.2.3.4",
    "os_volume_id": "a5c78eed-f116-47cd-a35d-1225e30840fd",
    "location_code": "FIN-01"
  },
  "properties": {
    "delete_reason": "evicted_by_on_demand"
  }
}
```

### TagResponseDto

- **Type:**`object`

* **`id` (required)**

  `string`

* **`key` (required)**

  `string`

* **`value` (required)**

  `string` — Empty string for a freeform tag

**Example:**

```json
{
  "id": "tag_0aB1cD2eF3gH4iJ5kL6mN7",
  "key": "environment",
  "value": "production"
}
```

### GetVolumePublicResponseDto

- **Type:**`object`

* **`base_hourly_cost` (required)**

  `number` — Volume base hourly cost

* **`contract` (required)**

  `string` — Volume contract type

* **`create_directory_command` (required)**

  `object` — Create directory command

* **`created_at` (required)**

  `string` — Volume creation date

* **`currency` (required)**

  `string`, possible values: `"usd", "eur"` — Volume currency

* **`filesystem_to_fstab_command` (required)**

  `object` — Filesystem to fstab command

* **`id` (required)**

  `string` — Volume ID

* **`instance_id` (required)**

  `object` — Instance ID

* **`instances` (required)**

  `array` — Instance info the volume is attached to

  **Items:**

  `string`

* **`is_os_volume` (required)**

  `boolean` — Is OS volume

* **`location` (required)**

  `string` — Volume location

* **`long_term` (required)**

  `object` — Long term contract details

* **`monthly_price` (required)**

  `number` — Volume monthly price

* **`mount_command` (required)**

  `object` — Mount command

* **`name` (required)**

  `string` — Volume name

* **`pseudo_path` (required)**

  `object` — Volume pseudo path. Unique identifier for your filesystem

* **`size` (required)**

  `number` — Volume size in GB

* **`ssh_key_ids` (required)**

  `array` — Array of SSH key IDs that are linked to the volume if it is an OS volume

  **Items:**

  `string`

* **`status` (required)**

  `string`, possible values: `"ordered", "attached", "attaching", "detached", "deleted", "cloning", "detaching", "deleting", "restoring", "created", "exported", "canceled", "canceling"` — Volume status

* **`tags` (required)**

  `array`

  **Items:**

  - **`id` (required)**

    `string`

  - **`key` (required)**

    `string`

  - **`value` (required)**

    `string` — Empty string for a freeform tag

* **`target` (required)**

  `object` — Volume target

* **`type` (required)**

  `string`, possible values: `"HDD", "NVMe", "HDD_Shared", "NVMe_Shared", "NVMe_Local_Storage", "NVMe_Shared_Cluster", "NVMe_OS_Cluster"` — Volume type

* **`created_by_user_id`**

  `object`

**Example:**

```json
{
  "id": "125a018e-309f-462e-99fd-fa98b771ff1a",
  "instance_id": "f0c9d7e8-6036-4fda-826c-5bf3281d3548",
  "instances": [
    {
      "id": "f0c9d7e8-6036-4fda-826c-5bf3281d3548",
      "auto_rental_extension": null,
      "ip": "123.123.123.123",
      "instance_type": "4A100.88V",
      "status": "running",
      "os_volume_id": "a14d4778-ccbc-4f5a-84e4-78739f27f9f1",
      "hostname": "hazy-star-swims-fin-01",
      "instance_template": {
        "instance_type": "4A100.88V",
        "cpu_cores": 128,
        "gpu_number": 4,
        "gpu_vram_gb": 80,
        "ram_gb": 512
      },
      "instance_model": {
        "code": "A100_80G",
        "manufacturer": "NVIDIA",
        "category": "GPU",
        "cluster_model_code": null
      }
    }
  ],
  "name": "OS-NVMe-84Ca37Jf",
  "created_at": "2024-07-08T19:19:54.247Z",
  "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "status": "attached",
  "size": 100,
  "is_os_volume": true,
  "target": "vda",
  "type": "NVMe",
  "location": "FIN-01",
  "ssh_key_ids": [
    "68a609ec-ce7d-45b2-9fc5-1b8b2f3f6db2"
  ],
  "pseudo_path": "volume-84Ca37Jf",
  "create_directory_command": "mkdir -p /mnt/volume",
  "mount_command": "mount -t nfs -o nconnect=16 nfs.fin-01.datacrunch.io:volume-88eb67d0 /mnt/volume",
  "filesystem_to_fstab_command": "grep -qxF 'nfs.fin-01.datacrunch.io:volume-88eb67d0 /mnt/volume nfs defaults 0 0' /etc/fstab || echo 'nfs.fin-01.datacrunch.io:volume-88eb67d0 /mnt/volume nfs defaults 0 0' | sudo tee -a /etc/fstab",
  "contract": "LONG_TERM",
  "base_hourly_cost": 0.0273972602739726,
  "monthly_price": 20,
  "currency": "eur",
  "long_term": {
    "end_date": "2025-01-08T19:34:16.663Z",
    "long_term_period": "3 months",
    "discount_percentage": 14,
    "auto_rental_extension": false,
    "next_period_price": 49.93356,
    "current_period_price": 49.93356
  },
  "tags": [
    {
      "id": "tag_0aB1cD2eF3gH4iJ5kL6mN7",
      "key": "environment",
      "value": "production"
    }
  ]
}
```

### GetVolumeInTrashPublicResponseDto

- **Type:**`object`

* **`base_hourly_cost` (required)**

  `number` — Volume base hourly cost

* **`contract` (required)**

  `string` — Volume contract type

* **`created_at` (required)**

  `string` — Volume creation date

* **`currency` (required)**

  `string`, possible values: `"usd", "eur"` — Volume currency

* **`deleted_at` (required)**

  `object` — Volume deletion date

* **`id` (required)**

  `string` — Volume ID

* **`instance_id` (required)**

  `object` — Instance ID

* **`instances` (required)**

  `array` — Instance info the volume is attached to

  **Items:**

  `string`

* **`is_os_volume` (required)**

  `boolean` — Is OS volume

* **`is_permanently_deleted` (required)**

  `boolean` — Is volume permanently deleted

* **`location` (required)**

  `string` — Volume location

* **`monthly_price` (required)**

  `number` — Volume monthly price

* **`name` (required)**

  `string` — Volume name

* **`size` (required)**

  `number` — Volume size in GB

* **`ssh_key_ids` (required)**

  `array` — Array of SSH key IDs that are linked to the volume if it is an OS volume

  **Items:**

  `string`

* **`status` (required)**

  `string`, possible values: `"ordered", "attached", "attaching", "detached", "deleted", "cloning", "detaching", "deleting", "restoring", "created", "exported", "canceled", "canceling"` — Volume status

* **`tags` (required)**

  `array`

  **Items:**

  - **`id` (required)**

    `string`

  - **`key` (required)**

    `string`

  - **`value` (required)**

    `string` — Empty string for a freeform tag

* **`target` (required)**

  `object` — Volume target

* **`type` (required)**

  `string`, possible values: `"HDD", "NVMe", "HDD_Shared", "NVMe_Shared", "NVMe_Local_Storage", "NVMe_Shared_Cluster", "NVMe_OS_Cluster"` — Volume type

**Example:**

```json
{
  "id": "125a018e-309f-462e-99fd-fa98b771ff1a",
  "instance_id": "f0c9d7e8-6036-4fda-826c-5bf3281d3548",
  "instances": [
    {
      "id": "f0c9d7e8-6036-4fda-826c-5bf3281d3548",
      "auto_rental_extension": null,
      "ip": "123.123.123.123",
      "instance_type": "4A100.88V",
      "status": "running",
      "os_volume_id": "a14d4778-ccbc-4f5a-84e4-78739f27f9f1",
      "hostname": "hazy-star-swims-fin-01",
      "instance_template": {
        "instance_type": "4A100.88V",
        "cpu_cores": 128,
        "gpu_number": 4,
        "gpu_vram_gb": 80,
        "ram_gb": 512
      },
      "instance_model": {
        "code": "A100_80G",
        "manufacturer": "NVIDIA",
        "category": "GPU",
        "cluster_model_code": null
      }
    }
  ],
  "name": "OS-NVMe-84Ca37Jf",
  "created_at": "2024-07-08T19:19:54.247Z",
  "status": "attached",
  "size": 100,
  "is_os_volume": true,
  "target": "vda",
  "type": "NVMe",
  "location": "FIN-01",
  "ssh_key_ids": [
    "68a609ec-ce7d-45b2-9fc5-1b8b2f3f6db2"
  ],
  "contract": "LONG_TERM",
  "base_hourly_cost": 0.0273972602739726,
  "monthly_price": 20,
  "currency": "eur",
  "tags": [
    {
      "id": "tag_0aB1cD2eF3gH4iJ5kL6mN7",
      "key": "environment",
      "value": "production"
    }
  ],
  "deleted_at": "2025-01-10T11:35:47.633Z",
  "is_permanently_deleted": false
}
```

### TagDto

- **Type:**`object`

* **`key` (required)**

  `string`

* **`value`**

  `string` — Omit for a freeform tag with no value

**Example:**

```json
{
  "key": "environment",
  "value": "production"
}
```

### CreateVolumePublicDto

- **Type:**`object`

* **`location_code` (required)**

  `string` — Location code

* **`name` (required)**

  `string` — Volume name

* **`size` (required)**

  `number` — Volume size in GB

* **`type` (required)**

  `string`, possible values: `"HDD", "NVMe", "HDD_Shared", "NVMe_Shared", "NVMe_Local_Storage", "NVMe_Shared_Cluster", "NVMe_OS_Cluster"` — Volume type

* **`instance_id`**

  `string` — Instance ID to attach the volume to

* **`instance_ids`**

  `array` — Array of instance IDs to attach the volume to

  **Items:**

  `string`

* **`tags`**

  `array` — Key-value tags for the new volume. Maximum 10. Omit \`value\` for a freeform tag. Keys are lowercased.

  **Items:**

  - **`key` (required)**

    `string`

  - **`value`**

    `string` — Omit for a freeform tag with no value

**Example:**

```json
{
  "type": "NVMe",
  "location_code": "FIN-01",
  "size": 50,
  "instance_id": "1313c89f-fa49-4ad1-be99-12bf6e41b4cc",
  "instance_ids": [
    "d3b2037d-caf6-4866-b238-15184a7deb4d",
    "cd39f079-68ac-46a0-8c27-e844d978f2bd"
  ],
  "name": "my-volume",
  "tags": [
    {
      "key": "environment",
      "value": "production"
    }
  ]
}
```

### PerformVolumeActionPublicDto

- **Type:**`object`

* **`action` (required)**

  `string`, possible values: `"attach", "detach", "delete", "rename", "resize", "restore", "clone", "cancel", "create", "export", "transfer"` — Action to perform on the volume(s) The \`clone\` action returns its destination volume ID: \`{"id":"..."}\`. Send a \`cancel\` action with that same ID to interrupt a cross-datacenter clone.

* **`id` (required)**

  `object` — Volume ID(s) to perform the action on. Single volume id or an array of volume ids

* **`instance_id`**

  `string` — Instance ID to attach the volume to, if the action is attach

* **`instance_ids`**

  `array` — Array of instance IDs to attach the volume to, if the action is attach

  **Items:**

  `string`

* **`is_permanent`**

  `boolean` — If deleting volume(s), delete them permanently

* **`location_code`**

  `string` — Target location code if cloning the volume

* **`name`**

  `string` — New volume name

* **`size`**

  `number` — New volume size in GB. Can't be lower than current size

* **`type`**

  `string` — Target volume type

**Example:**

```json
{
  "action": "detach",
  "id": [
    "71965dc8-3619-4cab-b19b-f0c27c5865b9"
  ],
  "size": 100,
  "instance_id": "0c340a69-6d4a-4b2b-a319-9ddecf88bcda",
  "instance_ids": [
    "2c5ce072-98c4-495e-9b90-0acef92b73f9",
    "d4edc24e-945c-4762-942c-b9edc4115858"
  ],
  "name": "volume-name",
  "type": "NVMe",
  "is_permanent": true,
  "location_code": "FIN-01"
}
```

### DeleteVolumePublicDto

- **Type:**`object`

* **`is_permanent`**

  `boolean`, default: `false` — If true, the volume will be removed permanently

**Example:**

```json
{
  "is_permanent": false
}
```

### VolumeType

- **Type:**`object`

* **`burst_bandwidth` (required)**

  `number` — Burst bandwidth

* **`continuous_bandwidth` (required)**

  `number` — Continuous bandwidth

* **`internal_network_speed` (required)**

  `number` — Internal network speed

* **`iops` (required)**

  `string` — IOPS

* **`is_shared_fs` (required)**

  `boolean` — Is shared file system

* **`price` (required)**

  `object` — Price details

* **`throughput_gbps` (required)**

  `number` — Throughput in GB/s

* **`type` (required)**

  `string`, possible values: `"HDD", "NVMe", "HDD_Shared", "NVMe_Shared", "NVMe_Local_Storage", "NVMe_Shared_Cluster", "NVMe_OS_Cluster"` — Volume type

**Example:**

```json
{
  "type": "NVMe",
  "price": {
    "price_per_month_per_gb": 0.2,
    "cps_per_gb": 7.6103500761035e-8,
    "currency": "usd"
  },
  "is_shared_fs": false,
  "burst_bandwidth": 2500,
  "continuous_bandwidth": 2000,
  "internal_network_speed": 50,
  "iops": "100k",
  "throughput_gbps": 4
}
```

### GetInstanceResponsePublicApiDto

- **Type:**`object`

* **`contract` (required)**

  `string`, possible values: `"LONG_TERM", "PAY_AS_YOU_GO", "SPOT"`

* **`cpu` (required)**

  `object`

* **`created_at` (required)**

  `string`

* **`description` (required)**

  `string` — Instance description; an empty string when none was supplied.

* **`gpu` (required)**

  `object`

* **`gpu_memory` (required)**

  `object`

* **`hostname` (required)**

  `string`

* **`id` (required)**

  `string`

* **`image` (required)**

  `object`

* **`instance_type` (required)**

  `string`

* **`ip` (required)**

  `object` — Public address; \`null\` when the instance is not reachable from the internet

* **`is_spot` (required)**

  `boolean`

* **`jupyter_token` (required)**

  `object`

* **`location` (required)**

  `string`

* **`memory` (required)**

  `object`

* **`os_name` (required)**

  `object`

* **`os_volume_id` (required)**

  `object`

* **`price_per_hour` (required)**

  `number`

* **`pricing` (required)**

  `string`, possible values: `"DYNAMIC_PRICE", "FIXED_PRICE"`

* **`private_ip` (required)**

  `string` — Address on the private network; \`null\` when the instance is not on one

* **`private_network_id` (required)**

  `string` — Private network the instance is attached to; \`null\` when it is not on one

* **`ssh_key_ids` (required)**

  `array`

  **Items:**

  `string`

* **`startup_script_id` (required)**

  `object` — ID of the \`/v1/scripts\` startup script the instance was deployed with; null when deployed without one or with an inline \`startup\_script\`

* **`status` (required)**

  `string`, possible values: `"running", "provisioning", "offline", "discontinued", "unknown", "ordered", "notfound", "new", "error", "deleting", "validating", "no_capacity", "installation_failed"`

* **`storage` (required)**

  `object`

* **`subnet_id` (required)**

  `string` — Subnet the private address is from; \`null\` when the instance is not on a private network

* **`tags` (required)**

  `array`

  **Items:**

  - **`id` (required)**

    `string`

  - **`key` (required)**

    `string`

  - **`value` (required)**

    `string` — Empty string for a freeform tag

* **`volume_ids` (required)**

  `array`

  **Items:**

  `string`

* **`created_by_user_id`**

  `object`

**Example:**

```json
{
  "id": "d0fefe3e-c78a-4351-82ad-5eb19a283541",
  "ip": "1.2.3.4",
  "private_ip": "10.0.0.5",
  "private_network_id": "pn_d90ky5tk",
  "subnet_id": "sn_82gp8jck",
  "status": "running",
  "created_at": "2023-07-15T14:10:26.654Z",
  "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "cpu": {
    "description": "176 CPU",
    "number_of_cores": 176,
    "model": "AMD Genoa"
  },
  "gpu": {
    "description": "8x A100",
    "number_of_gpus": 8
  },
  "gpu_memory": {
    "description": "80GB GPU RAM",
    "size_in_gigabytes": 80
  },
  "memory": {
    "description": "640GB RAM",
    "size_in_gigabytes": 640
  },
  "storage": {
    "description": "dynamic"
  },
  "hostname": "hazy-star-swims-fin-01",
  "description": "ubuntu-22-04-cuda-12-0-docker-fin-01",
  "tags": [
    {
      "id": "tag_0aB1cD2eF3gH4iJ5kL6mN7",
      "key": "environment",
      "value": "production"
    }
  ],
  "location": "FIN-01",
  "price_per_hour": 2.481,
  "is_spot": false,
  "instance_type": "8A100.176V",
  "image": "ubuntu-22-04-cuda-12-0-docker",
  "os_name": "Ubuntu 22.04",
  "startup_script_id": "95cec4c3-af69-42eb-a790-fcacebfdfcea",
  "ssh_key_ids": [
    "dd50b622-1c36-48c2-a485-f4d4937a3ea1"
  ],
  "os_volume_id": "95cec4c3-af69-42eb-a790-fcacebfdfcea",
  "jupyter_token": "b9e6d8517db3a722ccfb309ca599a35f",
  "contract": "PAY_AS_YOU_GO",
  "pricing": "FIXED_PRICE",
  "volume_ids": [
    "95cec4c3-af69-42eb-a790-fcacebfdfcea",
    "dd50b622-1c36-48c2-a485-f4d4937a3ea1"
  ]
}
```

### OsVolumeDto

- **Type:**`object`

* **`name` (required)**

  `string`

* **`size` (required)**

  `number`

* **`on_spot_discontinue`**

  `string`, possible values: `"keep_detached", "move_to_trash", "delete_permanently"` — Optional, by default, nothing is deleted. Should we automatically delete, if instance is deleted because of spot? Allowed values: \* \`keep\_detached\` (default behavior, volume will be detached), \* \`move\_to\_trash\` (will be deleted after 96 hours and counts towards the storage volume quota), \* \`delete\_permanently\` (will be deleted immediately).

* **`tags`**

  `array` — Key-value tags for the new volume. Maximum 10. Omit \`value\` for a freeform tag. Keys are lowercased.

  **Items:**

  - **`key` (required)**

    `string`

  - **`value`**

    `string` — Omit for a freeform tag with no value

**Example:**

```json
{
  "name": "custom-os-volume-name",
  "size": "100",
  "on_spot_discontinue": "keep_detached",
  "tags": [
    {
      "key": "environment",
      "value": "production"
    }
  ]
}
```

### VolumeDto

- **Type:**`object`

* **`name` (required)**

  `string`

* **`size` (required)**

  `number`

* **`type` (required)**

  `string`, possible values: `"HDD", "NVMe", "HDD_Shared", "NVMe_Shared", "NVMe_Local_Storage", "NVMe_Shared_Cluster", "NVMe_OS_Cluster"`

* **`on_spot_discontinue`**

  `string`, possible values: `"keep_detached", "move_to_trash", "delete_permanently"` — Optional, by default, nothing is deleted. Should we automatically delete, if instance is deleted because of spot? Allowed values: \* \`keep\_detached\` (default behavior, volume will be detached), \* \`move\_to\_trash\` (will be deleted after 96 hours and counts towards the storage volume quota), \* \`delete\_permanently\` (will be deleted immediately).

* **`tags`**

  `array` — Key-value tags for the new volume. Maximum 10. Omit \`value\` for a freeform tag. Keys are lowercased.

  **Items:**

  - **`key` (required)**

    `string`

  - **`value`**

    `string` — Omit for a freeform tag with no value

**Example:**

```json
{
  "name": "custom-os-volume-name",
  "size": "100",
  "on_spot_discontinue": "keep_detached",
  "tags": [
    {
      "key": "environment",
      "value": "production"
    }
  ],
  "type": "HDD"
}
```

### DeployInstancePublicDto

- **Type:**`object`

* **`hostname` (required)**

  `string`

* **`contract`**

  `string`, possible values: `"LONG_TERM", "PAY_AS_YOU_GO", "SPOT"`

* **`coupon`**

  `string`

* **`description`**

  `string` — Optional instance description.

* **`existing_volumes`**

  `array` — IDs of additional existing detached volumes to attach to this new instance when its created. (To configure instance \*\*OS\*\* volume, use \`"image"\` and \`"os\_volume"\` properties.)

  **Items:**

  `string`

* **`image`**

  `string` — Required unless \`instance\_group\_id\` is set, in which case the group's template supplies the default (a group instance may override it). OS image specification for the created instance. There are two options: 1. OS image type or UUID. For a list of advertised images, check \`GET /images\`. Hidden images can also be deployed directly. The image must be enabled or explicitly enabled for the project owner. To set the name and size, use \`"os\_volume"\` property. 2. Previously customized OS volume ID. (To create an OS volume, first make an instance with existing \`"image"\` type. To customize the volume content, ssh into that instance. Finally, delete the instance but keep the volume.)

* **`instance_group_id`**

  `string` — Create this instance in an instance group: the \`id\` of a group in this project, as returned by \`POST /v1/instance-groups\` or \`GET /v1/instance-groups\`. The group supplies \`instance\_type\` and \`location\_code\`, and its template supplies the defaults for \`image\`, the OS volume size, \`ssh\_key\_ids\` and \`startup\_script\_id\`. See \[Instance groups]\(/v1/docs#tag/instance-groups) for which fields an instance may override.

* **`instance_type`**

  `string` — Required unless \`instance\_group\_id\` is set, in which case the group supplies it; if sent anyway it must equal the group's (400 otherwise).

* **`is_spot`**

  `boolean` — Create a spot instance. Spot instances may be evicted by Verda at any time without warning.

* **`location_code`**

  `string` — Location code for the instance and any newly created volumes. Required unless \`instance\_group\_id\` is set, in which case the group supplies it; if sent anyway it must equal the group's (400 otherwise).

* **`network`**

  `string` — Private network to attach the instance to; redundant when \`subnet\` is given, and a mismatched pair is rejected. Omitting both takes the project's default network, created on first use.

* **`os_volume`**

  `object` — Newly created OS volume name and size (in GB). Use when \`"image"\` property is an OS image type. For a group instance, the size must be at least the group's OS volume size. Object properties: \* \`name\` - Name of the OS volume \* \`size\` - Size of the OS volume in GB \* \`on\_spot\_discontinue\` - Removal policy for the OS volume for spot instances. Optional, by default, nothing is deleted. Allowed values: \`keep\_detached\` (default behavior), \`move\_to\_trash\` (will be deleted after 96 hours and counts towards the storage volume quota), \`delete\_permanently\` (will be deleted immediately).

* **`pricing`**

  `string`, possible values: `"DYNAMIC_PRICE", "FIXED_PRICE"` — This field is deprecated as DYNAMIC\_PRICE is removed. Only FIXED\_PRICE is supported now.

* **`private_ip`**

  `string` — Private network address: \`"auto"\` to attach the instance to a private network with an allocated address, an IPv4 from the subnet, or \`"none"\` for an instance without one. Requires \`public\_ip\`. Omitting both means \`"none"\` today.

* **`public_ip`**

  `string` — Public IPv4: \`"auto"\` to get one, or \`"none"\` to keep the instance off the internet. Requires \`private\_ip\`; an instance without a private address always gets one (\`"auto"\`). On a private network this is a 1:1 NAT address.

* **`ssh_key_ids`**

  `object` — SSH keys to install on the instance. For a group instance, omit them to use the group template's keys; any keys sent replace the template's rather than adding to them.

* **`startup_script`**

  `string` — Inline startup script for this instance only. It must start with \`#!\` (e.g. \`#!/bin/bash\`) and runs once on first boot. It does not count towards the startup scripts limit and cannot be retrieved through \`/v1/scripts\`. Cannot be combined with \`startup\_script\_id\`. For a group instance, it replaces the group template's startup script.

* **`startup_script_id`**

  `string` — Startup script to run on first boot. For a group instance, omit it to use the group template's script; a script sent here replaces it.

* **`subnet`**

  `string` — Subnet to take the private address from. Defaults to the network's default subnet in the instance's location.

* **`tags`**

  `array` — Key-value tags for the new instance. Maximum 10. Omit \`value\` for a freeform tag. Keys are lowercased.

  **Items:**

  - **`key` (required)**

    `string`

  - **`value`**

    `string` — Omit for a freeform tag with no value

* **`volumes`**

  `array` — Additional (\*\*non-OS\*\*) volumes to create and attach to this new instance. (To configure \*\*OS\*\* volume, use \`"image"\` and \`"os\_volume"\` properties.)

  **Items:**

  - **`name` (required)**

    `string`

  - **`size` (required)**

    `number`

  - **`type` (required)**

    `string`, possible values: `"HDD", "NVMe", "HDD_Shared", "NVMe_Shared", "NVMe_Local_Storage", "NVMe_Shared_Cluster", "NVMe_OS_Cluster"`

  - **`on_spot_discontinue`**

    `string`, possible values: `"keep_detached", "move_to_trash", "delete_permanently"` — Optional, by default, nothing is deleted. Should we automatically delete, if instance is deleted because of spot? Allowed values: \* \`keep\_detached\` (default behavior, volume will be detached), \* \`move\_to\_trash\` (will be deleted after 96 hours and counts towards the storage volume quota), \* \`delete\_permanently\` (will be deleted immediately).

  - **`tags`**

    `array` — Key-value tags for the new volume. Maximum 10. Omit \`value\` for a freeform tag. Keys are lowercased.

    **Items:**

    - **`key` (required)**

      `string`

    - **`value`**

      `string` — Omit for a freeform tag with no value

**Example:**

```json
{
  "instance_group_id": "98eee375-e281-4688-8a20-0f652c75d2de",
  "instance_type": "1H100.80S.30V",
  "image": "ubuntu-22.04-cuda-12.4-docker",
  "ssh_key_ids": [
    "c3e92d4c-1083-418f-9a5b-a8f66f5a9252"
  ],
  "startup_script_id": "20c3cd50-ec53-4d26-8e0e-c98adf59af8e",
  "startup_script": "#!/bin/bash\napt-get update && apt-get install -y htop\n",
  "hostname": "my-instance-hostname",
  "description": "",
  "tags": [
    {
      "key": "environment",
      "value": "production"
    },
    {
      "key": "benchmark"
    }
  ],
  "location_code": "FIN-01",
  "os_volume": {
    "name": "custom-os-volume-name",
    "size": 100,
    "on_spot_discontinue": "keep_detached"
  },
  "is_spot": true,
  "coupon": "COUPON-CODE-2026",
  "volumes": [
    {
      "name": "additional-volume-name",
      "size": 1000,
      "type": "NVMe"
    }
  ],
  "existing_volumes": [
    "9ce80a7c-1a29-44e6-aad3-c74784c9be3f"
  ],
  "contract": "PAY_AS_YOU_GO",
  "private_ip": "auto",
  "public_ip": "auto",
  "network": "pn_d90ky5tk",
  "subnet": "sn_82gp8jck"
}
```

### PerformInstanceActionPublicDto

- **Type:**`object`

* **`action` (required)**

  `string`, possible values: `"boot", "start", "shutdown", "delete", "discontinue", "hibernate", "configure_spot", "force_shutdown", "delete_stuck", "deploy", "transfer"`

* **`id` (required)**

  `object` — Instance ID or list of instance IDs

* **`delete_permanently`**

  `boolean`, default: `false` — Delete the volumes permanently. Applies to the \`delete\` and \`discontinue\` actions: to the listed \`volume\_ids\`, or to the OS volume when \`volume\_ids\` is omitted.

* **`volume_ids`**

  `array` — Volume IDs to delete. Specify empty array to indicate no volumes should be deleted (previously known as "hibernate")

  **Items:**

  `string`

**Example:**

```json
{
  "action": "boot",
  "id": [
    "f534a4aa-9a57-41b3-a748-39fb2f50f344"
  ],
  "volume_ids": [
    "8d152793-cd12-45ca-b873-3426609a5007"
  ],
  "delete_permanently": false
}
```

### InstanceActionResultDto

- **Type:**`object`

* **`action` (required)**

  `string`, possible values: `"boot", "start", "shutdown", "delete", "discontinue", "hibernate", "configure_spot", "force_shutdown", "delete_stuck", "deploy", "transfer"` — Action that was requested

* **`instanceId` (required)**

  `string`, format: `uuid` — Instance ID

* **`status` (required)**

  `string`, possible values: `"success", "error"` — Whether the action succeeded or failed

* **`error`**

  `string` — Error message if the action failed

* **`statusCode`**

  `number` — HTTP status code of the error

**Example:**

```json
{
  "instanceId": "",
  "action": "boot",
  "status": "success",
  "error": "",
  "statusCode": 400
}
```

### GetClusterResponsePublicApiDto

- **Type:**`object`

* **`cluster_type` (required)**

  `string`

* **`contract` (required)**

  `string`, possible values: `"LONG_TERM", "PAY_AS_YOU_GO"` — Contract type used for this cluster

* **`cpu` (required)**

  `object`

* **`created_at` (required)**

  `string`

* **`description` (required)**

  `string` — Cluster description; an empty string when none was supplied.

* **`gpu` (required)**

  `object`

* **`gpu_memory` (required)**

  `object`

* **`hostname` (required)**

  `string`

* **`id` (required)**

  `string`

* **`image` (required)**

  `object` — OS image used to deploy the cluster nodes

* **`ip` (required)**

  `object` — Jump host IP address

* **`location` (required)**

  `string`

* **`memory` (required)**

  `object`

* **`os_name` (required)**

  `object`

* **`price_per_hour` (required)**

  `number`

* **`ssh_key_ids` (required)**

  `array` — SSH key IDs used to access the cluster jump host

  **Items:**

  `string`

* **`status` (required)**

  `string`, possible values: `"running", "provisioning", "offline", "discontinued", "unknown", "ordered", "notfound", "new", "error", "deleting", "validating", "no_capacity", "installation_failed"`

* **`tags` (required)**

  `array`

  **Items:**

  - **`id` (required)**

    `string`

  - **`key` (required)**

    `string`

  - **`value` (required)**

    `string` — Empty string for a freeform tag

* **`auto_rental_extension`**

  `boolean` — Deprecated: use extension\_settings instead.

* **`created_by_user_id`**

  `object`

* **`extension_settings`**

  `string`, possible values: `"auto_renew", "pay_as_you_go", "end_contract"` — Extension settings for long-term contracts

* **`long_term_period`**

  `string` — Long-term rental period for this cluster, e.g. 1 week etc.

* **`shared_volumes`**

  `array` — Shared volumes attached to this cluster. There is always one shared volume mounted as /home.

  **Items:**

  `string`

* **`startup_script_id`**

  `object` — ID of the \`/v1/scripts\` startup script the cluster was deployed with; null when deployed without one or with an inline \`startup\_script\`

* **`turn_to_pay_as_you_go`**

  `boolean` — Deprecated: use extension\_settings instead.

* **`worker_nodes`**

  `array` — Worker nodes of this cluster. You can access them from the jump host by executing \`ssh \<hostname>\`

  **Items:**

  `string`

**Example:**

```json
{
  "id": "e3bc0c0f-b77f-4081-bca9-317afd1d0079",
  "ip": "1.2.3.4",
  "status": "running",
  "created_at": "2023-07-15T14:10:26.654Z",
  "created_by_user_id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "cpu": {
    "description": "176 CPU",
    "number_of_cores": 176,
    "model": "AMD Genoa"
  },
  "gpu": {
    "description": "8x A100",
    "number_of_gpus": 8
  },
  "gpu_memory": {
    "description": "80GB GPU RAM",
    "size_in_gigabytes": 80
  },
  "memory": {
    "description": "640GB RAM",
    "size_in_gigabytes": 640
  },
  "hostname": "hazy-star-swims-fin-01",
  "description": "ubuntu-22-04-cuda-12-0-docker-fin-01",
  "tags": [
    {
      "id": "tag_0aB1cD2eF3gH4iJ5kL6mN7",
      "key": "environment",
      "value": "production"
    }
  ],
  "location": "FIN-01",
  "price_per_hour": 2.481,
  "cluster_type": "16H200",
  "image": "ubuntu-22-04-cuda-12-0-docker",
  "os_name": "Ubuntu 22.04",
  "startup_script_id": "95cec4c3-af69-42eb-a790-fcacebfdfcea",
  "ssh_key_ids": [
    "dd50b622-1c36-48c2-a485-f4d4937a3ea1"
  ],
  "contract": "LONG_TERM",
  "extension_settings": "auto_renew",
  "long_term_period": "1 week",
  "worker_nodes": [
    {
      "id": "1",
      "hostname": "worker-1",
      "public_ip": "1.2.3.4",
      "private_ip": "1.2.3.4",
      "status": "running"
    }
  ],
  "shared_volumes": [
    {
      "id": "1",
      "name": "shared-volume-1",
      "mount_point": "/home",
      "size_in_gigabytes": 100
    }
  ]
}
```

### SharedVolumeDto

- **Type:**`object`

* **`name` (required)**

  `string` — Name of the shared cluster volume

* **`size` (required)**

  `number` — Size of the shared cluster volume in GB

**Example:**

```json
{
  "name": "SFS-pmAna3o2",
  "size": 30000
}
```

### ExistingSharedVolumeDto

- **Type:**`object`

* **`id` (required)**

  `string` — Existing shared volume ID

**Example:**

```json
{
  "id": "ac802196-90f1-4523-ab85-9e7b2dd3b3a7"
}
```

### DeployClusterPublicDto

- **Type:**`object`

* **`cluster_type` (required)**

  `string` — Cluster instance type. Can be listed using the \`GET /v1/cluster-types\` endpoint.

* **`hostname` (required)**

  `string`

* **`image` (required)**

  `string` — OS image type or UUID for the cluster. For a list of advertised images, check \`GET /v1/images/cluster\`. Hidden images can also be deployed directly. The image must be enabled or explicitly enabled for the project owner and compatible with the cluster type.

* **`location_code` (required)**

  `string` — Location code for the cluster and its shared volume

* **`shared_volume` (required)**

  `object` — Shared cluster volume (SFS) specification. Clusters have one shared volume mounted as /home. The OS volume is ephemeral and created automatically by the system.

* **`auto_rental_extension`**

  `boolean` — Deprecated: use extension\_settings instead. Enable automatic rental extension for long-term contracts.

* **`contract`**

  `string`, possible values: `"PAY_AS_YOU_GO", "LONG_TERM"` — Contract type. For clusters, only PAY\_AS\_YOU\_GO currently supported.

* **`description`**

  `string` — Optional cluster description. Omit or pass null to use an empty string.

* **`existing_volumes`**

  `array` — Existing shared volumes to attach to the cluster. Should be in the same location as the cluster. Must be previously created and attached to the cluster.

  **Items:**

  - **`id` (required)**

    `string` — Existing shared volume ID

* **`extension_settings`**

  `string`, possible values: `"auto_renew", "pay_as_you_go", "end_contract"` — Extension settings for long-term contracts. Takes priority over auto\_rental\_extension and turn\_to\_pay\_as\_you\_go.

* **`ssh_key_ids`**

  `object` — SSH key IDs to attach to the cluster. Required if image is an OS image type.

* **`startup_script`**

  `string` — Inline startup script for this cluster only. It must start with \`#!\` (e.g. \`#!/bin/bash\`) and runs once on first boot. It does not count towards the startup scripts limit and cannot be retrieved through \`/v1/scripts\`. Cannot be combined with \`startup\_script\_id\`.

* **`startup_script_id`**

  `string` — Startup script ID to run on cluster initialization

* **`tags`**

  `array` — Key-value tags for the new cluster. Maximum 10. Omit \`value\` for a freeform tag. Keys are lowercased.

  **Items:**

  - **`key` (required)**

    `string`

  - **`value`**

    `string` — Omit for a freeform tag with no value

* **`turn_to_pay_as_you_go`**

  `boolean` — Deprecated: use extension\_settings instead. Automatically convert to pay-as-you-go after the long-term period ends.

**Example:**

```json
{
  "cluster_type": "16H200",
  "image": "ubuntu-22.04-cuda-12.4-cluster",
  "ssh_key_ids": [
    "0b6a5265-b58d-428b-a2a3-9603cee12aec"
  ],
  "startup_script_id": "69ff7f6a-5e63-44f4-afe9-7f076f84295e",
  "startup_script": "#!/bin/bash\napt-get update && apt-get install -y htop\n",
  "hostname": "dark-vm-shrinks-fin-01",
  "description": "ubuntu-22-04-cuda-12-4-16b200-fin-01",
  "tags": [
    {
      "key": "environment",
      "value": "production"
    },
    {
      "key": "benchmark"
    }
  ],
  "location_code": "FIN-01",
  "contract": "PAY_AS_YOU_GO",
  "extension_settings": "auto_renew",
  "shared_volume": {
    "name": "cluster-volume-name",
    "size": 30000
  },
  "existing_volumes": []
}
```

### DeployClusterResponsePublicApiDto

- **Type:**`object`

* **`id` (required)**

  `string`

**Example:**

```json
{
  "id": "121c6dbe-adc3-48c4-8a21-6be9c6a794bb"
}
```

### PerformClusterActionPublicDto

- **Type:**`object`

* **`action` (required)**

  `string`, possible values: `"discontinue"`

* **`id` (required)**

  `string` — Cluster ID

**Example:**

```json
{
  "action": "discontinue",
  "id": "e97edb62-919d-4223-a0bb-e03780076eb6"
}
```

### PerformClusterActionsBulkDto

- **Type:**`object`

* **`actions` (required)**

  `array` — Array of cluster actions, one per each cluster

  **Items:**

  - **`action` (required)**

    `string`, possible values: `"discontinue"`

  - **`id` (required)**

    `string` — Cluster ID

**Example:**

```json
{
  "actions": [
    {
      "action": "discontinue",
      "id": "49950148-b0f2-4ce0-a04e-b8fc1dfe5e25"
    },
    {
      "action": "discontinue",
      "id": "545848a4-7152-4ef4-ac21-6e75402a18a2"
    }
  ]
}
```

### PerformClusterNodeActionPublicDto

- **Type:**`object`

* **`action` (required)**

  `string`, possible values: `"boot", "shutdown", "force_shutdown"`

**Example:**

```json
{
  "action": "shutdown"
}
```

### InstanceTypeLocationPrice

- **Type:**`object`

* **`location_code` (required)**

  `string` — Location code

* **`price_per_hour` (required)**

  `string` — Price per hour at this location

* **`spot_price` (required)**

  `string` — Spot price per hour at this location

**Example:**

```json
{
  "location_code": "FIN-02",
  "price_per_hour": "2.90",
  "spot_price": "0.29"
}
```

### InstanceType

- **Type:**`object`

* **`best_for` (required)**

  `array` — Use cases for instance type

  **Items:**

  `string`

* **`cpu` (required)**

  `object` — CPU details

* **`currency` (required)**

  `string`, possible values: `"usd", "eur"` — Currency type

* **`description` (required)**

  `string` — Instance type description

* **`display_name` (required)**

  `object` — Display name

* **`gpu` (required)**

  `object` — GPU details

* **`gpu_memory` (required)**

  `object` — GPU memory details

* **`id` (required)**

  `string` — Instance type ID

* **`instance_type` (required)**

  `string` — Instance type

* **`location_prices` (required)**

  `array` — Price in each generally available location: its own price where one is set, else the default price. A price does not mean the type is available there.

  **Items:**

  - **`location_code` (required)**

    `string` — Location code

  - **`price_per_hour` (required)**

    `string` — Price per hour at this location

  - **`spot_price` (required)**

    `string` — Spot price per hour at this location

* **`manufacturer` (required)**

  `string` — Manufacturer

* **`max_dynamic_price` (required)**

  `string` — Ceiling value for dynamic price

* **`memory` (required)**

  `object` — Memory details

* **`model` (required)**

  `string` — GPU model

* **`name` (required)**

  `string` — GPU model name

* **`p2p` (required)**

  `object` — P2P details

* **`price_per_hour` (required)**

  `string` — Default price per hour, used in locations without their own price. Deprecated: read location\_prices.

* **`spot_price` (required)**

  `string` — Default spot price per hour, used in locations without their own price. Deprecated: read location\_prices.

* **`storage` (required)**

  `object` — Storage details

* **`supported_os` (required)**

  `array` — Supported OS image types

  **Items:**

  `string`

* **`deploy_warning`**

  `object` — Deploy warning

* **`dynamic_price`**

  `object` — Current dynamic price

* **`serverless_price`**

  `object` — Current serverless price

* **`serverless_spot_price`**

  `object` — Current serverless spot price

**Example:**

```json
{
  "best_for": [
    "Giant ML models",
    "Multi-GPU training",
    "FP64 calculations",
    "NVLINK"
  ],
  "cpu": {
    "description": "22 CPU",
    "number_of_cores": 22,
    "model": "AMD Genoa"
  },
  "deploy_warning": "Make sure your VM is running on latest Nvidia Driver 525.100+ or newer",
  "description": "Dedicated Hardware Instance",
  "gpu": {
    "description": "1x H100 SXM5 80GB",
    "number_of_gpus": 1
  },
  "gpu_memory": {
    "description": "80GB GPU RAM",
    "size_in_gigabytes": 80
  },
  "id": "c01dd00d-0000-4972-ae4e-d429115d055b",
  "instance_type": "1H100.80S.22V",
  "memory": {
    "description": "187GB RAM",
    "size_in_gigabytes": 187
  },
  "model": "H100",
  "name": "H100 SXM5 80GB",
  "p2p": "600 GB/s",
  "location_prices": [
    {
      "location_code": "FIN-02",
      "price_per_hour": "2.90",
      "spot_price": "0.29"
    }
  ],
  "serverless_price": "1.75",
  "serverless_spot_price": "0.87",
  "storage": {
    "description": "dynamic"
  },
  "currency": "usd",
  "manufacturer": "NVIDIA",
  "display_name": "NVIDIA H100 SXM5 80GB",
  "supported_os": [
    "ubuntu-22.04-cuda-12.3",
    "ubuntu-24.04"
  ]
}
```

### InstanceAvailabilityResponseDto

- **Type:**`object`

* **`availabilities` (required)**

  `array` — Array of available instance types

  **Items:**

  `string`

* **`location_code` (required)**

  `string` — Location code

**Example:**

```json
{
  "location_code": "FIN-01",
  "availabilities": [
    "1H100.80S.22V",
    "2H100.80S.60V",
    "4H100.80S.176V",
    "8H100.80S.352V"
  ]
}
```

### ClusterAvailabilityResponseDto

- **Type:**`object`

* **`availabilities` (required)**

  `array` — Array of available cluster types

  **Items:**

  `string`

* **`location_code` (required)**

  `string` — Location code

**Example:**

```json
{
  "location_code": "FIN-01",
  "availabilities": [
    "16H200",
    "32H200"
  ]
}
```

### GetKeysResponseDto

- **Type:**`object`

* **`created_by_user_id` (required)**

  `string`, format: `uuid` — ID of the user who added this SSH key record to the project. \`null\` when the creator is unknown or no longer exists.

* **`fingerprint` (required)**

  `string` — MD5 fingerprint of the public key as colon-separated hex (matches \`ssh-keygen -E md5\`). \`null\` if the stored key cannot be parsed.

* **`id` (required)**

  `string` — SSH key id

* **`key` (required)**

  `string` — Public SSH key

* **`name` (required)**

  `string` — Name of the SSH key

**Example:**

```json
{
  "id": "f7b3b3b3-1b3b-4b3b-8b3b-3b3b3b3b3b3b",
  "name": "my-key",
  "key": "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQD...",
  "fingerprint": "9b:11:74:af:5c:04:48:31:40:ef:b5:ef:e3:dc:33:81",
  "created_by_user_id": ""
}
```

### AddKeyDto

- **Type:**`object`

* **`key` (required)**

  `string` — Public SSH key

* **`name` (required)**

  `string` — Name of the SSH key

**Example:**

```json
{
  "name": "my-key",
  "key": "ssh-rsa AAAAB3NzaC1yc2EAAAADAQABAAABAQD..."
}
```

### DeleteKeysPublicDto

- **Type:**`object`

* **`keys` (required)**

  `array`

  **Items:**

  `string`

**Example:**

```json
{
  "keys": [
    "4deb5408-526d-447c-a38d-4eea85a95c6f"
  ]
}
```

### GetScriptResponseDto

- **Type:**`object`

* **`created_at` (required)**

  `string` — Script creation date

* **`id` (required)**

  `string` — Script ID

* **`name` (required)**

  `string` — Script name

* **`script` (required)**

  `string` — Script content

**Example:**

```json
{
  "id": "ceeba4e1-5b5e-4ab5-b8f4-71e133486c64",
  "name": "My startup script",
  "script": "#!/bin/bash\n\necho hello world",
  "created_at": "2026-06-12T10:30:00.000Z"
}
```

### AddScriptDto

- **Type:**`object`

* **`name` (required)**

  `string` — Script name

* **`script` (required)**

  `string` — Script content

**Example:**

```json
{
  "name": "My startup script",
  "script": "#!/bin/bash\n\necho hello world"
}
```

### DeleteScriptsDto

- **Type:**`object`

* **`scripts` (required)**

  `array`

  **Items:**

  `string`

**Example:**

```json
{
  "scripts": [
    "bf3f8301-ce45-4688-92c3-7b13d2cadd10"
  ]
}
```

### DataProcessorRole

- **Type:**`string`

`contracting_entity`: the processor is the entity the customer contracts with. `affiliate_sub_processor`: a Verda affiliate processes data on behalf of the contracting entity.

**Example:**

### LocationDataProcessingResponseDto

- **Type:**`object`

* **`contracting_entity_name` (required)**

  `string` — Legal entity the customer's agreement is with

* **`processor_name` (required)**

  `string` — Legal entity that stores and processes data in this location

* **`processor_role` (required)**

  `object` — \`contracting\_entity\`: the processor is the entity the customer contracts with. \`affiliate\_sub\_processor\`: a Verda affiliate processes data on behalf of the contracting entity.

**Example:**

```json
{
  "processor_name": "Verda Cloud US Inc.",
  "processor_role": "affiliate_sub_processor",
  "contracting_entity_name": "Verda Cloud Oy"
}
```

### Location

- **Type:**`object`

* **`code` (required)**

  `string` — Datacenter location code

* **`country_code` (required)**

  `string` — Country code

* **`data_processing` (required)**

  `object` — Who stores and processes customer data in this location

* **`name` (required)**

  `string` — Location name

**Example:**

```json
{
  "code": "FIN-01",
  "name": "Finland 1",
  "country_code": "FI",
  "data_processing": {
    "processor_name": "Verda Cloud US Inc.",
    "processor_role": "affiliate_sub_processor",
    "contracting_entity_name": "Verda Cloud Oy"
  }
}
```

### LongTermPeriodResponseDto

- **Type:**`object`

* **`code` (required)**

  `string` — Long term period code

* **`discount_percentage` (required)**

  `number` — Discount percentage

* **`is_enabled` (required)**

  `boolean` — Is long term period enabled

* **`name` (required)**

  `string` — Long term period name

* **`unit_name` (required)**

  `string`, possible values: `"hour", "day", "week", "month", "year"` — Time unit name

* **`unit_value` (required)**

  `number` — Time unit value

**Example:**

```json
{
  "code": "3_MONTHS",
  "name": "3 months",
  "is_enabled": true,
  "unit_name": "month",
  "unit_value": 3,
  "discount_percentage": 14
}
```

### ClusterTypeLocationPrice

- **Type:**`object`

* **`location_code` (required)**

  `string` — Location code

* **`price_per_hour` (required)**

  `string` — Price per hour at this location

**Example:**

```json
{
  "location_code": "FIN-02",
  "price_per_hour": "68.20"
}
```

### ClusterType

- **Type:**`object`

* **`cluster_type` (required)**

  `string` — Instance type

* **`cpu` (required)**

  `object` — CPU details

* **`currency` (required)**

  `string`, possible values: `"usd", "eur"` — Currency type

* **`gpu` (required)**

  `object` — GPU details

* **`gpu_memory` (required)**

  `object` — GPU memory details

* **`id` (required)**

  `string` — Instance type ID

* **`location_prices` (required)**

  `array` — Price in each generally available location: its own price where one is set, else the default price. A price does not mean the type is available there.

  **Items:**

  - **`location_code` (required)**

    `string` — Location code

  - **`price_per_hour` (required)**

    `string` — Price per hour at this location

* **`manufacturer` (required)**

  `string` — Manufacturer

* **`memory` (required)**

  `object` — Memory details

* **`model` (required)**

  `string` — GPU model

* **`name` (required)**

  `string` — GPU model name

* **`node_details` (required)**

  `array` — Node details

  **Items:**

  `string`

* **`price_per_hour` (required)**

  `string` — Default price per hour, used in locations without their own price. Deprecated: read location\_prices.

* **`supported_os` (required)**

  `array` — Supported OS image types

  **Items:**

  `string`

**Example:**

```json
{
  "id": "c01dd00d-0000-4972-ae4e-d429115d055b",
  "model": "B200 Cluster",
  "name": "H100 SXM5 80GB",
  "cluster_type": "16H200",
  "cpu": {
    "description": "128 CPU",
    "number_of_cores": 128,
    "model": "AMD Turin"
  },
  "gpu": {
    "description": "1x H100 SXM5 80GB",
    "number_of_gpus": 1
  },
  "gpu_memory": {
    "description": "80GB GPU RAM",
    "size_in_gigabytes": 80
  },
  "memory": {
    "description": "187GB RAM",
    "size_in_gigabytes": 187
  },
  "location_prices": [
    {
      "location_code": "FIN-02",
      "price_per_hour": "68.20"
    }
  ],
  "currency": "usd",
  "manufacturer": "NVIDIA",
  "node_details": [
    {
      "GPU VRAM": "1536 GB"
    },
    {
      "AMD Turin CPU": "128 cores"
    },
    {
      "InfiniBand": "3200 Gbit/s"
    },
    {
      "Ethernet": "100 Gbit/s"
    },
    {
      "Uplink": "5 Gbit/s"
    }
  ],
  "supported_os": [
    "ubuntu-22.04-cuda-12.3",
    "ubuntu-24.04"
  ]
}
```

### ContainerType

- **Type:**`object`

* **`cpu` (required)**

  `object` — CPU details

* **`currency` (required)**

  `string`, possible values: `"usd", "eur"` — Currency type

* **`gpu` (required)**

  `object` — GPU details

* **`gpu_memory` (required)**

  `object` — GPU memory details

* **`id` (required)**

  `string` — Instance type ID

* **`instance_type` (required)**

  `string` — Instance type

* **`manufacturer` (required)**

  `string` — Manufacturer

* **`memory` (required)**

  `object` — Memory details

* **`model` (required)**

  `string` — GPU model

* **`name` (required)**

  `string` — GPU model name

* **`serverless_price` (required)**

  `string` — Current serverless price

* **`serverless_spot_price` (required)**

  `string` — Current serverless spot price

**Example:**

```json
{
  "id": "60006000-6000-47af-8ff0-600060006004",
  "model": "RTX PRO 6000",
  "name": "RTX PRO 6000 96GB",
  "instance_type": "8RTXPRO6000.224V",
  "cpu": {
    "description": "224 CPU",
    "number_of_cores": 224,
    "model": "AMD Turin"
  },
  "gpu": {
    "description": "8x RTX PRO 6000 96GB",
    "number_of_gpus": 8
  },
  "gpu_memory": {
    "description": "768GB GPU RAM",
    "size_in_gigabytes": 768
  },
  "memory": {
    "description": "680GB RAM",
    "size_in_gigabytes": 680
  },
  "serverless_price": "1.529",
  "serverless_spot_price": "0.7645",
  "currency": "usd",
  "manufacturer": "NVIDIA"
}
```

### ManagedEndpointPrice

- **Type:**`object`

* **`currency` (required)**

  `string`, possible values: `"usd", "eur"` — Currency type

* **`external_id` (required)**

  `string` — External managed endpoint / inference model identifier

* **`resource` (required)**

  `string` — Managed endpoint / inference model identifier

* **`unit_name` (required)**

  `string`, possible values: `"generation", "image", "video", "input_token", "output_token", "token", "audio_second", "video_second", "inference_second", "vcpu_second", "gb_second", "hour", "second", "minute", "undefined", "gpu_hour", "gb_hour", "gb_month", "request"` — Unit the price is charged per

* **`unit_price` (required)**

  `number` — Unit price in the requested currency

**Example:**

```json
{
  "resource": "NVIDIA-H100-80GB-HBM3",
  "external_id": "meta-llama-3-1-8b-instruct",
  "unit_price": 0.99,
  "unit_name": "hour",
  "currency": "usd"
}
```

### AccessKeyPublicResponseDto

- **Type:**`object`

* **`access_key` (required)**

  `string` — S3-compatible access key

* **`created_at` (required)**

  `string`, format: `date-time` — When the access key was created

* **`id` (required)**

  `string` — Unique identifier of the access key pair

* **`name` (required)**

  `string` — Name of the access key pair

* **`realms` (required)**

  `array` — Codes of the realms the key works in, such as \`eu\` and \`us\`

  **Items:**

  `string`

**Example:**

```json
{
  "id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "name": "my-key",
  "access_key": "AKIAIOSFODNN7EXAMPLE",
  "created_at": "2024-01-15T14:10:27.114Z",
  "realms": [
    "eu"
  ]
}
```

### CreateAccessKeyPublicDto

- **Type:**`object`

* **`name` (required)**

  `string` — Name of the access key pair. Name cannot be blank, contain invisible Unicode, or contain the special characters @ : . / \ < >.

* **`realms`**

  `array` — Codes of the realms the key works in, such as \`eu\` and \`us\`: one key, with the same secret, in each. Omitted, it works in \`eu\` alone. A realm that is not offered is refused.

  **Items:**

  `string`

**Example:**

```json
{
  "name": "my-key",
  "realms": [
    "eu",
    "us"
  ]
}
```

### CreateAccessKeyPublicResponseDto

- **Type:**`object`

* **`access_key` (required)**

  `string` — S3-compatible access key

* **`created_at` (required)**

  `string`, format: `date-time` — When the access key was created

* **`id` (required)**

  `string` — Unique identifier of the access key pair

* **`name` (required)**

  `string` — Name of the access key pair

* **`realms` (required)**

  `array` — Codes of the realms the key works in, such as \`eu\` and \`us\`

  **Items:**

  `string`

* **`secret_key` (required)**

  `string` — S3-compatible secret key

**Example:**

```json
{
  "id": "7dfc2631-0158-4f74-93f6-6b46dcb90fef",
  "name": "my-key",
  "access_key": "AKIAIOSFODNN7EXAMPLE",
  "secret_key": "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
  "created_at": "2024-01-15T14:10:27.114Z",
  "realms": [
    "eu"
  ]
}
```

### GetBucketResponseDto

- **Type:**`object`

* **`created_at` (required)**

  `string`, format: `date-time` — When the bucket was created

* **`id` (required)**

  `string` — Deprecated: will be removed on 2026-11-10. Identify buckets by \`name\` instead; no endpoint accepts this identifier.

* **`name` (required)**

  `string` — Globally unique bucket name

* **`realm` (required)**

  `string` — Code of the realm the bucket is in, such as \`eu\` or \`us\`

* **`object_count`**

  `number` — Number of objects stored in the bucket

* **`size_gb`**

  `number` — Total size of all objects in GB

**Example:**

```json
{
  "name": "my-app-uploads",
  "object_count": 42,
  "size_gb": 1,
  "created_at": "2024-01-15T14:10:27.114Z",
  "realm": "eu"
}
```

### BucketNameRequestDto

- **Type:**`object`

* **`bucket_name` (required)**

  `string` — Globally unique bucket name (S3 naming rules apply)

* **`location_code` (required)**

  `string` — Location code

**Example:**

```json
{
  "bucket_name": "my-app-uploads",
  "location_code": "FIN-03"
}
```

### BucketNameAvailabilityResponseDto

- **Type:**`object`

* **`is_available` (required)**

  `boolean` — Whether the bucket name is available for use

**Example:**

```json
{
  "is_available": true
}
```

### ContainerRegistryPricingResponseDto

- **Type:**`object`

* **`currency` (required)**

  `string`, possible values: `"usd", "eur"` — Currency

* **`price_per_month_per_gb` (required)**

  `number` — Price per GB per month

**Example:**

```json
{
  "price_per_month_per_gb": 0.2,
  "currency": "usd"
}
```

### GroupInstanceResponseDto

- **Type:**`object`

* **`hostname` (required)**

  `string`

* **`id` (required)**

  `string`

* **`on_reserved` (required)**

  `boolean`

* **`status` (required)**

  `string`

**Example:**

```json
{
  "id": "",
  "hostname": "",
  "status": "",
  "on_reserved": true
}
```

### InstanceGroupInterconnectResponseDto

- **Type:**`object`

* **`domain` (required)**

  `object` — InfiniBand island the group instances are placed on; \`null\` when the group has no island (\`type\` \`NONE\`).

* **`type` (required)**

  `string`, possible values: `"NONE", "INFINIBAND"` — \`INFINIBAND\` for a group on one InfiniBand island; \`NONE\` for a group not on an InfiniBand fabric.

**Example:**

```json
{
  "type": "NONE",
  "domain": {}
}
```

### InstanceGroupCapacityResponseDto

- **Type:**`object`

* **`enforce_max_size` (required)**

  `boolean`

* **`max_size` (required)**

  `object` — Maximum group size; \`null\` when the group has no size cap. With \`enforce\_max\_size\`, creating a group instance at this size answers 409.

* **`min_size` (required)**

  `number`

* **`reserved` (required)**

  `number`

* **`reserved_free` (required)**

  `number`

**Example:**

```json
{
  "reserved": 1,
  "reserved_free": 1,
  "min_size": 1,
  "max_size": {},
  "enforce_max_size": true
}
```

### InstanceGroupReservationResponseDto

- **Type:**`object`

* **`instance_id` (required)**

  `object` — The group instance on this reserved host; \`null\` when none runs on it (\`state\` tells whether the host is empty or used otherwise).

* **`state` (required)**

  `string`, possible values: `"empty", "occupied", "occupied_spot", "spot_backfill", "occupied_foreign"`

**Example:**

```json
{
  "state": "empty",
  "instance_id": {}
}
```

### InstanceGroupResponseDto

- **Type:**`object`

* **`capacity` (required)**

  `object`

  - **`enforce_max_size` (required)**

    `boolean`

  - **`max_size` (required)**

    `object` — Maximum group size; \`null\` when the group has no size cap. With \`enforce\_max\_size\`, creating a group instance at this size answers 409.

  - **`min_size` (required)**

    `number`

  - **`reserved` (required)**

    `number`

  - **`reserved_free` (required)**

    `number`

* **`created_at` (required)**

  `string`, format: `date-time`

* **`deleted_at` (required)**

  `object` — Non-null only on a tombstoned group. Public and internal reads return live groups only.

* **`description` (required)**

  `object` — Free-text description; \`null\` when the group has none.

* **`id` (required)**

  `string`

* **`instance_type` (required)**

  `string`

* **`instances` (required)**

  `array`

  **Items:**

  - **`hostname` (required)**

    `string`

  - **`id` (required)**

    `string`

  - **`on_reserved` (required)**

    `boolean`

  - **`status` (required)**

    `string`

* **`interconnect` (required)**

  `object`

  - **`domain` (required)**

    `object` — InfiniBand island the group instances are placed on; \`null\` when the group has no island (\`type\` \`NONE\`).

  - **`type` (required)**

    `string`, possible values: `"NONE", "INFINIBAND"` — \`INFINIBAND\` for a group on one InfiniBand island; \`NONE\` for a group not on an InfiniBand fabric.

* **`location_code` (required)**

  `string`

* **`management` (required)**

  `string`, possible values: `"EXTERNAL"`

* **`name` (required)**

  `string`

* **`project_id` (required)**

  `string`

* **`reservations` (required)**

  `array`

  **Items:**

  - **`instance_id` (required)**

    `object` — The group instance on this reserved host; \`null\` when none runs on it (\`state\` tells whether the host is empty or used otherwise).

  - **`state` (required)**

    `string`, possible values: `"empty", "occupied", "occupied_spot", "spot_backfill", "occupied_foreign"`

* **`size` (required)**

  `number` — Number of live instances in the group.

* **`template` (required)**

  `object` — The instance template stored by the group.

* **`updated_at` (required)**

  `string`, format: `date-time`

**Example:**

```json
{
  "id": "",
  "instances": [
    {
      "id": "",
      "hostname": "",
      "status": "",
      "on_reserved": true
    }
  ],
  "size": 1,
  "project_id": "",
  "name": "",
  "description": {},
  "location_code": "",
  "instance_type": "",
  "interconnect": {
    "type": "NONE",
    "domain": {}
  },
  "management": "EXTERNAL",
  "template": {},
  "capacity": {
    "reserved": 1,
    "reserved_free": 1,
    "min_size": 1,
    "max_size": {},
    "enforce_max_size": true
  },
  "reservations": [
    {
      "state": "empty",
      "instance_id": {}
    }
  ],
  "created_at": "",
  "updated_at": "",
  "deleted_at": {}
}
```

### InstanceGroupOsVolumeDto

- **Type:**`object`

* **`size` (required)**

  `number` — Default and minimum OS volume size in GB for instances created in this group.

**Example:**

```json
{
  "size": 200
}
```

### InstanceGroupTemplateDto

- **Type:**`object`

* **`image` (required)**

  `string` — Default image for instances created in this group: an image type or a detached OS volume ID. An instance may set its own \`image\`.

* **`os_volume`**

  `object`

  - **`size` (required)**

    `number` — Default and minimum OS volume size in GB for instances created in this group.

* **`ssh_key_ids`**

  `array` — Default SSH keys for instances created in this group. An instance that sends its own \`ssh\_key\_ids\` gets only those keys; they are not added to these.

  **Items:**

  `string`

* **`startup_script_id`**

  `string` — Default startup script for instances created in this group. An instance that sends its own \`startup\_script\_id\` or inline \`startup\_script\` runs that instead.

**Example:**

```json
{
  "image": "ubuntu-24.04-cuda-12.8-docker",
  "os_volume": {
    "size": 200
  },
  "ssh_key_ids": [
    ""
  ],
  "startup_script_id": ""
}
```

### InstanceGroupCapacityDto

- **Type:**`object`

* **`enforce_max_size`**

  `boolean`, default: `false` — When true, group instance creation at max\_size is refused.

* **`max_size`**

  `object` — Advisory maximum size unless enforcement is enabled; \`null\` on update removes the cap. For InfiniBand groups, the selected island must have this many compatible hosts.

* **`min_size`**

  `number`, default: `0` — Advisory minimum size for the external group manager.

* **`reserved`**

  `number`, default: `0` — Whole hosts reserved for this group. Not yet available: a value above 0 answers 400.

**Example:**

```json
{
  "reserved": 0,
  "min_size": 0,
  "max_size": {},
  "enforce_max_size": false
}
```

### InstanceGroupInterconnectDto

- **Type:**`object`

* **`type` (required)**

  `string`, possible values: `"NONE", "INFINIBAND"`, default: `"NONE"`

**Example:**

```json
{
  "type": "NONE"
}
```

### CreateInstanceGroupDto

- **Type:**`object`

* **`instance_type` (required)**

  `string` — A known instance type code. Fixed for the life of the group.

* **`location_code` (required)**

  `string`

* **`name` (required)**

  `string`

* **`template` (required)**

  `object`

  - **`image` (required)**

    `string` — Default image for instances created in this group: an image type or a detached OS volume ID. An instance may set its own \`image\`.

  - **`os_volume`**

    `object`

    - **`size` (required)**

      `number` — Default and minimum OS volume size in GB for instances created in this group.

  - **`ssh_key_ids`**

    `array` — Default SSH keys for instances created in this group. An instance that sends its own \`ssh\_key\_ids\` gets only those keys; they are not added to these.

    **Items:**

    `string`

  - **`startup_script_id`**

    `string` — Default startup script for instances created in this group. An instance that sends its own \`startup\_script\_id\` or inline \`startup\_script\` runs that instead.

* **`capacity`**

  `object`

  - **`enforce_max_size`**

    `boolean`, default: `false` — When true, group instance creation at max\_size is refused.

  - **`max_size`**

    `object` — Advisory maximum size unless enforcement is enabled; \`null\` on update removes the cap. For InfiniBand groups, the selected island must have this many compatible hosts.

  - **`min_size`**

    `number`, default: `0` — Advisory minimum size for the external group manager.

  - **`reserved`**

    `number`, default: `0` — Whole hosts reserved for this group. Not yet available: a value above 0 answers 400.

* **`description`**

  `string`

* **`interconnect`**

  `object` — Capabilities required by every group instance, fixed for the life of the group. \`INFINIBAND\` is not yet available; \`NONE\` is the default.

* **`management`**

  `string`, possible values: `"EXTERNAL"`, default: `"EXTERNAL"`

**Example:**

```json
{
  "name": "hive-b300-pool-1",
  "description": "",
  "location_code": "FIN-02",
  "instance_type": "8B300.640S.176V",
  "management": "EXTERNAL",
  "template": {
    "image": "ubuntu-24.04-cuda-12.8-docker",
    "os_volume": {
      "size": 200
    },
    "ssh_key_ids": [
      ""
    ],
    "startup_script_id": ""
  },
  "capacity": {
    "reserved": 0,
    "min_size": 0,
    "max_size": {},
    "enforce_max_size": false
  },
  "interconnect": {
    "type": "NONE"
  }
}
```

### MutableInstanceGroupTemplateDto

- **Type:**`object`

* **`image`**

  `string` — Default image for instances created in this group from now on: an image type or a detached OS volume ID. Existing instances keep their image.

* **`os_volume`**

  `object` — Default and minimum OS volume size for instances created in this group from now on; \`null\` removes it. Existing instances keep their volumes.

  **All of:**

  - **`size` (required)**

    `number` — Default and minimum OS volume size in GB for instances created in this group.

* **`ssh_key_ids`**

  `array`

  **Items:**

  `string`

* **`startup_script_id`**

  `object` — Default startup script for instances created from this group; \`null\` removes it.

**Example:**

```json
{
  "ssh_key_ids": [
    ""
  ],
  "startup_script_id": {},
  "image": "ubuntu-24.04-cuda-12.8-docker",
  "os_volume": {
    "size": 200
  }
}
```

### UpdateInstanceGroupDto

- **Type:**`object`

* **`capacity`**

  `object`

  - **`enforce_max_size`**

    `boolean`, default: `false` — When true, group instance creation at max\_size is refused.

  - **`max_size`**

    `object` — Advisory maximum size unless enforcement is enabled; \`null\` on update removes the cap. For InfiniBand groups, the selected island must have this many compatible hosts.

  - **`min_size`**

    `number`, default: `0` — Advisory minimum size for the external group manager.

  - **`reserved`**

    `number`, default: `0` — Whole hosts reserved for this group. Not yet available: a value above 0 answers 400.

* **`description`**

  `object` — Free-text description; \`null\` clears it.

* **`name`**

  `string`

* **`template`**

  `object` — Mutable template defaults.

**Example:**

```json
{
  "name": "",
  "description": {},
  "template": {
    "ssh_key_ids": [
      ""
    ],
    "startup_script_id": {},
    "image": "ubuntu-24.04-cuda-12.8-docker",
    "os_volume": {
      "size": 200
    }
  },
  "capacity": {
    "reserved": 0,
    "min_size": 0,
    "max_size": {},
    "enforce_max_size": false
  }
}
```
