const locationName = document.querySelector("#location-name");
const locationDetail = document.querySelector("#location-detail");
const current = document.querySelector("#current");
const temperature = document.querySelector("#temperature");
const condition = document.querySelector("#condition");
const wind = document.querySelector("#wind");
const status = document.querySelector("#weather-status");
const daily = document.querySelector("#daily");
const days = document.querySelector("#days");

const dayLabels = ["Сегодня", "Завтра", "Послезавтра"];
const dayFormat = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short", timeZone: "UTC" });
const timeFormat = new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit" });
const conditions = [
  [[0], "Ясно", "☀️"],
  [[1, 2], "Малооблачно", "🌤️"],
  [[3], "Пасмурно", "☁️"],
  [[45, 48], "Туман", "🌫️"],
  [[51, 53, 55, 56, 57], "Морось", "🌦️"],
  [[61, 63, 65, 66, 67, 80, 81, 82], "Дождь", "🌧️"],
  [[71, 73, 75, 77, 85, 86], "Снег", "🌨️"],
  [[95, 96, 99], "Гроза", "⛈️"]
];

function conditionFor(code) {
  return conditions.find(([codes]) => codes.includes(code)) ?? [[], "Нет данных", "—"];
}

function degrees(value) {
  return Number.isFinite(value) ? String(Math.round(value)).replace("-", "−") + "°" : "—";
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

function dayCard(day, index) {
  const [, label, symbol] = conditionFor(day.code);
  const card = element("article", "day", "");
  const heading = element("h3", "", dayLabels[index]);
  const date = element("time", "day-date", dayFormat.format(new Date(day.date + "T00:00:00Z")));
  date.dateTime = day.date;
  heading.append(date);

  const summary = element("p", "day-condition", "");
  const icon = element("span", "day-icon", symbol);
  icon.setAttribute("aria-hidden", "true");
  summary.append(icon, document.createTextNode(label));

  const range = element("p", "day-range", "");
  const high = element("span", "", degrees(day.maximum));
  const low = element("span", "", degrees(day.minimum));
  high.setAttribute("aria-label", "Максимум " + high.textContent);
  low.setAttribute("aria-label", "Минимум " + low.textContent);
  range.append(high, low);
  card.append(heading, summary, range);
  return card;
}

export function renderForecast(location, entry = {}) {
  const data = entry.data;
  locationName.textContent = location?.name || "Выберите город";
  locationDetail.textContent = location?.detail || "";
  current.hidden = !data;
  daily.hidden = !data;

  if (data) {
    temperature.textContent = degrees(data.temperature);
    condition.textContent = conditionFor(data.code)[1];
    wind.textContent = Number.isFinite(data.wind) ? "Ветер " + Math.round(data.wind) + " км/ч" : "";
    days.replaceChildren(...data.days.map(dayCard));
  } else {
    days.replaceChildren();
  }

  status.dataset.state = entry.status || "idle";
  if (entry.status === "loading") {
    status.textContent = "Загружаем прогноз…";
  } else if (entry.status === "error") {
    status.textContent = data
      ? "Не удалось обновить прогноз. Показаны предыдущие данные."
      : "Не удалось загрузить прогноз. Нажмите «Обновить», чтобы повторить.";
  } else if (data) {
    status.textContent = "Обновлено в " + timeFormat.format(data.receivedAt);
  } else {
    status.textContent = entry.message || "";
  }
}
