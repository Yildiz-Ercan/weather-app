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

async function loadLocation(city) {
  showLoading(`Lade ${city}...`);

  try {
    const forecast = await getWeatherForecast(city, 3);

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
      `Wetterdaten für ${city} konnten nicht geladen werden:`,
      error,
    );
    showLoadingError();
    return false;
  }
}

const locations = ["Berlin", "Hamburg", "München"];
initWeatherToolbar(locations, loadLocation);
