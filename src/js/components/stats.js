function getStatsCard() {
  const card = document.querySelector(".stats");

  if (!card) {
    throw new Error("Die Statistiken-Karte wurde nicht gefunden.");
  }

  return card;
}

export function renderStats(weather) {
  const card = getStatsCard();
  const { current, forecast } = weather;
  const today = forecast.forecastday[0];

  card.querySelector(".stats__humidity").textContent =
    `Feuchtigkeit \n ${current.humidity}%`;

  card.querySelector(".stats__feelsLike").textContent =
    `Gefühlt \n ${current.feelslike_c}°`;

  card.querySelector(".stats__sunrise").textContent =
    `Sonnenaufgang \n ${formatSunTime(today.astro.sunrise)}`;

  card.querySelector(".stats__sunset").textContent =
    `Sonnenuntergang \n ${formatSunTime(today.astro.sunset)}`;

  card.querySelector(".stats__precipitation").textContent =
    `Niederschlag \n ${today.day.totalprecip_mm} mm`;

  card.querySelector(".stats__uv-index").textContent =
    `UV-Index \n ${current.uv}`;

  card.hidden = false;
}

function formatSunTime(time) {
  const [clock, period] = time.split(" ");
  let [hours, minutes] = clock.split(":").map(Number);

  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} Uhr`;
}
