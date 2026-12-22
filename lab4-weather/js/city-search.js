import { searchCities } from "./api.js";

const form = document.querySelector("#city-form");
const input = document.querySelector("#city-query");
const error = document.querySelector("#city-error");
const status = document.querySelector("#city-status");
const options = document.querySelector("#city-options");

export function setUpCitySearch(onSelect) {
  let selected = null;
  let matches = [];
  let activeIndex = -1;
  let timer;
  let pendingSearch;
  let searchFailed = false;

  function setExpanded(expanded) {
    options.hidden = !expanded;
    input.setAttribute("aria-expanded", String(expanded));
    if (!expanded) {
      options.children[activeIndex]?.setAttribute("aria-selected", "false");
      activeIndex = -1;
      input.removeAttribute("aria-activedescendant");
    }
  }

  function showError(message = "") {
    error.textContent = message;
    error.hidden = !message;
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function choose(city) {
    selected = city;
    input.value = city.name;
    status.textContent = city.detail;
    showError();
    setExpanded(false);
    matches = [];
    input.focus();
  }

  function showOptions(cities) {
    matches = cities;
    options.replaceChildren(...cities.map((city, index) => {
      const item = document.createElement("li");
      item.id = "city-option-" + index;
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", "false");
      item.textContent = city.name;
      if (city.detail) {
        const detail = document.createElement("small");
        detail.textContent = city.detail;
        item.append(detail);
      }
      item.addEventListener("mousedown", (event) => event.preventDefault());
      item.addEventListener("click", () => choose(city));
      return item;
    }));
    setExpanded(cities.length > 0);
  }

  function startSearch() {
    const query = input.value.trim();
    clearTimeout(timer);
    pendingSearch?.abort();
    selected = null;
    searchFailed = false;
    status.textContent = "";
    showOptions([]);
    showError();
    if (query.length < 2) return;

    const controller = new AbortController();
    pendingSearch = controller;
    status.textContent = "Ищем города…";
    timer = setTimeout(async () => {
      try {
        const cities = await searchCities(query, controller.signal);
        if (controller.signal.aborted) return;
        status.textContent = "";
        showOptions(cities);
        if (!cities.length) showError("Город не найден. Проверьте название.");
      } catch {
        if (controller.signal.aborted) return;
        searchFailed = true;
        status.textContent = "";
        showError("Поиск недоступен. Повторите попытку.");
      }
    }, 280);
  }

  input.addEventListener("input", startSearch);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !options.hidden) {
      event.preventDefault();
      setExpanded(false);
      return;
    }

    if (event.key === "Enter" && !options.hidden && activeIndex >= 0) {
      event.preventDefault();
      choose(matches[activeIndex]);
      form.requestSubmit();
      return;
    }

    if (!matches.length || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    setExpanded(true);
    options.children[activeIndex]?.setAttribute("aria-selected", "false");
    const direction = event.key === "ArrowDown" ? 1 : -1;
    const start = activeIndex < 0 && direction < 0 ? 0 : activeIndex;
    activeIndex = (start + direction + matches.length) % matches.length;
    const option = options.children[activeIndex];
    option.setAttribute("aria-selected", "true");
    input.setAttribute("aria-activedescendant", option.id);
    option.scrollIntoView({ block: "nearest" });
  });

  form.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !form.contains(event.relatedTarget)) setExpanded(false);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!selected) {
      if (searchFailed) {
        startSearch();
      } else if (error.hidden) {
        const message = input.value.trim().length < 2
          ? "Введите хотя бы две буквы."
          : "Выберите город из подсказок.";
        showError(message);
      }
      input.focus();
      return;
    }

    const problem = onSelect(selected);
    if (problem) {
      showError(problem);
      input.focus();
      return;
    }
    selected = null;
    status.textContent = "";
    form.reset();
    showError();
  });
}
