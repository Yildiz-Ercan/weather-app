function getLoadingElement() {
  const element = document.querySelector(".loading");

  if (!element) {
    throw new Error("Das Loading-Element wurde nicht gefunden.");
  }

  return element;
}

function getWeatherCardElement() {
  const element = document.querySelector(".weather-card--current");

  if (!element) {
    throw new Error("Die Wetterkarte wurde nicht gefunden.");
  }

  return element;
}

export function showLoading(message = "Wetterdaten werden geladen ...") {
  const loading = getLoadingElement();
  loading.querySelector(".loading__message").textContent = message;
  loading.classList.remove("loading--hidden", "loading--error");
  getWeatherCardElement().hidden = true;
}

export function hideLoading() {
  getLoadingElement().classList.add("loading--hidden");
  getWeatherCardElement().hidden = false;
}

export function showLoadingError(
  message = "Wetterdaten konnten nicht geladen werden.",
) {
  const loading = getLoadingElement();
  loading.querySelector(".loading__message").textContent = message;
  loading.classList.add("loading--error");
}
