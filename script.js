// TripWeather — live destination weather using the Open-Meteo API (no key needed)
// Flow: city name -> geocoding API (lat/lon) -> forecast API -> render

// WMO weather codes -> human description + emoji
const WEATHER_CODES = {
  0: ["Clear sky", "☀️"],
  1: ["Mainly clear", "🌤️"],
  2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"],
  45: ["Fog", "🌫️"],
  48: ["Icy fog", "🌫️"],
  51: ["Light drizzle", "🌦️"],
  53: ["Drizzle", "🌦️"],
  55: ["Heavy drizzle", "🌧️"],
  61: ["Light rain", "🌦️"],
  63: ["Rain", "🌧️"],
  65: ["Heavy rain", "🌧️"],
  71: ["Light snow", "🌨️"],
  73: ["Snow", "🌨️"],
  75: ["Heavy snow", "❄️"],
  80: ["Rain showers", "🌦️"],
  81: ["Showers", "🌧️"],
  82: ["Violent showers", "⛈️"],
  95: ["Thunderstorm", "⛈️"],
  96: ["Storm + hail", "⛈️"],
  99: ["Storm + heavy hail", "⛈️"],
};

function describe(code) {
  return WEATHER_CODES[code] || ["Unknown", "❓"];
}

// --- element references ---
const form = document.getElementById("search-form");
const input = document.getElementById("city-input");
const statusEl = document.getElementById("status");
const currentEl = document.getElementById("current");
const forecastEl = document.getElementById("forecast");

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.hidden = !message;
  statusEl.classList.toggle("error", isError);
}

// Step 1: turn a city name into coordinates
async function geocode(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Geocoding request failed");
  const data = await res.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(`Couldn't find "${city}" — check the spelling?`);
  }
  return data.results[0]; // { name, country, latitude, longitude, ... }
}

// Step 2: fetch current weather + 7-day forecast for coordinates
async function getForecast(lat, lon) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,weather_code,wind_speed_10m` +
    `&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Weather request failed");
  return res.json();
}

// Step 3: render everything
function render(place, weather) {
  const [desc, emoji] = describe(weather.current.weather_code);

  document.getElementById("location-name").textContent =
    `${place.name}, ${place.country}`;
  document.getElementById("current-temp").textContent =
    Math.round(weather.current.temperature_2m);
  document.getElementById("current-desc").textContent = `${emoji} ${desc}`;
  document.getElementById("current-wind").textContent =
    `Wind: ${weather.current.wind_speed_10m} km/h`;
  currentEl.hidden = false;

  // forecast cards
  forecastEl.innerHTML = "";
  const days = weather.daily.time;

  days.forEach((dateStr, i) => {
    const [, dayEmoji] = describe(weather.daily.weather_code[i]);
    const dayName = new Date(dateStr + "T12:00:00")
      .toLocaleDateString("en-CA", { weekday: "short" });

    const card = document.createElement("div");
    card.className = "day";
    card.innerHTML = `
      <div>${dayName}</div>
      <div class="emoji">${dayEmoji}</div>
      <div class="hi">${Math.round(weather.daily.temperature_2m_max[i])}°</div>
      <div class="lo">${Math.round(weather.daily.temperature_2m_min[i])}°</div>
    `;
    forecastEl.appendChild(card);
  });
}

// --- wire it together ---
form.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading

  const city = input.value.trim();
  if (!city) return;

  currentEl.hidden = true;
  forecastEl.innerHTML = "";
  setStatus("Looking up " + city + "...");

  try {
    const place = await geocode(city);
    const weather = await getForecast(place.latitude, place.longitude);
    setStatus("");
    render(place, weather);
  } catch (err) {
    setStatus(err.message, true);
  }
});
