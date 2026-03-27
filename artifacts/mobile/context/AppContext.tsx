import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export interface UserSettings {
  id: string;
  name: string;
  height_cm: number;
  start_weight: number;
  current_weight: number;
  daily_calorie_target: number;
  rest_days: number[];
  current_streak: number;
  onboarding_complete: boolean;
}

export interface DailyTracking {
  date: string;
  shake_consumed: boolean;
  workout_completed: boolean;
  water_intake: number;
  sleep_hours: number;
  logged_weight: number;
  progress_photo_path: string;
  daily_notes: string;
  day_status: "completed" | "missed" | "rest_day" | "pending";
  performance_score: number;
  calories_consumed: number;
}

export interface DietItem {
  item_id: string;
  item_name: string;
  unit_type: string;
  calories_per_unit: number;
  protein_per_unit: number;
}

export interface WorkoutItem {
  workout_id: string;
  exercise_name: string;
  sets_count: number;
  duration_seconds: number;
  rest_between_sets: number;
}

interface AppContextValue {
  settings: UserSettings;
  todayTracking: DailyTracking;
  allTracking: Record<string, DailyTracking>;
  dietItems: DietItem[];
  workouts: WorkoutItem[];
  updateSettings: (s: Partial<UserSettings>) => Promise<void>;
  updateTodayTracking: (t: Partial<DailyTracking>) => Promise<void>;
  addDietItem: (item: DietItem) => Promise<void>;
  removeDietItem: (id: string) => Promise<void>;
  addWorkout: (w: WorkoutItem) => Promise<void>;
  removeWorkout: (id: string) => Promise<void>;
  refreshAll: () => Promise<void>;
  saveTracking: (date: string, data: Partial<DailyTracking>) => Promise<void>;
  getTrackingForDate: (date: string) => DailyTracking | null;
  computeStreak: () => number;
}

const AppContext = createContext<AppContextValue | null>(null);

const TODAY = () => new Date().toISOString().split("T")[0];

const DEFAULT_SETTINGS: UserSettings = {
  id: "user_01",
  name: "",
  height_cm: 175,
  start_weight: 60,
  current_weight: 60,
  daily_calorie_target: 2500,
  rest_days: [0, 6],
  current_streak: 0,
  onboarding_complete: false,
};

const DEFAULT_DIET_ITEMS: DietItem[] = [
  {
    item_id: "d1",
    item_name: "Whole Milk",
    unit_type: "ml",
    calories_per_unit: 0.61,
    protein_per_unit: 0.032,
  },
  {
    item_id: "d2",
    item_name: "Whey Protein",
    unit_type: "scoop",
    calories_per_unit: 120,
    protein_per_unit: 25,
  },
  {
    item_id: "d3",
    item_name: "Rolled Oats",
    unit_type: "grams",
    calories_per_unit: 3.89,
    protein_per_unit: 0.17,
  },
  {
    item_id: "d4",
    item_name: "Peanut Butter",
    unit_type: "tbsp",
    calories_per_unit: 90,
    protein_per_unit: 3.5,
  },
  {
    item_id: "d5",
    item_name: "Banana",
    unit_type: "piece",
    calories_per_unit: 105,
    protein_per_unit: 1.3,
  },
];

const DEFAULT_WORKOUTS: WorkoutItem[] = [
  {
    workout_id: "w1",
    exercise_name: "Push-ups",
    sets_count: 3,
    duration_seconds: 45,
    rest_between_sets: 60,
  },
  {
    workout_id: "w2",
    exercise_name: "Squats",
    sets_count: 3,
    duration_seconds: 45,
    rest_between_sets: 60,
  },
  {
    workout_id: "w3",
    exercise_name: "Pull-ups",
    sets_count: 3,
    duration_seconds: 30,
    rest_between_sets: 90,
  },
  {
    workout_id: "w4",
    exercise_name: "Dips",
    sets_count: 3,
    duration_seconds: 40,
    rest_between_sets: 60,
  },
  {
    workout_id: "w5",
    exercise_name: "Plank",
    sets_count: 3,
    duration_seconds: 60,
    rest_between_sets: 45,
  },
];

function emptyTracking(date: string): DailyTracking {
  return {
    date,
    shake_consumed: false,
    workout_completed: false,
    water_intake: 0,
    sleep_hours: 0,
    logged_weight: 0,
    progress_photo_path: "",
    daily_notes: "",
    day_status: "pending",
    performance_score: 0,
    calories_consumed: 0,
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [allTracking, setAllTracking] = useState<Record<string, DailyTracking>>(
    {}
  );
  const [dietItems, setDietItems] = useState<DietItem[]>(DEFAULT_DIET_ITEMS);
  const [workouts, setWorkouts] = useState<WorkoutItem[]>(DEFAULT_WORKOUTS);

  const loadAll = useCallback(async () => {
    try {
      const [sRaw, tRaw, dRaw, wRaw] = await Promise.all([
        AsyncStorage.getItem("settings"),
        AsyncStorage.getItem("all_tracking"),
        AsyncStorage.getItem("diet_items"),
        AsyncStorage.getItem("workouts"),
      ]);
      if (sRaw) setSettings(JSON.parse(sRaw));
      if (tRaw) setAllTracking(JSON.parse(tRaw));
      if (dRaw) setDietItems(JSON.parse(dRaw));
      if (wRaw) setWorkouts(JSON.parse(wRaw));
    } catch (_) {}
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const updateSettings = useCallback(
    async (s: Partial<UserSettings>) => {
      const next = { ...settings, ...s };
      setSettings(next);
      await AsyncStorage.setItem("settings", JSON.stringify(next));
    },
    [settings]
  );

  const saveTracking = useCallback(
    async (date: string, data: Partial<DailyTracking>) => {
      const existing = allTracking[date] ?? emptyTracking(date);
      const next = { ...existing, ...data };
      const nextAll = { ...allTracking, [date]: next };
      setAllTracking(nextAll);
      await AsyncStorage.setItem("all_tracking", JSON.stringify(nextAll));
    },
    [allTracking]
  );

  const updateTodayTracking = useCallback(
    async (t: Partial<DailyTracking>) => {
      await saveTracking(TODAY(), t);
    },
    [saveTracking]
  );

  const getTrackingForDate = useCallback(
    (date: string): DailyTracking | null => {
      return allTracking[date] ?? null;
    },
    [allTracking]
  );

  const todayTracking = useMemo(() => {
    return allTracking[TODAY()] ?? emptyTracking(TODAY());
  }, [allTracking]);

  const addDietItem = useCallback(
    async (item: DietItem) => {
      const next = [...dietItems, item];
      setDietItems(next);
      await AsyncStorage.setItem("diet_items", JSON.stringify(next));
    },
    [dietItems]
  );

  const removeDietItem = useCallback(
    async (id: string) => {
      const next = dietItems.filter((d) => d.item_id !== id);
      setDietItems(next);
      await AsyncStorage.setItem("diet_items", JSON.stringify(next));
    },
    [dietItems]
  );

  const addWorkout = useCallback(
    async (w: WorkoutItem) => {
      const next = [...workouts, w];
      setWorkouts(next);
      await AsyncStorage.setItem("workouts", JSON.stringify(next));
    },
    [workouts]
  );

  const removeWorkout = useCallback(
    async (id: string) => {
      const next = workouts.filter((w) => w.workout_id !== id);
      setWorkouts(next);
      await AsyncStorage.setItem("workouts", JSON.stringify(next));
    },
    [workouts]
  );

  const computeStreak = useCallback(() => {
    let streak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const tracking = allTracking[dateStr];
      if (!tracking) break;
      if (tracking.day_status === "completed") {
        streak++;
      } else if (tracking.day_status === "rest_day") {
        continue;
      } else {
        break;
      }
    }
    return streak;
  }, [allTracking]);

  const value = useMemo(
    () => ({
      settings,
      todayTracking,
      allTracking,
      dietItems,
      workouts,
      updateSettings,
      updateTodayTracking,
      addDietItem,
      removeDietItem,
      addWorkout,
      removeWorkout,
      refreshAll: loadAll,
      saveTracking,
      getTrackingForDate,
      computeStreak,
    }),
    [
      settings,
      todayTracking,
      allTracking,
      dietItems,
      workouts,
      updateSettings,
      updateTodayTracking,
      addDietItem,
      removeDietItem,
      addWorkout,
      removeWorkout,
      loadAll,
      saveTracking,
      getTrackingForDate,
      computeStreak,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
