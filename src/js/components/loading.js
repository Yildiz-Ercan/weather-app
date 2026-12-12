function getLoadingElement() {
  const element = document.querySelector(".loading");

  if (!element) {
    throw new Error("Das Loading-Element wurde nicht gefunden.");
  }

  return element;
}

function getCurrentWeatherCard() {
  const element = document.querySelector(".weather-card-current");

  if (!element) {
    throw new Error("Die aktuelle Wetterkarte wurde nicht gefunden.");
  }

  return element;
}

function getWeatherScene() {
  const element = document.querySelector(".weather-scene");

  if (!element) {
    throw new Error("Die Wetter-Szene wurde nicht gefunden.");
  }

  return element;
}

function getWeatherToolbar() {
  const element = document.querySelector(".weather-toolbar");

  if (!element) {
    throw new Error("Die Wetter-Toolbar wurde nicht gefunden.");
  }

  return element;
}

export function showWeatherScene() {
  getWeatherScene().hidden = false;
}

export function showLoading(message = "Wetterdaten werden geladen ...") {
  const loading = getLoadingElement();

  loading.querySelector(".loading__message").textContent = message;
  loading.classList.remove("loading--hidden", "loading--error");
  getCurrentWeatherCard().hidden = true;
  getWeatherScene().hidden = true;
  getWeatherToolbar().hidden = true;

  getWeatherDetailCards().forEach((card) => {
    card.hidden = true;
  });
}

export function hideLoading() {
  getLoadingElement().classList.add("loading--hidden");
  getCurrentWeatherCard().hidden = false;
  getWeatherToolbar().hidden = false;
}

export function showLoadingError(
  message = "Wetterdaten konnten nicht geladen werden.",
) {
  const loading = getLoadingElement();

  loading.querySelector(".loading__message").textContent = message;
  loading.classList.add("loading--error");
}

function getWeatherDetailCards() {
  return [
    [".weather-card-forecast", "Stundenprognose"],
    [".weather-card-forecasts", "Tagesprognose"],
    [".stats", "Statistiken"],
  ].map(([selector, name]) => {
    const element = document.querySelector(selector);

    if (!element) {
      throw new Error(`Die ${name}-Karte wurde nicht gefunden.`);
    }

    return element;
  });
}
