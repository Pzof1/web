const storageKey = "lab4-weather.locations.v1";

function isLocation(location) {
  return typeof location?.id === "string"
    && /^(geolocation|\d+)$/.test(location.id)
    && typeof location.name === "string" && location.name.trim() !== ""
    && typeof location.detail === "string"
    && Number.isFinite(location.latitude) && Math.abs(location.latitude) <= 90
    && Number.isFinite(location.longitude) && Math.abs(location.longitude) <= 180;
}

export function readLocations() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(saved?.locations)) return null;

    const byId = new Map();
    for (const location of saved.locations.filter(isLocation)) {
      if (!byId.has(location.id)) byId.set(location.id, location);
    }
    const locations = [...byId.values()];
    if (locations.length === 0) return null;

    return {
      locations,
      activeId: byId.has(saved.activeId) ? saved.activeId : locations[0].id
    };
  } catch {
    return null;
  }
}

export function saveLocations(locations, activeId) {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ locations, activeId }));
  } catch {
    // Forecasts continue to work in the current session if storage is unavailable.
  }
}
