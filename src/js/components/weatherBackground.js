import { gsap } from "gsap";

const cloudOne = document.querySelector(".weather-cloud--one");
const cloudTwo = document.querySelector(".weather-cloud--two");

export function renderWeatherBackground(forecast) {
  const weather = forecast.current;
  // TODO const code = weather.condition.code;

  animateSun();
  animateClouds();
  animateRain();
}

export function animateSun() {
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

  const screenWidth = window.innerWidth;

  gsap.fromTo(
    clouds,
    { x: -screenWidth },
    {
      x: screenWidth,
      duration: 15,
      ease: "none",
      repeat: -1,
    },
  );
}

function animateRain() {
  const isRaining = true;
  document.querySelectorAll(".weather-cloud").forEach((cloud) => {
    cloud.classList.toggle("weather-cloud--rain", isRaining);
  });
}
