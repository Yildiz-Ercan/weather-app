import { getLocation } from "../weatherClient";

const STORAGE_KEY = "weather-app.locations";

export function initWeatherToolbar(initialLocations, onNavigate) {
  const indicators = document.querySelector(".weather-toolbar__indicators");
  const announcement = document.querySelector(".weather-toolbar [aria-live]");
  const settingsButton = document.querySelector(".weather-toolbar__settings");
  const saveButton = document.querySelector(".weather-toolbar__save");
  const searchPanel = document.querySelector(".weather-search");
  const searchInput = document.querySelector(".weather-search__input");
  const resultsList = document.querySelector(".weather-search__results");
  const searchMessage = document.querySelector(".weather-search__message");

  if (
    !indicators ||
    !announcement ||
    !settingsButton ||
    !saveButton ||
    !searchPanel ||
    !searchInput ||
    !resultsList ||
    !searchMessage
  ) {
    throw new Error("Elemente der Wetter-Toolbar oder Stadtsuche fehlen.");
  }

  const defaultLocations = initialLocations.map(normalizeLocation);
  let locations = loadSavedLocations(defaultLocations, announcement);

  let activeIndex = -1;
  let currentLocation = null;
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

  function findSavedIndex(location) {
    return locations.findIndex((saved) => {
      if (saved.id != null && location.id != null) {
        return String(saved.id) === String(location.id);
      }

      return (
        saved.name.toLocaleLowerCase() === location.name.toLocaleLowerCase()
      );
    });
  }

  function updateSaveButton() {
    const isSaved =
      currentLocation !== null && findSavedIndex(currentLocation) !== -1;

    saveButton.classList.toggle("is-saved", isSaved);
    saveButton.setAttribute("aria-pressed", String(isSaved));
    saveButton.setAttribute(
      "aria-label",
      isSaved ? "Stadt aus gespeicherten Orten entfernen" : "Stadt speichern",
    );
    saveButton.title = isSaved ? "Ort entfernen" : "Ort speichern";
  }

  function toggleCurrentLocationSaved() {
    if (!currentLocation) return;

    const savedIndex = findSavedIndex(currentLocation);
    const updatedLocations =
      savedIndex === -1
        ? [...locations, currentLocation]
        : locations.filter((_, index) => index !== savedIndex);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedLocations));
    } catch (error) {
      console.error(
        "Gespeicherte Orte konnten nicht aktualisiert werden:",
        error,
      );
      announcement.textContent =
        "Gespeicherte Orte konnten nicht aktualisiert werden.";
      return;
    }

    locations = updatedLocations;

    if (savedIndex === -1) {
      activeIndex = locations.length - 1;
      announcement.textContent = `${currentLocation.name} wurde gespeichert.`;
    } else {
      activeIndex = -1;
      announcement.textContent = `${currentLocation.name} wurde aus den gespeicherten Orten entfernt.`;
    }

    renderIndicators();
    updateSaveButton();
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

  async function navigateToLocation(location) {
    if (isNavigating) return;

    isNavigating = true;

    try {
      const loaded = await onNavigate(location);

      if (!loaded) return;

      currentLocation = location;
      activeIndex = findSavedIndex(location);
      renderIndicators();
      updateSaveButton();

      announcement.textContent =
        activeIndex === -1
          ? `${location.name} geladen. Noch nicht gespeichert.`
          : `Standort ${activeIndex + 1} von ${locations.length}: ${location.name}`;
    } finally {
      isNavigating = false;
    }
  }

  function navigateToIndex(index) {
    if (index < 0 || index >= locations.length || index === activeIndex) {
      return;
    }

    return navigateToLocation(locations[index]);
  }

  function toggleCurrentLocationSaved() {
    if (!currentLocation) return;

    const savedIndex = findSavedIndex(currentLocation);
    const updatedLocations =
      savedIndex === -1
        ? [...locations, currentLocation]
        : locations.filter((_, index) => index !== savedIndex);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedLocations));
    } catch (error) {
      console.error(
        "Gespeicherte Orte konnten nicht aktualisiert werden:",
        error,
      );
      announcement.textContent =
        "Gespeicherte Orte konnten nicht aktualisiert werden.";
      return;
    }

    locations = updatedLocations;

    if (savedIndex === -1) {
      activeIndex = locations.length - 1;
      announcement.textContent = `${currentLocation.name} wurde gespeichert.`;
    } else {
      activeIndex = -1;
      announcement.textContent = `${currentLocation.name} wurde aus den gespeicherten Orten entfernt.`;
    }

    renderIndicators();
    updateSaveButton();
  }

  function showSearchResults(matches) {
    resultsList.replaceChildren(
      ...matches.map((result) => {
        const item = document.createElement("li");
        const button = document.createElement("button");
        const details = [result.region, result.country]
          .filter(Boolean)
          .join(", ");

        button.className = "weather-search__result";
        button.type = "button";
        button.textContent = details
          ? `${result.name}, ${details}`
          : result.name;

        button.addEventListener("click", () => {
          const location = normalizeLocation({
            id: result.id,
            name: result.name,
            query: result.id != null ? `id:${result.id}` : result.name,
          });

          setSearchOpen(false);
          navigateToLocation(location);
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
      searchInput.setAttribute("aria-expanded", "false");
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

  saveButton.addEventListener("click", toggleCurrentLocationSaved);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !searchPanel.hidden) {
      setSearchOpen(false);
      return;
    }

    if (isInteractiveTarget(event.target)) return;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      navigateToIndex(activeIndex + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      navigateToIndex(activeIndex - 1);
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

      navigateToIndex(activeIndex + (deltaX < 0 ? 1 : -1));
    },
    { passive: true },
  );

  renderIndicators();
  updateSaveButton();
  navigateToIndex(0);
}

function normalizeLocation(location) {
  if (typeof location === "string") {
    return { id: null, name: location, query: location };
  }

  return {
    id: location.id ?? null,
    name: location.name,
    query:
      location.query ??
      (location.id != null ? `id:${location.id}` : location.name),
  };
}

function loadSavedLocations(defaultLocations, announcement) {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored === null) return defaultLocations;

    const parsed = JSON.parse(stored);

    if (
      !Array.isArray(parsed) ||
      parsed.some(
        (location) =>
          !location ||
          typeof location.name !== "string" ||
          typeof location.query !== "string",
      )
    ) {
      throw new Error("Gespeicherte Standorte haben ein ungültiges Format.");
    }

    return parsed.map(normalizeLocation);
  } catch (error) {
    console.error(
      "Gespeicherte Standorte konnten nicht geladen werden:",
      error,
    );
    announcement.textContent =
      "Gespeicherte Standorte konnten nicht geladen werden.";
    return defaultLocations;
  }
}
