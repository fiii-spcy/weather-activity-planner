import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Activity,
  ActivityCategory,
  ActivityListFilters,
  DateFilterPreset,
  RootStackParamList,
  StatusFilter,
  WeatherInfo
} from "../types";
import { useAuth } from "../context/AuthContext";
import { activityService } from "../services/activityService";
import { weatherService } from "../services/weatherService";
import { ActivityCard } from "../components/ActivityCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { WeatherCard } from "../components/WeatherCard";
import { colors, radii, shadows } from "../constants/theme";
import { ACTIVITY_CATEGORIES, filterActivities } from "../utils/activityFilters";
import { buildWeatherRecommendationCards } from "../utils/weatherSmartCards";
import { WeatherRecommendationCards } from "../components/WeatherRecommendationCards";
import { DashboardStats } from "../components/DashboardStats";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

const DATE_OPTIONS: { key: DateFilterPreset; label: string }[] = [
  { key: "all", label: "All dates" },
  { key: "today", label: "Today" },
  { key: "week", label: "This week" }
];

const STATUS_OPTIONS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "completed", label: "Completed" }
];

const Chip = ({
  label,
  active,
  onPress
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    style={[styles.chip, active && styles.chipActive, shadows.soft]}
  >
    <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
  </Pressable>
);

export const HomeScreen = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [weatherCity, setWeatherCity] = useState<string>("Jakarta");
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [filters, setFilters] = useState<ActivityListFilters>({
    search: "",
    datePreset: "all",
    category: "all",
    status: "all"
  });

  const resolveCity = (items: Activity[] | null | undefined) =>
    (Array.isArray(items) ? items[0]?.location : undefined) || "Jakarta";

  const loadData = useCallback(async () => {
    if (!user?.uid) return;

    try {
      setLoading(true);
      const activityItems = await activityService.listByUser(user.uid);
      setActivities(activityItems);

      const city = resolveCity(activityItems);
      setWeatherCity(city);
      const weatherInfo = await weatherService.getCurrentWeather(city);
      setWeather(weatherInfo ?? null);
    } catch (_err) {
      Alert.alert("Error", "Failed to load dashboard data.");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", loadData);
    return unsubscribe;
  }, [navigation, loadData]);

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await loadData();
    } finally {
      setRefreshing(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert("Delete activity", "Are you sure you want to delete this activity?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await activityService.remove(id);
            await loadData();
          } catch (_err) {
            Alert.alert("Error", "Unable to delete activity.");
          }
        }
      }
    ]);
  };

  const handleToggleComplete = async (activity: Activity, next: boolean) => {
    try {
      setTogglingId(activity.id);
      await activityService.update(activity.id, { completed: next });
      setActivities((prev) =>
        prev.map((a) => (a.id === activity.id ? { ...a, completed: next } : a))
      );
    } catch (_err) {
      Alert.alert("Error", "Could not update activity status.");
      await loadData();
    } finally {
      setTogglingId(null);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (_err) {
      Alert.alert("Error", "Unable to logout right now.");
    }
  };

  const filtered = useMemo(
    () => filterActivities(activities, filters),
    [activities, filters]
  );

  const recCards = useMemo(() => buildWeatherRecommendationCards(weather), [weather]);

  const stats = useMemo(() => {
    const total = activities.length;
    const completed = activities.filter((a) => a.completed).length;
    const pending = activities.filter((a) => !a.completed).length;
    const outdoor = activities.filter((a) => a.isOutdoor).length;
    return { total, completed, pending, outdoor };
  }, [activities]);

  const displayName = user?.email?.split("@")[0] ?? "there";

  const setDatePreset = (preset: DateFilterPreset) =>
    setFilters((f) => ({ ...f, datePreset: preset }));
  const setCategory = (category: ActivityCategory | "all") =>
    setFilters((f) => ({ ...f, category }));
  const setStatus = (status: StatusFilter) => setFilters((f) => ({ ...f, status }));

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <FlatList
        style={styles.list}
        contentContainerStyle={styles.listContent}
        data={filtered}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing || loading} onRefresh={onRefresh} />
        }
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.hero}>
              <Text style={styles.greeting}>Hello, {displayName}</Text>
              <Text style={styles.heroSubtitle}>Plan activities with live weather context</Text>
            </View>

            <WeatherCard weather={weather} loading={loading} cityFallback={weatherCity} />
            <WeatherRecommendationCards cards={recCards} />
            <DashboardStats
              total={stats.total}
              completed={stats.completed}
              pending={stats.pending}
              outdoor={stats.outdoor}
            />

            <Text style={styles.sectionLabel}>Search & filters</Text>
            <View style={[styles.searchBox, shadows.soft]}>
              <TextInput
                value={filters.search}
                onChangeText={(text) => setFilters((f) => ({ ...f, search: text }))}
                placeholder="Search title, location, notes"
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
              />
            </View>

            <Text style={styles.filterHeading}>When</Text>
            <View style={styles.chipRow}>
              {DATE_OPTIONS.map((opt) => (
                <Chip
                  key={opt.key}
                  label={opt.label}
                  active={filters.datePreset === opt.key}
                  onPress={() => setDatePreset(opt.key)}
                />
              ))}
            </View>

            <Text style={styles.filterHeading}>Category</Text>
            <View style={styles.chipRowWrap}>
              <Chip
                label="All"
                active={filters.category === "all"}
                onPress={() => setCategory("all")}
              />
              {ACTIVITY_CATEGORIES.map((cat) => (
                <Chip
                  key={cat}
                  label={cat}
                  active={filters.category === cat}
                  onPress={() => setCategory(cat)}
                />
              ))}
            </View>

            <Text style={styles.filterHeading}>Status</Text>
            <View style={styles.chipRow}>
              {STATUS_OPTIONS.map((opt) => (
                <Chip
                  key={opt.key}
                  label={opt.label}
                  active={filters.status === opt.key}
                  onPress={() => setStatus(opt.key)}
                />
              ))}
            </View>

            <View style={styles.actionsRow}>
              <View style={styles.actionGrow}>
                <PrimaryButton title="Add activity" onPress={() => navigation.navigate("ActivityForm")} />
              </View>
            </View>
            <Pressable onPress={handleLogout} style={styles.logout}>
              <Text style={styles.logoutText}>Log out</Text>
            </Pressable>

            <Text style={styles.sectionTitle}>Your activities</Text>
            {filtered.length === 0 && activities.length > 0 ? (
              <Text style={styles.filterEmpty}>No matches for these filters.</Text>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <ActivityCard
            item={item}
            onEdit={() => navigation.navigate("ActivityForm", { activityId: item.id })}
            onDelete={() => handleDelete(item.id)}
            onToggleComplete={(next) => handleToggleComplete(item, next)}
            toggling={togglingId === item.id}
          />
        )}
        ListEmptyComponent={
          activities.length === 0 ? (
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyText}>No activities yet. Add your first plan.</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  list: {
    flex: 1
  },
  listContent: {
    paddingBottom: 40
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8
  },
  hero: {
    marginBottom: 16
  },
  greeting: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.text,
    letterSpacing: -0.3
  },
  heroSubtitle: {
    marginTop: 6,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    fontWeight: "500"
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 10,
    letterSpacing: 0.2
  },
  searchBox: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14
  },
  searchInput: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.text,
    fontWeight: "500"
  },
  filterHeading: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 4
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12
  },
  chipRowWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  chipText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.textSecondary
  },
  chipTextActive: {
    color: colors.white
  },
  actionsRow: {
    marginTop: 8,
    marginBottom: 8
  },
  actionGrow: {
    width: "100%"
  },
  logout: {
    alignItems: "center",
    paddingVertical: 10,
    marginBottom: 8
  },
  logoutText: {
    color: colors.textSecondary,
    fontWeight: "700",
    fontSize: 14
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 10,
    marginTop: 8,
    letterSpacing: 0.2
  },
  filterEmpty: {
    color: colors.textSecondary,
    marginBottom: 12,
    fontSize: 14
  },
  emptyWrap: {
    paddingHorizontal: 16,
    paddingVertical: 24,
    alignItems: "center",
    justifyContent: "center"
  },
  emptyText: {
    color: colors.textSecondary,
    textAlign: "center",
    fontSize: 15
  }
});
