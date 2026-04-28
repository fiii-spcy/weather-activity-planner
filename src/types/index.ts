export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Home: undefined;
  ActivityForm: { activityId?: string };
};

export type Activity = {
  id: string;
  userId: string;
  title: string;
  date: string;
  location: string;
  note: string;
  createdAt?: unknown;
};

export type ActivityPayload = Omit<Activity, "id" | "createdAt">;

export type WeatherInfo = {
  temperature: number;
  condition: string;
  icon: string;
  city: string;
  isRain: boolean;
};
