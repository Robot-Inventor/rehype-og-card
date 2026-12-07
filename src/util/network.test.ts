import { expect, it, vi } from "vitest";

it("should validate URL", async () => {
    vi.resetModules();
    const { isValidURL } = await import("./network.js");

    expect(isValidURL("https://example.com")).toBe(true);
    expect(isValidURL("http://example.com")).toBe(true);
    expect(isValidURL("HtTpS://example.com/path")).toBe(true);
});

it("should invalidate invalid URL", async () => {
    vi.resetModules();
    const { isValidURL } = await import("./network.js");

    expect(isValidURL("example.com")).toBe(false);
    expect(isValidURL("ftp://example.com")).toBe(false);
    expect(isValidURL("mailto:info@example.com")).toBe(false);
    expect(isValidURL("data:text/plain,Hello%2C%20World!")).toBe(false);
});

it("maps the preview result and sends the crawler user agent", async () => {
    vi.resetModules();
    const mockPreview = vi.fn().mockResolvedValue({
        description: "Description",
        favicon: "https://example.invalid/favicon.ico",
        image: "https://example.invalid/assets/og-image.png",
        imageAlt: "Alt text",
        imageHeight: 630,
        imageWidth: 1200,
        mediaType: "article",
        statusCode: 200,
        title: "Example title"
    });

    vi.doMock("linkpeek/node", () => ({
        preview: mockPreview
    }));

    const { getOGData } = await import("./network.js");
    const data = await getOGData("https://example.invalid/blog/post", "CustomAgent/1.0");

    expect(data).toStrictEqual({
        OGImageAlt: "Alt text",
        OGImageHeight: 630,
        OGImageURL: "https://example.invalid/assets/og-image.png",
        OGImageWidth: 1200,
        description: "Description",
        displayURL: "https://example.invalid/blog/post",
        faviconURL: "https://example.invalid/favicon.ico",
        title: "Example title",
        url: "https://example.invalid/blog/post"
    });
    expect(mockPreview).toHaveBeenCalledWith(
        "https://example.invalid/blog/post",
        expect.objectContaining({ userAgent: "CustomAgent/1.0" })
    );

    vi.doUnmock("linkpeek/node");
    vi.resetModules();
    vi.clearAllMocks();
});

it("returns null when image response is not ok", async () => {
    vi.resetModules();
    const { downloadImage } = await import("./network.js");

    const result = await downloadImage({
        cacheMaxAge: 1000,
        directory: "./.cache/forbidden-image",
        url: "http://127.0.0.1:3456/forbidden-image",
        userAgent: "rehype-og-card-test"
    });

    expect(result).toBeNull();
});
