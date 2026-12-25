# Atmos — Weather App

A responsive weather dashboard built with vanilla HTML, CSS, and JavaScript. It uses the free [Open-Meteo](https://open-meteo.com/) APIs, so **no API key is required**.

## Features

- Search for cities worldwide with geocoding.
- Automatically show a Casablanca forecast on first visit.
- Current conditions: temperature, feels-like temperature, humidity, wind, pressure, and UV index.
- Five-day forecast with weather descriptions and icons.
- Celsius / Fahrenheit switch.
- Optional browser geolocation.
- Responsive layout, accessible form labels, and clear loading/error states.

## Run locally

1. Clone this repository.
2. Open `index.html` in a browser, or use the VS Code Live Server extension.
3. Search for a city or allow location access.

A local HTTP server is recommended for consistent browser geolocation behavior.

## Data source

Weather and forecast data: [Open-Meteo Forecast API](https://open-meteo.com/en/docs)  
City search: [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)

## Project structure

- `index.html` — application markup.
- `style.css` — responsive visual design.
- `weather.js` — city search, API requests, rendering, units, and geolocation.

## License

No license has been specified yet. Add one if you want to define reuse permissions.
