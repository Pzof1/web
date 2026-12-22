const forecastEndpoint = "https://api.open-meteo.com/v1/forecast";

async function requestJson(endpoint, parameters, signal) {
  const url = new URL(endpoint);
  url.search = new URLSearchParams(parameters);
  const timeout = AbortSignal.timeout(10000);
  const response = await fetch(url, {
    cache: "no-store",
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout
  });
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.json();
}

export async function fetchForecast(location) {
  const weather = await requestJson(forecastEndpoint, {
    latitude: location.latitude,
    longitude: location.longitude,
    timezone: "auto",
    forecast_days: 3,
    current: "temperature_2m,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min"
  });

  if (!weather.current || !Array.isArray(weather.daily?.time) || weather.daily.time.length !== 3
    || weather.daily.time.some((date) => typeof date !== "string" || !Number.isFinite(Date.parse(date)))) {
    throw new Error("В ответе отсутствует прогноз на три дня");
  }

  return {
    temperature: weather.current.temperature_2m,
    code: weather.current.weather_code,
    wind: weather.current.wind_speed_10m,
    days: weather.daily.time.map((date, index) => ({
      date,
      code: weather.daily.weather_code?.[index],
      maximum: weather.daily.temperature_2m_max?.[index],
      minimum: weather.daily.temperature_2m_min?.[index]
    })),
    receivedAt: Date.now()
  };
}

export async function searchCities(query, signal) {
  const search = await requestJson("https://geocoding-api.open-meteo.com/v1/search", {
    name: query,
    count: 12,
    language: "ru"
  }, signal);

  return (search.results ?? [])
    .filter((place) => place.feature_code?.startsWith("PPL")
      && Number.isInteger(place.id)
      && Number.isFinite(place.latitude) && Number.isFinite(place.longitude))
    .slice(0, 6)
    .map((city) => ({
      id: String(city.id),
      name: city.name,
      detail: [...new Set([city.admin1, city.country])].filter((label) => label && label !== city.name).join(", "),
      latitude: city.latitude,
      longitude: city.longitude
    }));
}
