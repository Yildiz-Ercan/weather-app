export function initWeatherToolbar(locations, onNavigate) {
  const indicators = document.querySelector(".weather-toolbar__indicators");
  const announcement = document.querySelector(".weather-toolbar [aria-live]");

  if (!indicators || !announcement) {
    throw new Error("Elemente der Wetter-Toolbar fehlen im HTML.");
  }

  if (locations.length === 0) {
    throw new Error("Es sind keine Standorte für die Toolbar vorhanden.");
  }

  let activeIndex = -1;
  let isNavigating = false;
  let touchStart = null;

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

  function isInteractiveTarget(target) {
    return (
      target instanceof Element &&
      Boolean(
        target.closest(
          "button, a, input, textarea, select, [contenteditable='true'], .weather-card-forecast__wrapper",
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
        announcement.textContent = `Standort ${index + 1} von ${locations.length}: ${locations[index]}`;
      }
    } finally {
      isNavigating = false;
    }
  }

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

  document.addEventListener("keydown", (event) => {
    if (isInteractiveTarget(event.target)) return;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      navigateTo(activeIndex + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      navigateTo(activeIndex - 1);
    }
  });

  renderIndicators();
  navigateTo(0);
}
