import { renderCurrentWeather } from "./js/components/currentWeatherComponent";
import { renderForecastWeather } from "./js/components/forecastWeatherComponent";
import { renderForecastsWeather } from "./js/components/forecastsWeatherComponent";
import {
  hideLoading,
  showLoading,
  showLoadingError,
} from "./js/components/loading";
import { getWeatherForecast } from "./js/weatherClient";

async function loadWeather() {
  showLoading("Lade Berlin...");

  try {
    const forecast = await getWeatherForecast("Berlin", 3);
    console.log(forecast);
    renderCurrentWeather(forecast);
    renderForecastWeather(forecast);
    renderForecastsWeather(forecast);
    hideLoading();
  } catch (error) {
    console.error("Wetterdaten konnten nicht geladen werden:", error);
    showLoadingError();
  }
}

loadWeather();
