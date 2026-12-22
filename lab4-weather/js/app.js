import { fetchForecast } from "./api.js";
import { setUpCitySearch } from "./city-search.js";
import { renderForecast } from "./forecast-view.js";
import { readLocations, saveLocations } from "./preferences.js";

const refresh = document.querySelector("#refresh");
const dashboard = document.querySelector(".dashboard");
const form = document.querySelector("#city-form");
const addButton = document.querySelector("#add-city");
const list = document.querySelector("#location-list");
const locations = [];
const forecasts = new Map();
let activeId = null;
let refreshing = false;

function locate() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Геолокация недоступна"));
      return;
    }
    navigator.geolocation.getCurrentPosition(({ coords }) => resolve({
      id: "geolocation",
      name: "Текущее местоположение",
      detail: "",
      latitude: coords.latitude,
      longitude: coords.longitude
    }), reject, { timeout: 10000 });
  });
}

function renderSelection() {
  const location = locations.find(({ id }) => id === activeId);
  renderForecast(location, forecasts.get(activeId));
  refresh.disabled = refreshing || locations.length === 0;
  for (const button of list.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.id === activeId));
  }
}

async function loadWeather(location) {
  const pending = { status: "loading", data: forecasts.get(location.id)?.data };
  forecasts.set(location.id, pending);
  if (activeId === location.id) renderSelection();

  let result;
  try {
    result = { status: "success", data: await fetchForecast(location) };
  } catch {
    result = { status: "error", data: pending.data };
  }

  if (forecasts.get(location.id) === pending) {
    forecasts.set(location.id, result);
    if (activeId === location.id) renderSelection();
  }
}

function locationOption(location) {
  const item = document.createElement("li");
  const button = document.createElement("button");
  button.className = "location-button";
  button.type = "button";
  button.dataset.id = location.id;
  const title = document.createElement("strong");
  title.textContent = location.name;
  button.append(title);
  if (location.detail) {
    const detail = document.createElement("span");
    detail.textContent = location.detail;
    button.append(detail);
  }
  button.addEventListener("click", () => {
    selectLocation(location.id);
  });
  item.append(button);
  return item;
}

function enableLocations() {
  list.hidden = false;
  form.hidden = false;
  addButton.textContent = "Добавить город";
  dashboard.classList.remove("no-location");
}

function selectLocation(id) {
  activeId = id;
  saveLocations(locations, activeId);
  renderSelection();
}

function addLocation(location) {
  if (locations.some(({ id }) => id === location.id)) return "Этот город уже добавлен.";

  locations.push(location);
  list.append(locationOption(location));
  enableLocations();
  selectLocation(location.id);
  loadWeather(location);
}

async function refreshAll() {
  refreshing = true;
  refresh.disabled = true;
  try {
    await Promise.all(locations.map(loadWeather));
  } finally {
    refreshing = false;
    renderSelection();
  }
}

async function start() {
  setUpCitySearch(addLocation);
  refresh.addEventListener("click", refreshAll);

  const saved = readLocations();
  if (saved) {
    locations.push(...saved.locations);
    activeId = saved.activeId;
    list.replaceChildren(...locations.map(locationOption));
    enableLocations();
    refreshAll();
    return;
  }

  try {
    addLocation(await locate());
  } catch {
    form.hidden = false;
    renderForecast(null, { message: "Геолокация недоступна. Введите название города." });
  }
}

start();
