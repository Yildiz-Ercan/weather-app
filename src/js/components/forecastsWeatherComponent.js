function getForecastsCard() {
  const card = document.querySelector(".weather-card-forecasts");

  if (!card) {
    throw new Error("Die Forecasts-Karte wurde nicht gefunden.");
  }

  return card;
}

export function renderForecastsWeather(weather) {
  const card = getForecastsCard();
  const summary = card.querySelector(".weather-card-forecasts__text");
  const wrapper = card.querySelector(".weather-card-forecasts__wrapper");

  if (!summary || !wrapper) {
    throw new Error("Forecasts-Elemente fehlen im HTML.");
  }

  summary.textContent = `Vorhersage für die nächsten 3 Tage:`;

  const forecastDays = weather.forecast.forecastday;

  const dayItems = forecastDays.map((forecastDay, index) => {
    const item = document.createElement("div");
    item.className = "weather-card-forecasts__day";

    const currentDayEL = document.createElement("p");
    currentDayEL.className = "weather-card-forecasts__day-name";
    const currentDay = new Date(forecastDay.date);
    currentDayEL.textContent =
      index === 0
        ? "Heute"
        : currentDay.toLocaleDateString("de-DE", {
            weekday: "short",
          });

    const icon = document.createElement("img");
    icon.className = "weather-card-forecasts__icon";
    icon.src = forecastDay.day.condition.icon;
    icon.alt = forecastDay.day.condition.text;
    icon.loading = "lazy";

    const temps = document.createElement("p");
    temps.className = "weather-card-forecasts__temps";
    temps.textContent = `H:${forecastDay.day.maxtemp_c}° T:${forecastDay.day.mintemp_c}°`;

    const wind = document.createElement("p");
    wind.className = "weather-card-forecasts__wind";
    wind.textContent = `Wind: ${forecastDay.day.maxwind_kph} km/h`;

    item.append(currentDayEL, icon, temps, wind);
    return item;
  });

  wrapper.replaceChildren(...dayItems);
  card.hidden = false;
}
