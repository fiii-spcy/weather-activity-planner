import { colors } from "../constants/theme";

const OUTDOOR_KEYWORDS = ["jogging", "running", "football", "hiking", "cycling", "walk"];

export const getWeatherSuitability = (condition: string) => {
  const isRain = condition.toLowerCase().includes("rain");

  if (isRain) {
    return {
      message: "Not recommended for outdoor activity",
      color: colors.danger
    };
  }

  return {
    message: "Weather is suitable for outdoor activity",
    color: colors.success
  };
};

export const getIndoorSuggestion = (title: string, isRain: boolean) => {
  if (!isRain) return "";

  const normalizedTitle = title.trim().toLowerCase();
  const isOutdoorActivity = OUTDOOR_KEYWORDS.some((keyword) =>
    normalizedTitle.includes(keyword)
  );

  return isOutdoorActivity ? "Suggestion: Consider indoor activity instead" : "";
};
