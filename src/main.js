import { renderCurrentWeather } from "./js/components/currentWeatherComponent";
import { renderForecastWeather } from "./js/components/forecastWeatherComponent";
import { renderForecastsWeather } from "./js/components/forecastsWeatherComponent";
import { renderStats } from "./js/components/stats";
import {
  hideLoading,
  showLoading,
  showLoadingError,
  showWeatherScene,
} from "./js/components/loading";
import { getWeatherForecast } from "./js/weatherClient";
import { renderWeatherBackground } from "./js/components/weatherBackground";

async function loadWeather() {
  showLoading("Lade Berlin..."); //TODO durch Suche ergänzen

  try {
    const forecast = await getWeatherForecast("Berlin", 3);
    showWeatherScene();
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
