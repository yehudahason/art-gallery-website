"use strict";

const mapElement = document.getElementById("map");
const fallback = document.getElementById("map-fallback");

if (mapElement && fallback && window.L) {
  initializeMap(mapElement, fallback, window.L);
}

function initializeMap(element, fallbackImage, leaflet) {
  const coordinates = [41.481469, -71.310429];
  const map = leaflet.map(element, {
    zoomControl: false,
    scrollWheelZoom: false,
  }).setView(coordinates, 15);

  leaflet.control.zoom({ position: "bottomleft" }).addTo(map);

  const tiles = leaflet.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
  });

  // Keep the supplied static map visible until interactive tiles are available.
  tiles.once("tileload", () => {
    element.classList.add("map-ready");
    element.removeAttribute("inert");
    fallbackImage.hidden = true;
  });
  tiles.addTo(map);

  leaflet.marker(coordinates, {
    alt: "Modern Art Gallery, 99 King Street",
    title: "Modern Art Gallery, 99 King Street",
  }).addTo(map)
    .bindPopup("<strong>99 King Street</strong><br>Newport, RI 02840")
    .openPopup();
}
