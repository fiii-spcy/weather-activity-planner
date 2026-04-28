import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { RootStackParamList } from "../types";
import { PrimaryButton } from "../components/PrimaryButton";
import { colors } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { activityService } from "../services/activityService";
import { weatherService } from "../services/weatherService";
import { LoadingOverlay } from "../components/LoadingOverlay";
import {
  getIndoorSuggestion,
  getWeatherSuitability
} from "../utils/activityRecommendation";

type Props = NativeStackScreenProps<RootStackParamList, "ActivityForm">;

export const ActivityFormScreen = ({ navigation, route }: Props) => {
  const { user } = useAuth();
  const activityId = route.params?.activityId;
  const isEditMode = !!activityId;

  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");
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
      } catch (err) {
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
        note: note.trim()
      };

      if (isEditMode && activityId) {
        await activityService.update(activityId, payload);
      } else {
        await activityService.create(payload);
      }

      navigation.goBack();
    } catch (err) {
      Alert.alert("Error", "Failed to save activity.");
    } finally {
      setLoading(false);
    }
  };

  const weatherSuitability = useMemo(
    () => (weatherCondition ? getWeatherSuitability(weatherCondition) : null),
    [weatherCondition]
  );
  const smartSuggestion = useMemo(
    () => getIndoorSuggestion(title, weatherCondition.toLowerCase().includes("rain")),
    [title, weatherCondition]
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
          placeholderTextColor="#94a3b8"
          multiline={multiline}
          style={[styles.input, multiline && styles.multilineInput]}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.wrapper}>
      {initialLoading && <LoadingOverlay message="Loading activity..." />}
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.heading}>{isEditMode ? "Edit Activity" : "Create Activity"}</Text>
        <Text style={styles.subHeading}>Plan smarter with real-time weather insight</Text>

        <View style={styles.card}>
          {renderInput({
            label: "Title",
            value: title,
            onChangeText: setTitle,
            icon: "pencil-outline",
            placeholder: "e.g. Running in the park"
          })}
          {renderInput({
            label: "Date (YYYY-MM-DD)",
            value: date,
            onChangeText: setDate,
            icon: "calendar-month-outline",
            placeholder: "2026-04-27"
          })}
          {renderInput({
            label: "Location (City)",
            value: location,
            onChangeText: setLocation,
            icon: "map-marker-outline",
            placeholder: "Jakarta"
          })}

          {weatherLoading && (
            <View style={styles.weatherLoading}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={styles.weatherLoadingText}>Fetching weather...</Text>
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
            placeholder: "Add detail notes...",
            multiline: true
          })}

          {!!error && <Text style={styles.formError}>{error}</Text>}

          <PrimaryButton
            title={isEditMode ? "Update Activity" : "Save Activity"}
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
    backgroundColor: "#eef3f9"
  },
  container: {
    padding: 18,
    paddingBottom: 30
  },
  heading: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.text,
    letterSpacing: 0.2
  },
  subHeading: {
    marginTop: 4,
    marginBottom: 16,
    color: colors.textSecondary
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    shadowColor: "#1f2937",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6
  },
  fieldWrap: {
    marginBottom: 14
  },
  fieldLabel: {
    marginBottom: 8,
    fontWeight: "600",
    color: colors.text
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: "#f8fafc",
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
    color: colors.text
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
    color: colors.textSecondary
  },
  weatherError: {
    marginBottom: 10,
    color: colors.danger,
    fontWeight: "600"
  },
  weatherCard: {
    marginBottom: 10,
    padding: 12,
    borderRadius: 16,
    backgroundColor: colors.primarySoft,
    flexDirection: "row",
    alignItems: "center"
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
    color: "#1e40af"
  },
  weatherCondition: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2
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
