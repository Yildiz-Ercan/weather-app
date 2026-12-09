function getForecastCard() {
  const card = document.querySelector(".weather-card-forecast");

  if (!card) {
    throw new Error("Die Forecast-Karte wurde nicht gefunden.");
  }

  return card;
}

export function renderForecastWeather(weather) {
  const card = getForecastCard();
  const summary = card.querySelector(".weather-card-forecast__text");
  const wrapper = card.querySelector(".weather-card-forecast__wrapper");

  if (!summary || !wrapper) {
    throw new Error("Forecast-Elemente fehlen im HTML.");
  }

  const { location, forecast } = weather;
  const today = forecast.forecastday[0];
  const maxWind = new Intl.NumberFormat("de-DE", {
    maximumFractionDigits: 1,
  }).format(today.day.maxwind_kph);

  summary.textContent =
    `Heute: ${today.day.condition.text}. ` +
    `Der Wind erreicht bis zu ${maxWind} km/h.`;

  const startTime = `${location.localtime.slice(0, 13)}:00`;

  const upcomingHours = forecast.forecastday
    .flatMap((day) => day.hour)
    .filter((hour) => hour.time >= startTime)
    .slice(0, 24);

  const hourItems = upcomingHours.map((hour, index) => {
    const item = document.createElement("div");
    item.className = "weather-card-forecast__hour-item";

    const time = document.createElement("time");
    time.className = "weather-card-forecast__hour";
    time.dateTime = hour.time.replace(" ", "T");
    time.textContent = index === 0 ? "Jetzt" : `${hour.time.slice(-5, -3)} Uhr`;

    const icon = document.createElement("img");
    icon.className = "weather-card-forecast__icon";
    icon.src = hour.condition.icon.startsWith("//")
      ? `https:${hour.condition.icon}`
      : hour.condition.icon;
    icon.alt = hour.condition.text;
    icon.loading = "lazy";

    const temperature = document.createElement("p");
    temperature.className = "weather-card-forecast__temp";
    temperature.textContent = `${Math.round(hour.temp_c)}°`;

    item.append(time, icon, temperature);
    return item;
  });

  wrapper.replaceChildren(...hourItems);
  card.hidden = false;
}
