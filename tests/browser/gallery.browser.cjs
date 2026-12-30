const assert = require("node:assert/strict");
const { existsSync } = require("node:fs");
const path = require("node:path");
const { before, after, test } = require("node:test");
const { chromium } = require("playwright");
const axe = require("axe-core");

const root = path.resolve(__dirname, "../..");
const base = "https://gallery.test/art-gallery-website/";
let browser;

before(async () => {
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
});

// Use real project files under a GitHub Pages-style subpath. Block external
// resources so the checks do not depend on a live map, CDN or font service.
async function openPage(filename, width = 1440, options = {}) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    ...options,
  });
  await page.route("**/*", async (route) => {
    const url = route.request().url();
    if (!url.startsWith(base)) return route.abort();
    const filename = new URL(url).pathname.slice("/art-gallery-website/".length);
    const file = path.resolve(root, filename || "index.html");
    if (!file.startsWith(root + path.sep) || !existsSync(file)) return route.abort();
    return route.fulfill({ path: file });
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(base + filename);
  return { page, errors };
}

test("both pages have no horizontal overflow and retain named headings across screen sizes", async () => {
  for (const width of [320, 375, 768, 1024, 1168, 1440]) {
    for (const filename of ["index.html", "location.html"]) {
      const { page, errors } = await openPage(filename, width);
      try {
        assert.equal(await page.getByRole("heading", {
          level: 1,
          name: filename === "index.html" ? "Modern Art Gallery" : "Our location",
        }).count(), 1, `${filename} at ${width}px`);
        assert.ok(await page.evaluate(() =>
          document.documentElement.scrollWidth <= window.innerWidth),
          `${filename} overflows at ${width}px`);
        assert.ok(await page.locator("img").evaluateAll((images) =>
          images.every((image) => image.complete && image.naturalWidth > 0)));
        assert.deepEqual(errors, []);
      } finally {
        await page.close();
      }
    }
  }
});

test("keyboard users can navigate between both pages and bypass the map", async () => {
  const { page } = await openPage("index.html", 375);
  try {
    await page.keyboard.press("Tab");
    const location = page.getByRole("link", { name: "Our location" });
    assert.equal(await location.evaluate((el) => el === document.activeElement), true);
    assert.notEqual(await location.evaluate((el) => getComputedStyle(el).outlineStyle), "none");
    await page.keyboard.press("Enter");
    await page.waitForURL(base + "location.html");

    await page.keyboard.press("Tab");
    assert.equal(await page.getByRole("link", { name: "Back to home" })
      .evaluate((el) => el === document.activeElement), true);
    await page.keyboard.press("Tab");
    assert.equal(await page.getByRole("link", { name: "Skip map to gallery address" })
      .evaluate((el) => el === document.activeElement), true);
    await page.keyboard.press("Enter");
    assert.equal(await page.locator("#location-title").evaluate((el) =>
      el === document.activeElement), true);
    await page.keyboard.press("Tab");
    assert.equal(await page.getByRole("link", { name: "Facebook" })
      .evaluate((el) => el === document.activeElement), true);

    await page.getByRole("link", { name: "Back to home" }).focus();
    await page.keyboard.press("Enter");
    await page.waitForURL(base + "index.html");
  } finally {
    await page.close();
  }
});

test("the map alternative remains visible when external assets fail", async () => {
  const { page, errors } = await openPage("location.html", 375);
  try {
    assert.equal(await page.locator("#map-fallback").isVisible(), true);
    assert.equal(await page.locator("#map").isVisible(), false);
    assert.equal(await page.getByRole("region", { name: /Interactive map/ }).count(), 0);
    assert.equal(await page.getByRole("heading", { name: "99 King Street" }).isVisible(), true);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
});

test("axe reports no WCAG A/AA violations on the standalone pages", async () => {
  for (const width of [375, 1440]) {
    for (const filename of ["index.html", "location.html"]) {
      const { page } = await openPage(filename, width);
      try {
        await page.addScriptTag({ content: axe.source });
        const results = await page.evaluate(() => axe.run({
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
        }));
        assert.deepEqual(results.violations.map(({ id, nodes }) => ({
          id, targets: nodes.map((node) => node.target),
        })), [], `${filename} at ${width}px`);
      } finally {
        await page.close();
      }
    }
  }
});
