import { WeatherInfo } from "../types";

export type WeatherRecVariant = "rain" | "clear" | "hot";

export type WeatherRecCard = {
  id: string;
  title: string;
  body: string;
  variant: WeatherRecVariant;
};

const RAIN_KEYS = ["rain", "drizzle", "thunderstorm"];

const isRainCondition = (condition: string, isRainFlag: boolean | undefined): boolean => {
  if (isRainFlag === true) return true;
  const c = condition.toLowerCase();
  return RAIN_KEYS.some((k) => c.includes(k));
};

const isClearCondition = (condition: string): boolean => {
  const c = condition.trim().toLowerCase();
  return c === "clear";
};

const HOT_THRESHOLD_C = 28;

export const buildWeatherRecommendationCards = (
  weather: WeatherInfo | null | undefined
): WeatherRecCard[] => {
  if (!weather) return [];
  const cards: WeatherRecCard[] = [];
  const rain = isRainCondition(weather.condition, weather.isRain);

  if (rain) {
    cards.push({
      id: "rain",
      title: "Outdoor not recommended",
      body: "Wet conditions ahead. Prefer indoor plans or postpone outdoor sessions.",
      variant: "rain"
    });
  } else if (isClearCondition(weather.condition)) {
    cards.push({
      id: "clear",
      title: "Great for outdoor activities",
      body: "Clear skies — a perfect window for walks, runs, or open-air plans.",
      variant: "clear"
    });
  }

  const temp = weather.temperature;
  if (typeof temp === "number" && Number.isFinite(temp) && temp >= HOT_THRESHOLD_C) {
    cards.push({
      id: "hot",
      title: "Hydration warning",
      body: "Heat is elevated. Sip water often, pace yourself, and take shade breaks.",
      variant: "hot"
    });
  }

  return cards;
};
