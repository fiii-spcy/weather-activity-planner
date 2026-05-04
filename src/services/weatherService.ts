import axios from "axios";
import {
  OPEN_WEATHER_API_KEY,
  OPEN_WEATHER_BASE_URL
} from "../config/env";
import { WeatherInfo } from "../types";

type OpenWeatherResponse = {
  weather?: Array<{ main?: string; description?: string; icon?: string }>;
  main?: { temp?: number };
  name?: string;
};

const getOpenWeatherErrorMessage = (error: unknown) => {
  if (!axios.isAxiosError(error)) {
    return "Failed to fetch weather. Please try again.";
  }

  if (error.response?.status === 404) {
    return "City not found. Please enter a valid city.";
  }

  if (error.response?.status === 401) {
    return "OpenWeather API key is invalid. Please check your API key.";
  }

  return "Unable to reach weather service right now.";
};

export const weatherService = {
  async getCurrentWeather(city: string): Promise<WeatherInfo | null> {
    const key = OPEN_WEATHER_API_KEY.trim();
    if (!key || key === "YOUR_OPENWEATHER_API_KEY") {
      throw new Error("OpenWeather API key is missing in src/config/env.ts");
    }

    try {
      const safeCity = city?.trim?.() ?? "";
      if (!safeCity) return null;

      const response = await axios.get<OpenWeatherResponse>(
        `${OPEN_WEATHER_BASE_URL}/weather`,
        {
          params: {
            q: safeCity,
            appid: key,
            units: "metric"
          },
          timeout: 12000
        }
      );

      const data = response?.data;
      const item = data?.weather?.[0];
      const temp = data?.main?.temp;
      const cityName = data?.name;

      if (typeof temp !== "number" || !Number.isFinite(temp)) return null;

      const condition = (item?.main ?? "Unknown").toString() || "Unknown";
      const icon = (item?.icon ?? "01d").toString() || "01d";
      const normalizedCity = (cityName ?? safeCity).toString() || safeCity;

      const lower = condition.toLowerCase();
      const isRain =
        lower.includes("rain") || lower.includes("drizzle") || lower.includes("thunderstorm");

      return {
        temperature: temp,
        condition,
        icon,
        city: normalizedCity,
        isRain
      };
    } catch (error) {
      throw new Error(getOpenWeatherErrorMessage(error));
    }
  }
};
