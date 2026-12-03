<!-- Source: https://docs.verda.com/storage/container-registry/tag-retention-rules-and-runs/index.md | fetched 2026-12-02 | verbatim copy -->

---
description: "Set retention rules in the Verda Container Registry to clean up old image tags automatically, then review exactly what each retention run has deleted."
revision_date: 03.09.2026
---

# Tag retention rules & retention runs

### Tag retention

Tag retention rules determine how long images (tags) are kept before deletion. Rules can be based on age, tag patterns, and repository patterns.

Retention runs are the events in which images are deleted or retained, based on the defined retention rules. If an image matches any of the retention rules (or one of its tags matches a rule) then it will be retained.

Runs can be triggered manually or scheduled.  
We recommend testing your tag retention rules by manually triggering a dry run to see which images would have been retained (or deleted):

![](https://docs.verda.com/assets/container-registry-retention-runs.png)

!!! info
    Immutable tags (defined under tag immutability rules) won't be deleted during a retention run, even if they don't explicitly have a retention rule.

**Why use tag retention rules?**

1.  **Minimize Storage Costs**

    Container registries grow indefinitely if left unchecked. Retention rules automatically identify and delete old or unused artifacts—such as stale nightly builds or overwritten tags—preventing expensive storage bills and quota exhaustion.

2.  **Automate Repository Cleanup**

    Manual cleanup is tedious and prone to human error. Retention policies automate the lifecycle management of your images, systematically pruning ephemeral tags (like `feature-branch-v1`) while ensuring stable release tags remain untouched.

3.  **Improve Registry Performance**

    Bloated registries with thousands of stale images suffer from slower indexing and search speeds. Aggressively pruning old data ensures your CI/CD pipelines maintain fast, reliable interactions with the registry.

#### Examples:

Example 1: Retain all images in all repositories for a year:

![](https://docs.verda.com/assets/container-registry-retention-example-1.png)

Example 2: Delete all images (exclude all tags (\*\*) is equivalent to retain none) in repository ending in `playground`

![](https://docs.verda.com/assets/container-registry-retention-example-2.png)
