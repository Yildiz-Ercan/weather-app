import { renderCurrentWeather } from "./js/components/currentWeatherComponent";
import { renderForecastWeather } from "./js/components/forecastWeatherComponent";
import { renderForecastsWeather } from "./js/components/forecastsWeatherComponent";
import { renderStats } from "./js/components/stats";
import {
  hideLoading,
  showLoading,
  showLoadingError,
} from "./js/components/loading";
import { getWeatherForecast } from "./js/weatherClient";
import { renderWeatherBackground } from "./js/components/weatherBackground";

async function loadWeather() {
  showLoading("Lade Wetterdaten...");

  try {
    const forecast = await getWeatherForecast("Berlin", 3);
    renderWeatherBackground(forecast);
    console.log(forecast);
    renderCurrentWeather(forecast);
    renderForecastWeather(forecast);
    renderForecastsWeather(forecast);
    renderStats(forecast);
    hideLoading();
  } catch (error) {
    console.error("Wetterdaten konnten nicht geladen werden:", error);
    showLoadingError();
  }
}

loadWeather();
