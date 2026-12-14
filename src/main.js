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
import { initWeatherToolbar } from "./js/components/weatherToolbar";

async function loadLocation(location) {
  showLoading(`Lade ${location.name}...`);

  try {
    const forecast = await getWeatherForecast(location.query, 3);
    console.log(forecast);
    showWeatherScene();
    renderWeatherBackground(forecast);
    renderCurrentWeather(forecast);
    renderForecastWeather(forecast);
    renderForecastsWeather(forecast);
    renderStats(forecast);
    hideLoading();

    return true;
  } catch (error) {
    console.error(
      `Wetterdaten für ${location.name} konnten nicht geladen werden:`,
      error,
    );
    showLoadingError();
    return false;
  }
}

const locations = ["Berlin"];
initWeatherToolbar(locations, loadLocation);
