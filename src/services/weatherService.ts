import axios from "axios";
import {
  OPEN_WEATHER_API_KEY,
  OPEN_WEATHER_BASE_URL
} from "../config/env";
import { WeatherInfo } from "../types";

type OpenWeatherResponse = {
  weather: Array<{ main: string; description: string; icon: string }>;
  main: { temp: number };
  name: string;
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
  async getCurrentWeather(city: string): Promise<WeatherInfo> {
    const key = OPEN_WEATHER_API_KEY.trim();
    if (!key || key === "YOUR_OPENWEATHER_API_KEY") {
      throw new Error("OpenWeather API key is missing in src/config/env.ts");
    }

    try {
      const response = await axios.get<OpenWeatherResponse>(
        `${OPEN_WEATHER_BASE_URL}/weather`,
        {
          params: {
            q: city.trim(),
            appid: key,
            units: "metric"
          },
          timeout: 12000
        }
      );

      const item = response.data.weather[0];
      const condition = item?.main ?? "Unknown";

      return {
        temperature: response.data.main.temp,
        condition,
        icon: item?.icon ?? "01d",
        city: response.data.name,
        isRain: condition.toLowerCase().includes("rain")
      };
    } catch (error) {
      throw new Error(getOpenWeatherErrorMessage(error));
    }
  }
};
