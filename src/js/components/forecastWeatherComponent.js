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

  const startDate = new Date(`${location.localtime.replace(" ", "T")}:00Z`);
  startDate.setUTCMinutes(0, 0, 0);

  const endDate = new Date(startDate.getTime() + 24 * 60 * 60 * 1000);

  const startTime = startDate.toISOString().slice(0, 16);
  const endTime = endDate.toISOString().slice(0, 16);

  const upcomingHours = forecast.forecastday
    .flatMap((day) => day.hour)
    .filter((hour) => {
      const hourTime = hour.time.replace(" ", "T");
      return hourTime >= startTime && hourTime < endTime;
    });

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
