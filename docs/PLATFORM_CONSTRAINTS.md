# Platform constraints

Verified vendor facts. Check here before assuming a vendor can do something.

Every entry is tagged VERIFIED (a source was read and is linked) or ASSERTED
(not yet checked). Do not promote an ASSERTED line to VERIFIED without adding
the source. If a fact is missing, say it is missing rather than filling it.

Re-read the linked source before treating a VERIFIED line as current.

## LinkedIn (Posts, Videos, Images APIs)
Read by agent 2026-12-03 at learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/ (posts-api, videos-api, images-api, vector-asset-api).
- VERIFIED: posts go to POST https://api.linkedin.com/rest/posts with headers `LinkedIn-Version: YYYYMM` and `X-Restli-Protocol-Version: 2.0.0`; the new post's urn comes back in the `x-restli-id` header (posts-api)
- VERIFIED: posting as a member needs `w_member_social`; as a page, `w_organization_social` and an ADMINISTRATOR, DIRECT_SPONSORED_CONTENT_POSTER or CONTENT_ADMIN role on the page (posts-api)
- VERIFIED: a video is initializeUpload, a PUT per part in `uploadInstructions` collecting each `etag`, then finalizeUpload with the etags in order; the video part PUT must not carry the OAuth token, the image PUT must (videos-api, vector-asset-api)
- VERIFIED: a video is MP4, 3 seconds to 30 minutes, 75 KB to 500 MB; its status reads PROCESSING, PROCESSING_FAILED, AVAILABLE or WAITING_UPLOAD (videos-api)
- VERIFIED: the docs' newest version moniker is li-lms-2026-11 (202611); version 202601 is sunset on 2027-01-15 (deprecation notice on all three pages)
- ASSERTED: a post pointing at a video that is not yet AVAILABLE is refused (the error table lists MEDIA_ASSET_WAITING_UPLOAD but does not say so outright), so the client waits for AVAILABLE
- ASSERTED: access tokens last 60 days (LinkedIn's OAuth docs, not read)

## Instagram (Meta content publishing)
Read by agent 2026-12-03 at developers.facebook.com/docs/instagram-platform/content-publishing/ and the IG User media, media_publish, IG Container and IG Media references.
- VERIFIED: POST /{ig-user-id}/media makes a container (`image_url`, or `media_type=REELS` with `video_url`, plus `caption` and `share_to_feed`); poll `status_code` (EXPIRED, ERROR, FINISHED, IN_PROGRESS, PUBLISHED); POST /{ig-user-id}/media_publish with `creation_id`; the link is a second read of `permalink`
- VERIFIED: media must sit at a public URL when Instagram fetches it; there is no text-only post
- VERIFIED: graph.facebook.com for Facebook Login tokens (`instagram_basic`, `instagram_content_publish`), graph.instagram.com for Instagram Login tokens (`instagram_business_basic`, `instagram_business_content_publish`); the newest version in the reference is v27.0
- VERIFIED: Reels are MOV or MP4, H264 or HEVC, 3 seconds to 15 minutes, 23-60 fps, 300 MB at most, 9:16 recommended; photos are JPEG only, aspect 4:5 to 1.91:1
- VERIFIED: the publishing limit is stated twice and disagrees: 100 posts per 24 hours (content guide) and 50 (media_publish reference); GET /{ig-user-id}/content_publishing_limit reports the live number
- ASSERTED: Higgsfield covers are JPEG and its clips meet the Reel codec rules; not checked, so a PNG cover or a non-conforming clip fails at the container step and the channel falls back to posting by hand
