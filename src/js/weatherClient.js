const CURRENT_ENDPOINT = "https://api.weatherapi.com/v1/current.json";
const FORECAST_ENDPOINT = "https://api.weatherapi.com/v1/forecast.json";
const SEARCH_ENDPOINT = "https://api.weatherapi.com/v1/search.json";
const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

export async function getWeather(city) {
  const params = new URLSearchParams({
    key: API_KEY,
    q: city,
    lang: "de",
  });
  const response = await fetch(`${CURRENT_ENDPOINT}?${params}`);
  return response.json();
}

export async function getWeatherForecast(city, days) {
  const params = new URLSearchParams({
    key: API_KEY,
    q: city,
    days: days,
    lang: "de",
  });
  const response = await fetch(`${FORECAST_ENDPOINT}?${params}`);
  return response.json();
}

export async function getLocation(city, id) {
  if (!city) {
    city = `id:${id}`;
  }
  const params = new URLSearchParams({
    key: API_KEY,
    q: city,
    lang: "de",
  });
  const response = await fetch(`${SEARCH_ENDPOINT}?${params}`);
  const body = await response.json();

  if (id) {
    return body.filter((location) => location.id === id);
  }

  return body;
}
