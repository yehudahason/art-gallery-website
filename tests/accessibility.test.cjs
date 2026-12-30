const assert = require("node:assert/strict");
const { existsSync, readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { JSDOM } = require("jsdom");

const root = path.resolve(__dirname, "..");
const script = readFileSync(path.join(root, "script.js"), "utf8");

function openPage(filename) {
  return new JSDOM(readFileSync(path.join(root, filename), "utf8"), {
    url: `https://example.test/art-gallery-website/${filename}`,
    runScripts: "outside-only",
  });
}

test("both pages have a single main landmark, a named h1 and valid image assets", () => {
  for (const filename of ["index.html", "location.html"]) {
    const dom = openPage(filename);
    const { document } = dom.window;
    assert.equal(document.documentElement.lang, "en");
    assert.equal(document.querySelectorAll("main").length, 1);
    assert.equal(document.querySelectorAll("h1").length, 1);
    assert.ok(document.querySelector("h1").textContent.trim());
    assert.ok(document.title.includes("Modern Art Gallery"));
    for (const img of document.querySelectorAll("img")) {
      assert.ok(img.hasAttribute("alt"), img.outerHTML);
      assert.ok(existsSync(path.resolve(root, img.getAttribute("src"))), img.src);
    }
    for (const source of document.querySelectorAll("[srcset]")) {
      for (const candidate of source.getAttribute("srcset").split(",")) {
        const file = candidate.trim().split(/\s+/)[0];
        assert.ok(existsSync(path.resolve(root, file)), file);
      }
    }
    dom.window.close();
  }
});

test("navigation works relative to a project deployment path", () => {
  const home = openPage("index.html");
  const location = openPage("location.html");

  assert.equal(home.window.document.querySelector(".location-con").href,
    "https://example.test/art-gallery-website/location.html");
  assert.equal(location.window.document.querySelector(".back-link").href,
    "https://example.test/art-gallery-website/index.html");

  for (const dom of [home, location]) {
    const links = dom.window.document.querySelectorAll('nav[aria-label="Social media"] a');
    assert.deepEqual([...links].map((link) => link.getAttribute("aria-label")),
      ["Facebook", "Instagram", "Twitter"]);
    assert.ok([...links].every((link) => link.querySelector("img").alt === ""));
    dom.window.close();
  }
});

test("home page does not load the map library or script", () => {
  const dom = openPage("index.html");
  assert.equal(dom.window.document.querySelectorAll("script").length, 0);
  assert.doesNotThrow(() => dom.window.eval(script));
  dom.window.close();
});

test("location page provides a map alternative, keyboard bypass and correct heading levels", () => {
  const dom = openPage("location.html");
  const { document } = dom.window;
  const skip = document.querySelector(".skip-map");
  const heading = document.querySelector(skip.getAttribute("href"));
  assert.equal(heading.tagName, "H1");
  assert.equal(heading.tabIndex, -1);
  assert.equal(document.querySelector(".right-con h2").textContent, "99 King Street");
  assert.match(document.querySelector("address").textContent, /RI 02840/);
  assert.ok(document.querySelector("#map-fallback img").alt.includes("Newport"));
  assert.ok(document.getElementById("map").hasAttribute("inert"));
  assert.doesNotThrow(() => dom.window.eval(script));
  assert.equal(document.getElementById("map-fallback").hidden, false);
  dom.window.close();
});

test("map only replaces the fallback after a successful tile and has accessible controls", () => {
  const dom = openPage("location.html");
  const { document } = dom.window;
  let tileLoad;
  let initialView;
  let markerOptions;
  let tileOptions;
  let mapOptions;
  let zoomPosition;
  let markerPosition;

  const map = {
    setView(coordinates, zoom) {
      initialView = [Array.from(coordinates), zoom];
      return this;
    },
  };

  dom.window.L = {
    map(element, options) {
      assert.equal(element.id, "map");
      mapOptions = options;
      return map;
    },
    control: {
      zoom(options) {
        zoomPosition = options.position;
        return { addTo: () => {} };
      },
    },
    tileLayer(url, options) {
      assert.match(url, /^https:\/\/tile\.openstreetmap\.org/);
      tileOptions = options;
      return {
        once(event, callback) {
          assert.equal(event, "tileload");
          tileLoad = callback;
        },
        addTo() {},
      };
    },
    marker(coordinates, options) {
      markerPosition = Array.from(coordinates);
      markerOptions = options;
      return {
        addTo() { return this; },
        bindPopup() { return this; },
        openPopup() { return this; },
      };
    },
  };

  dom.window.eval(script);
  assert.deepEqual(initialView, [[41.481469, -71.310429], 15]);
  assert.deepEqual(markerPosition, initialView[0]);
  assert.equal(mapOptions.scrollWheelZoom, false);
  assert.equal(zoomPosition, "bottomleft");
  assert.match(tileOptions.attribution, /OpenStreetMap contributors/);
  assert.match(markerOptions.alt, /99 King Street/);
  assert.equal(document.getElementById("map-fallback").hidden, false);
  assert.equal(document.getElementById("map").classList.contains("map-ready"), false);

  tileLoad();
  assert.equal(document.getElementById("map-fallback").hidden, true);
  assert.equal(document.getElementById("map").hasAttribute("inert"), false);
  assert.equal(document.getElementById("map").classList.contains("map-ready"), true);

  dom.window.close();
});
