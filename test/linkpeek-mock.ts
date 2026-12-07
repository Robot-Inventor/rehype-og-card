import type * as Linkpeek from "linkpeek/node";
import { vi } from "vitest";

// linkpeek blocks requests to loopback addresses to prevent SSRF,
// but the integration tests fetch a fixture server on 127.0.0.1.
// Allow private addresses here and let the real fetcher and parser run.
vi.mock("linkpeek/node", async (importOriginal) => {
    const linkpeek = await importOriginal<typeof Linkpeek>();

    return {
        ...linkpeek,
        preview: async (...[url, options]: Parameters<typeof linkpeek.preview>): ReturnType<typeof linkpeek.preview> =>
            await linkpeek.preview(url, { ...options, allowPrivateIPs: true })
    };
});
