import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  ActivityCategory,
  ActivityPriority,
  RootStackParamList,
  WeatherInfo
} from "../types";
import { PrimaryButton } from "../components/PrimaryButton";
import { colors, categoryColors, priorityColors, radii, shadows } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { activityService } from "../services/activityService";
import { weatherService } from "../services/weatherService";
import { LoadingOverlay } from "../components/LoadingOverlay";
import { getIndoorSuggestion, getWeatherSuitability } from "../utils/activityRecommendation";
import { ACTIVITY_CATEGORIES } from "../utils/activityFilters";
import { buildWeatherRecommendationCards } from "../utils/weatherSmartCards";
import { WeatherRecommendationCards } from "../components/WeatherRecommendationCards";

type Props = NativeStackScreenProps<RootStackParamList, "ActivityForm">;

const PRIORITIES: ActivityPriority[] = ["high", "medium", "low"];

const priorityLabel: Record<ActivityPriority, string> = {
  high: "High",
  medium: "Medium",
  low: "Low"
};

export const ActivityFormScreen = ({ navigation, route }: Props) => {
  const { user } = useAuth();
  const activityId = route.params?.activityId;
  const isEditMode = !!activityId;

  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");
  const [category, setCategory] = useState<ActivityCategory>("Leisure");
  const [priority, setPriority] = useState<ActivityPriority>("medium");
  const [isOutdoor, setIsOutdoor] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState("");
  const [weatherCondition, setWeatherCondition] = useState("");
  const [temperature, setTemperature] = useState<number | null>(null);
  const [weatherIcon, setWeatherIcon] = useState("");
  const weatherAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const init = async () => {
      if (!activityId) return;
      try {
        setInitialLoading(true);
        const existing = await activityService.getById(activityId);
        if (!existing) {
          Alert.alert("Not found", "This activity does not exist anymore.");
          navigation.goBack();
          return;
        }
        setTitle(existing.title);
        setDate(existing.date);
        setLocation(existing.location);
        setNote(existing.note);
        setCategory(existing.category);
        setPriority(existing.priority);
        setIsOutdoor(existing.isOutdoor);
        setCompleted(existing.completed);
      } catch (_err) {
        Alert.alert("Error", "Failed to load activity data.");
      } finally {
        setInitialLoading(false);
      }
    };

    init();
  }, [activityId, navigation]);

  useEffect(() => {
    const city = location.trim();
    if (!city) {
      setWeatherError("");
      setWeatherCondition("");
      setTemperature(null);
      setWeatherIcon("");
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        setWeatherLoading(true);
        setWeatherError("");
        const weather = await weatherService.getCurrentWeather(city);
        if (!weather) {
          setTemperature(null);
          setWeatherCondition("");
          setWeatherIcon("");
          setWeatherError("Weather data is unavailable for this location right now.");
          return;
        }

        setTemperature(weather.temperature);
        setWeatherCondition(weather.condition);
        setWeatherIcon(weather.icon);

        weatherAnim.setValue(0);
        Animated.timing(weatherAnim, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true
        }).start();
      } catch (err) {
        setTemperature(null);
        setWeatherCondition("");
        setWeatherIcon("");
        setWeatherError(
          err instanceof Error ? err.message : "Failed to fetch weather. Please try again."
        );
      } finally {
        setWeatherLoading(false);
      }
    }, 650);

    return () => clearTimeout(timeout);
  }, [location, weatherAnim]);

  const validate = () => {
    if (!title || !date || !location) {
      setError("Title, date, and location are required.");
      return false;
    }
    setError("");
    return true;
  };

  const handleSubmit = async () => {
    if (!user?.uid) {
      Alert.alert("Unauthorized", "Please login first.");
      return;
    }
    if (!validate()) return;

    try {
      setLoading(true);

      const payload = {
        userId: user.uid,
        title: title.trim(),
        date: date.trim(),
        location: location.trim(),
        note: note.trim(),
        category,
        priority,
        completed,
        isOutdoor
      };

      if (isEditMode && activityId) {
        await activityService.update(activityId, payload);
      } else {
        await activityService.create(payload);
      }

      navigation.goBack();
    } catch (_err) {
      Alert.alert("Error", "Failed to save activity.");
    } finally {
      setLoading(false);
    }
  };

  const weatherSuitability = useMemo(
    () => (weatherCondition ? getWeatherSuitability(weatherCondition) : null),
    [weatherCondition]
  );

  const lowerCondition = weatherCondition.toLowerCase();
  const smartSuggestion = useMemo(
    () =>
      getIndoorSuggestion(
        title,
        lowerCondition.includes("rain") ||
          lowerCondition.includes("drizzle") ||
          lowerCondition.includes("thunderstorm")
      ),
    [title, lowerCondition]
  );

  const previewWeather: WeatherInfo | null = useMemo(() => {
    if (temperature === null || !weatherCondition) return null;
    const city = location.trim() || "Preview";
    return {
      temperature,
      condition: weatherCondition,
      icon: weatherIcon || "01d",
      city,
      isRain:
        lowerCondition.includes("rain") ||
        lowerCondition.includes("drizzle") ||
        lowerCondition.includes("thunderstorm")
    };
  }, [temperature, weatherCondition, weatherIcon, location, lowerCondition]);

  const formRecCards = useMemo(
    () => buildWeatherRecommendationCards(previewWeather),
    [previewWeather]
  );

  const renderInput = ({
    label,
    value,
    onChangeText,
    icon,
    placeholder,
    multiline = false
  }: {
    label: string;
    value: string;
    onChangeText: (value: string) => void;
    icon: keyof typeof MaterialCommunityIcons.glyphMap;
    placeholder?: string;
    multiline?: boolean;
  }) => (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.inputWrap, multiline && styles.inputWrapMultiline]}>
        <MaterialCommunityIcons
          name={icon}
          size={20}
          color={colors.textSecondary}
          style={styles.inputIcon}
        />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          multiline={multiline}
          style={[styles.input, multiline && styles.multilineInput]}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.wrapper}>
      {initialLoading && <LoadingOverlay message="Loading activity..." />}
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>{isEditMode ? "Edit activity" : "Create activity"}</Text>
        <Text style={styles.subHeading}>Plan smarter with real-time weather insight</Text>

        <View style={[styles.card, shadows.card]}>
          {renderInput({
            label: "Title",
            value: title,
            onChangeText: setTitle,
            icon: "pencil-outline",
            placeholder: "e.g. Morning run by the river"
          })}
          {renderInput({
            label: "Date (YYYY-MM-DD)",
            value: date,
            onChangeText: setDate,
            icon: "calendar-month-outline",
            placeholder: "2026-05-04"
          })}
          {renderInput({
            label: "Location (city)",
            value: location,
            onChangeText: setLocation,
            icon: "map-marker-outline",
            placeholder: "Jakarta"
          })}

          <Text style={styles.fieldLabel}>Category</Text>
          <View style={styles.chipWrap}>
            {ACTIVITY_CATEGORIES.map((cat) => {
              const pal = categoryColors[cat];
              const active = category === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[
                    styles.choiceChip,
                    { borderColor: pal.border, backgroundColor: active ? pal.bg : colors.surface }
                  ]}
                >
                  <Text style={[styles.choiceChipText, { color: active ? pal.text : colors.textSecondary }]}>
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>Priority</Text>
          <View style={styles.chipWrap}>
            {PRIORITIES.map((p) => {
              const pal = priorityColors[p];
              const active = priority === p;
              return (
                <Pressable
                  key={p}
                  onPress={() => setPriority(p)}
                  style={[
                    styles.choiceChip,
                    { borderColor: pal.border, backgroundColor: active ? pal.bg : colors.surface }
                  ]}
                >
                  <Text style={[styles.choiceChipText, { color: active ? pal.text : colors.textSecondary }]}>
                    {priorityLabel[p]}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchLabel}>Outdoor activity</Text>
              <Text style={styles.switchHint}>Counts toward outdoor stats on your dashboard</Text>
            </View>
            <Switch
              value={isOutdoor}
              onValueChange={setIsOutdoor}
              trackColor={{ false: colors.border, true: "#93C5FD" }}
              thumbColor={isOutdoor ? colors.primary : colors.surface}
            />
          </View>

          {isEditMode ? (
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchLabel}>Mark as completed</Text>
                <Text style={styles.switchHint}>You can also toggle this from the home list</Text>
              </View>
              <Switch
                value={completed}
                onValueChange={setCompleted}
                trackColor={{ false: colors.border, true: "#86EFAC" }}
                thumbColor={completed ? colors.success : colors.surface}
              />
            </View>
          ) : null}

          {weatherLoading && (
            <View style={styles.weatherLoading}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={styles.weatherLoadingText}>Fetching weather…</Text>
            </View>
          )}

          {!!weatherError && <Text style={styles.weatherError}>{weatherError}</Text>}

          {!!weatherCondition && temperature !== null && (
            <Animated.View
              style={[
                styles.weatherCard,
                {
                  opacity: weatherAnim,
                  transform: [
                    {
                      translateY: weatherAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [10, 0]
                      })
                    }
                  ]
                }
              ]}
            >
              <Image
                source={{ uri: `https://openweathermap.org/img/wn/${weatherIcon}@2x.png` }}
                style={styles.weatherIcon}
              />
              <View style={styles.weatherInfo}>
                <Text style={styles.weatherTemp}>{Math.round(temperature)}°C</Text>
                <Text style={styles.weatherCondition}>{weatherCondition}</Text>
              </View>
            </Animated.View>
          )}

          {formRecCards.length > 0 ? <WeatherRecommendationCards cards={formRecCards} /> : null}

          {!!weatherSuitability && (
            <Text style={[styles.suitabilityText, { color: weatherSuitability.color }]}>
              {weatherSuitability.message}
            </Text>
          )}
          {!!smartSuggestion && <Text style={styles.suggestionText}>{smartSuggestion}</Text>}

          {renderInput({
            label: "Note",
            value: note,
            onChangeText: setNote,
            icon: "note-text-outline",
            placeholder: "Add extra context, links, or reminders…",
            multiline: true
          })}

          {!!error && <Text style={styles.formError}>{error}</Text>}

          <PrimaryButton
            title={isEditMode ? "Update activity" : "Save activity"}
            onPress={handleSubmit}
            loading={loading}
          />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: colors.background
  },
  container: {
    padding: 18,
    paddingBottom: 36
  },
  heading: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.text,
    letterSpacing: -0.2
  },
  subHeading: {
    marginTop: 6,
    marginBottom: 16,
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500"
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border
  },
  fieldWrap: {
    marginBottom: 14
  },
  fieldLabel: {
    marginBottom: 8,
    fontWeight: "700",
    color: colors.text,
    fontSize: 13,
    letterSpacing: 0.2
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14
  },
  choiceChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.md,
    borderWidth: 1
  },
  choiceChipText: {
    fontSize: 12,
    fontWeight: "800"
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    paddingVertical: 4,
    gap: 12
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text
  },
  switchHint: {
    marginTop: 4,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 12
  },
  inputWrapMultiline: {
    alignItems: "flex-start",
    paddingTop: 10
  },
  inputIcon: {
    marginRight: 8,
    marginTop: 1
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    color: colors.text,
    fontSize: 15
  },
  multilineInput: {
    minHeight: 96,
    textAlignVertical: "top"
  },
  weatherLoading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10
  },
  weatherLoadingText: {
    marginLeft: 8,
    color: colors.textSecondary,
    fontWeight: "600"
  },
  weatherError: {
    marginBottom: 10,
    color: colors.danger,
    fontWeight: "600"
  },
  weatherCard: {
    marginBottom: 12,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: "#EFF6FF",
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#BFDBFE"
  },
  weatherIcon: {
    width: 62,
    height: 62,
    marginRight: 10
  },
  weatherInfo: {
    flex: 1
  },
  weatherTemp: {
    fontSize: 30,
    fontWeight: "800",
    color: colors.primaryDark
  },
  weatherCondition: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
    fontWeight: "600"
  },
  suitabilityText: {
    marginBottom: 8,
    fontWeight: "700"
  },
  suggestionText: {
    marginBottom: 12,
    color: colors.warning,
    fontWeight: "700"
  },
  formError: {
    color: colors.danger,
    marginBottom: 10,
    fontSize: 12,
    fontWeight: "600"
  }
});
