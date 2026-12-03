import "./main.scss";
import {
  getLocation,
  getWeather,
  getWeatherForecast,
} from "./js/weatherClient";

const weather = await getWeather("Berlin");
const weatherForecast = await getWeatherForecast("Hamburg", 3);
const locationByCityName = await getLocation("Hamburg", null);
const locationById = await getLocation(null, 585936);

console.log("weather: ", weather);
console.log("weatherForecast: ", weatherForecast);
console.log(`Location by city name: ${JSON.stringify(locationByCityName)}`);
console.log(`Location by ID: ${JSON.stringify(locationById)}`);
