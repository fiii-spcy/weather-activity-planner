import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList, Activity, WeatherInfo } from "../types";
import { useAuth } from "../context/AuthContext";
import { activityService } from "../services/activityService";
import { weatherService } from "../services/weatherService";
import { ActivityCard } from "../components/ActivityCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { WeatherCard } from "../components/WeatherCard";
import { colors } from "../constants/theme";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export const HomeScreen = ({ navigation }: Props) => {
  const { user, logout } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);

  const resolveCity = (items: Activity[]) => items[0]?.location || "Jakarta";

  const loadData = useCallback(async () => {
    if (!user?.uid) return;

    try {
      setLoading(true);
      const activityItems = await activityService.listByUser(user.uid);
      setActivities(activityItems);

      const city = resolveCity(activityItems);
      const weatherInfo = await weatherService.getCurrentWeather(city);
      setWeather(weatherInfo);
    } catch (err) {
      Alert.alert("Error", "Failed to load dashboard data.");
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
          } catch (err) {
            Alert.alert("Error", "Unable to delete activity.");
          }
        }
      }
    ]);
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      Alert.alert("Error", "Unable to logout right now.");
    }
  };

  return (
    <View style={styles.container}>
      <WeatherCard weather={weather} />

      <View style={styles.headerActions}>
        <PrimaryButton title="Add Activity" onPress={() => navigation.navigate("ActivityForm")} />
        <View style={{ height: 8 }} />
        <PrimaryButton title="Logout" onPress={handleLogout} variant="outline" />
      </View>

      <Text style={styles.sectionTitle}>Your Activities</Text>

      <FlatList
        style={styles.list}
        data={activities}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing || loading} onRefresh={onRefresh} />}
        renderItem={({ item }) => (
          <ActivityCard
            item={item}
            onEdit={() => navigation.navigate("ActivityForm", { activityId: item.id })}
            onDelete={() => handleDelete(item.id)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyText}>No activities yet. Add your first one.</Text>
          </View>
        }
        contentContainerStyle={[
          styles.listContent,
          activities.length === 0 ? styles.emptyContainer : undefined
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16
  },
  headerActions: {
    marginBottom: 14
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 10
  },
  list: {
    flex: 1
  },
  listContent: {
    paddingBottom: 24
  },
  emptyContainer: {
    flexGrow: 1
  },
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  emptyText: {
    color: colors.textSecondary
  }
});
