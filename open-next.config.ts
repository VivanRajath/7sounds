import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Every page is rendered per request (fresh security nonce), so no page cache storage is needed.
export default defineCloudflareConfig({});
