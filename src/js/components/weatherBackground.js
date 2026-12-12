import { gsap } from "gsap";

const FOG_CODES = new Set([1030, 1135, 1147]);
const SNOW_CODES = new Set([
  1066, 1114, 1117, 1210, 1213, 1216, 1219, 1222, 1225, 1255, 1258,
]);
const RAIN_CODES = new Set([
  1063, 1150, 1153, 1168, 1171, 1180, 1183, 1186, 1189, 1192, 1195, 1198, 1201,
  1240, 1243, 1246, 1273, 1276,
]);
const SLEET_CODES = new Set([1069, 1204, 1207, 1249, 1252]);
const LIGHTNING_CODES = new Set([1087, 1273, 1276, 1279, 1282]);

export function renderWeatherBackground(forecast) {
  const weather = forecast.current;
  const code = weather.condition.code;
  const sky = getSky(weather);
  const sunOpacity = getSunOpacity(weather);

  document.body.classList.toggle("weather-night", weather.is_day !== 1);

  gsap.to(".weather-sun", {
    autoAlpha: sunOpacity,
    duration: 1.5,
    ease: "power2.out",
    overwrite: "auto",
  });

  gsap.to("#weather-background", {
    "--sky-top": sky.top,
    "--sky-middle": sky.middle,
    "--sky-bottom": sky.bottom,
    "--fog-opacity": sky.fogOpacity,
    duration: 2,
    ease: "power2.out",
    overwrite: "auto",
  });

  animateSun(weather.is_day === 1);
  animateClouds();
  animateRain(RAIN_CODES.has(code));
  animateLightning(LIGHTNING_CODES.has(code));
  animateSnow(SNOW_CODES.has(code));
  animatePrecipitation(code);
}

export function animateSun(isDay) {
  const sunParts = gsap.utils.toArray(".weather-sun__glow, .weather-sun__disc");

  gsap.killTweensOf(sunParts);

  if (!isDay) return;

  gsap.to(".weather-sun__glow", {
    scale: 1.12,
    opacity: 1,
    duration: 3,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  });

  gsap.to(".weather-sun__disc", {
    boxShadow:
      "0 0 28px 8px rgba(255, 225, 105, 0.95), " +
      "0 0 48px 16px rgba(255, 195, 40, 0.45)",
    duration: 8,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  });
}

function animateClouds() {
  const clouds = document.querySelector(".weather-clouds");

  if (!clouds) {
    console.error("Wolken-Container nicht gefunden");
    return;
  }

  const cloudItems = [...clouds.querySelectorAll(".weather-cloud")];

  if (cloudItems.length === 0) {
    console.error("Keine Wolken gefunden");
    return;
  }

  const groupLeft = Math.min(...cloudItems.map((cloud) => cloud.offsetLeft));
  const groupRight = Math.max(
    ...cloudItems.map((cloud) => cloud.offsetLeft + cloud.offsetWidth),
  );

  const startX = -groupRight;
  const targetX =
    (window.innerWidth - (groupRight - groupLeft)) / 2 - groupLeft;

  gsap.killTweensOf(clouds);
  gsap.fromTo(
    clouds,
    { x: startX },
    {
      x: targetX,
      duration: 5,
      ease: "none",
    },
  );
}
function animateRain(isRaining) {
  document.querySelectorAll(".weather-cloud").forEach((cloud) => {
    cloud.classList.toggle("weather-cloud--rain", isRaining);
  });
}

function animateLightning(isStorm) {
  document.querySelectorAll(".weather-cloud").forEach((cloud) => {
    cloud.classList.toggle("weather-cloud--storm", isStorm);
  });
}

function animateSnow(isSnowing) {
  document.querySelectorAll(".weather-cloud").forEach((cloud) => {
    cloud.classList.toggle("weather-cloud--snow", isSnowing);
  });
}

function animatePrecipitation(code) {
  const isSleet = SLEET_CODES.has(code);

  animateRain(RAIN_CODES.has(code) || isSleet);
  animateSnow(SNOW_CODES.has(code) || isSleet);
}

function getSky(weather) {
  const code = weather.condition.code;
  const isFoggy = FOG_CODES.has(code);
  const isSnowing = SNOW_CODES.has(code);

  if (weather.is_day !== 1) {
    return {
      top: "#172033",
      middle: "#29364b",
      bottom: "#465267",
      fogOpacity: isFoggy ? 0.2 : 0,
    };
  }

  if (isSnowing) {
    return {
      top: "#aeb9c4",
      middle: "#d0d6dc",
      bottom: "#eef0f2",
      fogOpacity: 0,
    };
  }

  if (isFoggy) {
    return {
      top: "#a0a5a8",
      middle: "#bdc1c3",
      bottom: "#d8d9da",
      fogOpacity: 0.35,
    };
  }

  return {
    top: "#65bdec",
    middle: "#91d1f0",
    bottom: "#c4e6f5",
    fogOpacity: 0,
  };
}

function getSunOpacity(weather) {
  if (weather.is_day !== 1) return 0;
  if (FOG_CODES.has(weather.condition.code)) return 0.35;
  if (SNOW_CODES.has(weather.condition.code)) return 0.25;
  return 1;
}
