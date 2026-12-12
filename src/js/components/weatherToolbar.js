import { getLocation } from "../weatherClient";

export function initWeatherToolbar(initialLocations, onNavigate) {
  const indicators = document.querySelector(".weather-toolbar__indicators");
  const announcement = document.querySelector(".weather-toolbar [aria-live]");
  const settingsButton = document.querySelector(".weather-toolbar__settings");
  const searchPanel = document.querySelector(".weather-search");
  const searchInput = document.querySelector(".weather-search__input");
  const resultsList = document.querySelector(".weather-search__results");
  const searchMessage = document.querySelector(".weather-search__message");

  if (
    !indicators ||
    !announcement ||
    !settingsButton ||
    !searchPanel ||
    !searchInput ||
    !resultsList ||
    !searchMessage
  ) {
    throw new Error("Elemente der Wetter-Toolbar oder Stadtsuche fehlen.");
  }

  const locations = initialLocations.map((location) =>
    typeof location === "string"
      ? { id: null, name: location, query: location }
      : location,
  );

  if (locations.length === 0) {
    throw new Error("Es sind keine Standorte für die Toolbar vorhanden.");
  }

  let activeIndex = -1;
  let isNavigating = false;
  let touchStart = null;
  let searchTimer;
  let searchRequest = 0;

  function renderIndicators() {
    indicators.replaceChildren(
      ...locations.map((_, index) => {
        const dot = document.createElement("span");
        dot.className = "weather-toolbar__dot";

        if (index === activeIndex) {
          dot.classList.add("weather-toolbar__dot--active");
        }

        return dot;
      }),
    );
  }

  function setSearchOpen(isOpen) {
    searchPanel.hidden = !isOpen;
    settingsButton.setAttribute("aria-expanded", String(isOpen));
    searchInput.setAttribute("aria-expanded", String(isOpen));

    if (isOpen) {
      searchInput.focus();
    } else {
      searchInput.value = "";
      resultsList.replaceChildren();
      searchMessage.textContent = "";
    }
  }

  function isInteractiveTarget(target) {
    return (
      target instanceof Element &&
      Boolean(
        target.closest(
          "button, a, input, textarea, select, [contenteditable='true'], .weather-card-forecast__wrapper, .weather-search",
        ),
      )
    );
  }

  async function navigateTo(index) {
    if (
      isNavigating ||
      index < 0 ||
      index >= locations.length ||
      index === activeIndex
    ) {
      return;
    }

    isNavigating = true;

    try {
      const loaded = await onNavigate(locations[index]);

      if (loaded) {
        activeIndex = index;
        renderIndicators();
        announcement.textContent = `Standort ${index + 1} von ${locations.length}: ${locations[index].name}`;
      }
    } finally {
      isNavigating = false;
    }
  }

  function showSearchResults(matches) {
    resultsList.replaceChildren(
      ...matches.map((location) => {
        const item = document.createElement("li");
        const button = document.createElement("button");
        const details = [location.region, location.country]
          .filter(Boolean)
          .join(", ");

        button.className = "weather-search__result";
        button.type = "button";
        button.textContent = details
          ? `${location.name}, ${details}`
          : location.name;

        button.addEventListener("click", () => {
          let index = locations.findIndex(
            (saved) =>
              (saved.id != null && saved.id === location.id) ||
              saved.name.toLocaleLowerCase() ===
                location.name.toLocaleLowerCase(),
          );

          if (index === -1) {
            locations.push({
              id: location.id,
              name: location.name,
              query: location.id ? `id:${location.id}` : location.name,
            });
            index = locations.length - 1;
            renderIndicators();
          }

          setSearchOpen(false);
          navigateTo(index);
        });

        item.append(button);
        return item;
      }),
    );

    searchInput.setAttribute("aria-expanded", String(matches.length > 0));
  }

  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    const query = searchInput.value.trim();
    const requestId = ++searchRequest;

    resultsList.replaceChildren();

    if (query.length < 2) {
      searchMessage.textContent = "Mindestens zwei Zeichen eingeben.";
      return;
    }

    searchMessage.textContent = "Suche läuft...";

    searchTimer = setTimeout(async () => {
      try {
        const matches = await getLocation(query);

        if (requestId !== searchRequest) return;

        if (!Array.isArray(matches)) {
          throw new Error("Die Orts-Suche lieferte eine ungültige Antwort.");
        }

        showSearchResults(matches);
        searchMessage.textContent =
          matches.length > 0 ? "" : "Keine passenden Orte gefunden.";
      } catch (error) {
        if (requestId !== searchRequest) return;

        console.error("Ortssuche fehlgeschlagen:", error);
        searchMessage.textContent = "Die Ortssuche ist fehlgeschlagen.";
      }
    }, 300);
  });

  settingsButton.addEventListener("click", () => {
    setSearchOpen(searchPanel.hidden);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !searchPanel.hidden) {
      setSearchOpen(false);
      return;
    }

    if (isInteractiveTarget(event.target)) return;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      navigateTo(activeIndex + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      navigateTo(activeIndex - 1);
    }
  });

  document.addEventListener(
    "touchstart",
    (event) => {
      if (isInteractiveTarget(event.target)) {
        touchStart = null;
        return;
      }

      const touch = event.changedTouches[0];
      touchStart = { x: touch.clientX, y: touch.clientY };
    },
    { passive: true },
  );

  document.addEventListener(
    "touchend",
    (event) => {
      if (!touchStart || isInteractiveTarget(event.target)) return;

      const touch = event.changedTouches[0];
      const deltaX = touch.clientX - touchStart.x;
      const deltaY = touch.clientY - touchStart.y;
      touchStart = null;

      if (Math.abs(deltaX) < 60 || Math.abs(deltaX) < Math.abs(deltaY)) return;

      navigateTo(activeIndex + (deltaX < 0 ? 1 : -1));
    },
    { passive: true },
  );

  renderIndicators();
  navigateTo(0);
}
