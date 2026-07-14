# TripWeather ⛅

Type any city in the world and get its live weather plus a 7-day forecast — built for the "should I pack a jacket?" moment of trip planning.

Uses the free [Open-Meteo API](https://open-meteo.com/) (no API key required).

## Features

- **Live data** — real weather, fetched at the moment you search
- **Two chained API calls** — a geocoding request turns the city name into coordinates, then a forecast request gets the weather for those coordinates
- **7-day forecast** with highs, lows, and weather emoji per day
- **Error handling** — misspelled cities and failed requests show a friendly message instead of breaking
- No frameworks, no build step, no API key — plain HTML/CSS/JS

## Run it

Clone or download, then open `index.html` in a browser. That's it.

## How it works

1. On submit, `geocode()` calls the Open-Meteo geocoding endpoint with the city name and returns the top match (name, country, latitude, longitude)
2. `getForecast()` calls the forecast endpoint with those coordinates, requesting current conditions and daily highs/lows
3. `render()` maps WMO weather codes to readable descriptions and emoji, and builds the forecast cards with DOM methods
4. Everything is `async/await` with a try/catch so network errors and bad city names fail gracefully

## Why I built it

I wanted a project that consumes a real external API — my other projects (TripBoard, Expense Tracker) work fully offline, and chaining live requests with loading and error states is a different skill. Plus it fits the travel theme I keep coming back to.

## Ideas for v2

- Let the user pick from multiple geocoding matches (e.g. Paris, France vs Paris, Ontario)
- Toggle between °C and °F
- Save recent searches
