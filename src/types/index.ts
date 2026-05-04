export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Home: undefined;
  ActivityForm: { activityId?: string } | undefined;
};

export type ActivityCategory = "Fitness" | "Study" | "Work" | "Leisure" | "Travel";

export type ActivityPriority = "high" | "medium" | "low";

export type Activity = {
  id: string;
  userId: string;
  title: string;
  date: string;
  location: string;
  note: string;
  category: ActivityCategory;
  priority: ActivityPriority;
  completed: boolean;
  isOutdoor: boolean;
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

export type DateFilterPreset = "all" | "today" | "week";

export type StatusFilter = "all" | "pending" | "completed";

export type ActivityListFilters = {
  search: string;
  datePreset: DateFilterPreset;
  category: ActivityCategory | "all";
  status: StatusFilter;
};
