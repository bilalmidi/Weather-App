const API = "https://api.open-meteo.com/v1/forecast";
const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
const els = {
  form: document.querySelector("#search-form"),
  input: document.querySelector("#city-input"),
  location: document.querySelector("#location-button"),
  status: document.querySelector("#status"),
  content: document.querySelector("#weather-content"),
  city: document.querySelector("#city-name"),
  date: document.querySelector("#date-label"),
  temp: document.querySelector("#temperature"),
  condition: document.querySelector("#condition"),
  symbol: document.querySelector("#weather-symbol"),
  feels: document.querySelector("#feels-like"),
  humidity: document.querySelector("#humidity"),
  wind: document.querySelector("#wind"),
  pressure: document.querySelector("#pressure"),
  uv: document.querySelector("#uv"),
  forecast: document.querySelector("#forecast-grid")
};

let currentWeather = null;
let unit = "celsius";

const weatherTypes = {
  0: ["Clear sky", "☀️"], 1: ["Mainly clear", "🌤️"], 2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"], 45: ["Fog", "🌫️"], 48: ["Rime fog", "🌫️"],
  51: ["Light drizzle", "🌦️"], 53: ["Drizzle", "🌦️"], 55: ["Heavy drizzle", "🌧️"],
  56: ["Freezing drizzle", "🌧️"], 57: ["Heavy freezing drizzle", "🌧️"],
  61: ["Light rain", "🌦️"], 63: ["Rain", "🌧️"], 65: ["Heavy rain", "🌧️"],
  66: ["Freezing rain", "🌧️"], 67: ["Heavy freezing rain", "🌧️"],
  71: ["Light snow", "🌨️"], 73: ["Snow", "🌨️"], 75: ["Heavy snow", "❄️"],
  77: ["Snow grains", "❄️"], 80: ["Rain showers", "🌦️"], 81: ["Showers", "🌧️"],
  82: ["Heavy showers", "⛈️"], 85: ["Snow showers", "🌨️"], 86: ["Heavy snow showers", "❄️"],
  95: ["Thunderstorm", "⛈️"], 96: ["Thunderstorm with hail", "⛈️"], 99: ["Severe thunderstorm", "⛈️"]
};

function weatherInfo(code) {
  return weatherTypes[code] || ["Weather conditions", "🌡️"];
}
function setStatus(message, isError = false) {
  els.status.textContent = message;
  els.status.classList.toggle("error", isError);
}
function celsiusToFahrenheit(value) {
  return Math.round((value * 9) / 5 + 32);
}
function displayTemp(value) {
  return unit === "celsius" ? Math.round(value) : celsiusToFahrenheit(value);
}
function formatDay(dateString) {
  return new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(new Date(dateString + "T12:00:00"));
}

async function findCity(name) {
  const url = new URL(GEOCODING_API);
  url.search = new URLSearchParams({ name, count: "1", language: "en", format: "json" });
  const response = await fetch(url);
  if (!response.ok) throw new Error("City search is temporarily unavailable. Please try again.");
  const data = await response.json();
  if (!data.results?.length) throw new Error("We couldn't find that city. Check the spelling and try again.");
  return data.results[0];
}

async function getWeather(place) {
  const url = new URL(API);
  url.search = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,pressure_msl,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,uv_index_max",
    forecast_days: "5",
    timezone: "auto"
  });
  const response = await fetch(url);
  if (!response.ok) throw new Error("Weather data couldn't be loaded. Please try again.");
  return response.json();
}

function renderForecast(daily) {
  els.forecast.replaceChildren();
  daily.time.forEach((date, index) => {
    const [description, icon] = weatherInfo(daily.weather_code[index]);
    const card = document.createElement("article");
    card.className = "forecast-card";
    const day = document.createElement("p");
    day.className = "forecast-day";
    day.textContent = index === 0 ? "Today" : formatDay(date);
    const symbol = document.createElement("div");
    symbol.className = "forecast-symbol";
    symbol.textContent = icon;
    symbol.setAttribute("aria-label", description);
    const condition = document.createElement("p");
    condition.className = "forecast-condition";
    condition.textContent = description;
    const range = document.createElement("p");
    range.className = "forecast-range";
    range.textContent = `${displayTemp(daily.temperature_2m_max[index])}° / ${displayTemp(daily.temperature_2m_min[index])}°`;
    card.append(day, symbol, condition, range);
    els.forecast.append(card);
  });
}

function render() {
  if (!currentWeather) return;
  const { place, data } = currentWeather;
  const now = data.current;
  const [description, icon] = weatherInfo(now.weather_code);
  els.city.textContent = [place.name, place.admin1, place.country].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(", ");
  els.date.textContent = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(new Date(now.time));
  els.temp.textContent = `${displayTemp(now.temperature_2m)}°${unit === "celsius" ? "C" : "F"}`;
  els.condition.textContent = description;
  els.symbol.textContent = icon;
  els.feels.textContent = `Feels like ${displayTemp(now.apparent_temperature)}°${unit === "celsius" ? "C" : "F"}`;
  els.humidity.textContent = `${now.relative_humidity_2m}%`;
  els.wind.textContent = `${Math.round(now.wind_speed_10m)} km/h`;
  els.pressure.textContent = `${Math.round(now.pressure_msl)} hPa`;
  els.uv.textContent = data.daily.uv_index_max[0] ?? "—";
  renderForecast(data.daily);
}

async function loadForPlace(place) {
  setStatus("Gathering the latest forecast…");
  els.content.hidden = true;
  try {
    const data = await getWeather(place);
    currentWeather = { place, data };
    render();
    els.content.hidden = false;
    setStatus("Forecast updated. Conditions can change, so check back later.");
  } catch (error) {
    setStatus(error.message || "Something went wrong. Please try again.", true);
  }
}

els.form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const city = els.input.value.trim();
  if (!city) return;
  const button = els.form.querySelector(".search-button");
  button.disabled = true;
  try {
    const place = await findCity(city);
    await loadForPlace(place);
  } catch (error) {
    setStatus(error.message, true);
  } finally {
    button.disabled = false;
  }
});

els.location.addEventListener("click", () => {
  if (!navigator.geolocation) {
    setStatus("Your browser doesn't support location services. Search for a city instead.", true);
    return;
  }
  setStatus("Finding your location…");
  navigator.geolocation.getCurrentPosition(async ({ coords }) => {
    await loadForPlace({ name: "Your location", latitude: coords.latitude, longitude: coords.longitude });
  }, () => setStatus("Location access was unavailable. Allow location permission or search for a city.", true), {
    enableHighAccuracy: false, timeout: 10000, maximumAge: 300000
  });
});

document.querySelectorAll(".unit-button").forEach((button) => {
  button.addEventListener("click", () => {
    unit = button.dataset.unit;
    document.querySelectorAll(".unit-button").forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    render();
  });
});

// Show a useful local forecast on first visit when possible.
findCity("Casablanca").then(loadForPlace).catch(() => {
  setStatus("Search for a city to see its forecast.");
});