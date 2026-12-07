import { renderCurrentWeather } from "./js/components/currentWeatherComponent";
import {
  getLocation,
  getWeather,
  getWeatherForecast,
} from "./js/weatherClient";
import {
  hideLoading,
  showLoading,
  showLoadingError,
} from "./js/components/loading";

async function loadWeather() {
  showLoading("Lade Berlin...");

  try {
    const forecast = await getWeatherForecast("Berlin", 1);
    renderCurrentWeather(forecast);
    hideLoading();
  } catch (error) {
    console.error("Wetterdaten konnten nicht geladen werden:", error);
    showLoadingError();
  }
}

loadWeather();
