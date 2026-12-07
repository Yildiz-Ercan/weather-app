export function renderCurrentWeather(weather) {
  const { location, current } = weather;
  const today = weather.forecast.forecastday[0].day;

  document.querySelector(".weather-card__city").textContent = location.name;

  document.querySelector(".weather-card__temp").textContent =
    `${Math.round(current.temp_c)}°`;

  document.querySelector(".weather-card__condition").textContent =
    current.condition.text;

  document.querySelector(".weather-card__max-temp").textContent =
    `H. ${Math.round(today.maxtemp_c)}°`;

  document.querySelector(".weather-card__min-temp").textContent =
    `T. ${Math.round(today.mintemp_c)}°`;
}
