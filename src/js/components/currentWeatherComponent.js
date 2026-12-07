export function renderCurrentWeather(weather) {
  const { location, current } = weather;
  const today = weather.forecast.forecastday[0].day;

  document.querySelector(".weather-card-current__city").textContent =
    location.name;

  document.querySelector(".weather-card-current__temp").textContent =
    `${Math.round(current.temp_c)}°`;

  document.querySelector(".weather-card-current__condition").textContent =
    current.condition.text;

  document.querySelector(".weather-card-current__max-temp").textContent =
    `H: ${Math.round(today.maxtemp_c)}°`;

  document.querySelector(".weather-card-current__min-temp").textContent =
    `T: ${Math.round(today.mintemp_c)}°`;
}
