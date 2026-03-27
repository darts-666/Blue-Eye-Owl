import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CircularProgress } from "@/components/CircularProgress";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";

const DAYS_TO_SHOW = 7;

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { settings, allTracking, todayTracking, computeStreak } = useApp();
  const C = Colors.light;

  const today = new Date();
  const streak = computeStreak();

  const recentDays = useMemo(() => {
    const days = [];
    for (let i = DAYS_TO_SHOW - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const tracking = allTracking[dateStr];
      days.push({
        date: dateStr,
        status: tracking?.day_status ?? "pending",
        isToday: i === 0,
      });
    }
    return days;
  }, [allTracking]);

  const segments = useMemo(() => {
    const counts = { completed: 0, missed: 0, rest_day: 0, pending: 0 };
    for (const d of recentDays) {
      counts[d.status as keyof typeof counts] =
        (counts[d.status as keyof typeof counts] || 0) + 1;
    }
    return [
      { status: "completed" as const, count: counts.completed },
      { status: "missed" as const, count: counts.missed },
      { status: "rest_day" as const, count: counts.rest_day },
      { status: "pending" as const, count: counts.pending },
    ].filter((s) => s.count > 0);
  }, [recentDays]);

  const dayCount = recentDays.filter(
    (d) => d.status === "completed" || d.status === "missed"
  ).length + 1;

  const weightHistory = useMemo(() => {
    const entries = Object.entries(allTracking)
      .filter(([, v]) => v.logged_weight > 0)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-7);
    return entries;
  }, [allTracking]);

  const caloriesConsumed = todayTracking.calories_consumed ?? 0;
  const calorieTarget = settings.daily_calorie_target;
  const calorieProgress = Math.min(caloriesConsumed / calorieTarget, 1);

  const tasks = [
    {
      icon: "food-apple",
      label: "High-Cal Shake",
      time: "Morning",
      done: todayTracking.shake_consumed,
    },
    {
      icon: "weight-lifter",
      label: "Workout",
      time: "Anytime",
      done: todayTracking.workout_completed,
    },
    {
      icon: "sleep",
      label: "Sleep 8h",
      time: "Night",
      done: todayTracking.sleep_hours >= 7,
    },
    {
      icon: "water-outline",
      label: "Water 3L",
      time: "All Day",
      done: todayTracking.water_intake >= 3,
    },
  ];

  const topPadding =
    Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: topPadding + 16 }]}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.appName}>Blue Eye Owl</Text>
            <Text style={styles.dateText}>
              {today.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.streakBadge}>
              <Feather name="zap" size={14} color={C.streakOrange} />
              <Text style={styles.streakText}>{streak} days</Text>
            </View>
            <Pressable
              style={styles.menuBtn}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push("/(tabs)/settings");
              }}
            >
              <Feather name="menu" size={22} color={C.text} />
            </Pressable>
          </View>
        </View>

        {/* Circular Progress */}
        <View style={[styles.card, styles.centerCard]}>
          <CircularProgress
            segments={segments}
            dayCount={dayCount}
            size={200}
            strokeWidth={16}
          />
          <View style={styles.legendRow}>
            <LegendDot color={C.green} label="Completed" />
            <LegendDot color={C.red} label="Missed" />
            <LegendDot color="#2A4A6B" label="Rest Day" />
          </View>
        </View>

        {/* Calorie Bar */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Feather name="zap" size={16} color={C.orange} />
            <Text style={styles.cardTitle}>Calories</Text>
          </View>
          <View style={styles.calorieRow}>
            <Text style={styles.calorieConsumed}>{caloriesConsumed}</Text>
            <Text style={styles.calorieSep}> / </Text>
            <Text style={styles.calorieTarget}>{calorieTarget} kcal</Text>
          </View>
          <View style={styles.progressBg}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${calorieProgress * 100}%`,
                  backgroundColor:
                    calorieProgress >= 0.9 ? C.green : C.blue,
                },
              ]}
            />
          </View>
        </View>

        {/* Weight Graph */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Feather name="trending-up" size={16} color={C.blue} />
            <Text style={styles.cardTitle}>Weight Progress</Text>
          </View>
          {weightHistory.length === 0 ? (
            <View style={styles.emptyState}>
              <Feather name="bar-chart-2" size={28} color={C.textMuted} />
              <Text style={styles.emptyText}>
                Log your weight in Today tab
              </Text>
            </View>
          ) : (
            <WeightChart data={weightHistory} />
          )}
        </View>

        {/* Today Tasks */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Feather name="list" size={16} color={C.tint} />
            <Text style={styles.cardTitle}>Today's Tasks</Text>
          </View>
          {tasks.map((task, i) => (
            <TaskRow key={i} task={task} />
          ))}
        </View>

        <View style={{ height: Platform.OS === "web" ? 100 : 100 }} />
      </ScrollView>
    </View>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
    </View>
  );
}

function TaskRow({
  task,
}: {
  task: { icon: string; label: string; time: string; done: boolean };
}) {
  const C = Colors.light;
  return (
    <View style={styles.taskRow}>
      <View style={[styles.taskIcon, { backgroundColor: task.done ? C.green + "22" : C.cardLight }]}>
        <MaterialCommunityIcons
          name={task.icon as any}
          size={18}
          color={task.done ? C.green : C.textSecondary}
        />
      </View>
      <View style={styles.taskInfo}>
        <Text style={[styles.taskLabel, task.done && { color: C.textSecondary }]}>
          {task.label}
        </Text>
        <Text style={styles.taskTime}>{task.time}</Text>
      </View>
      <View
        style={[
          styles.taskStatus,
          { backgroundColor: task.done ? C.green + "22" : C.red + "22" },
        ]}
      >
        <Text
          style={[
            styles.taskStatusText,
            { color: task.done ? C.green : C.red },
          ]}
        >
          {task.done ? "Done" : "Pending"}
        </Text>
      </View>
    </View>
  );
}

function WeightChart({ data }: { data: [string, any][] }) {
  const C = Colors.light;
  const weights = data.map(([, v]) => v.logged_weight as number);
  const dates = data.map(([k]) => {
    const d = new Date(k);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  });

  const minW = Math.min(...weights);
  const maxW = Math.max(...weights);
  const range = maxW - minW || 1;

  const HEIGHT = 80;
  const WIDTH_PER = 44;
  const totalWidth = data.length * WIDTH_PER;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={{ width: totalWidth, height: HEIGHT + 28, position: "relative" }}>
        {weights.map((w, i) => {
          const pct = (w - minW) / range;
          const barH = Math.max(8, pct * HEIGHT);
          return (
            <View
              key={i}
              style={{
                position: "absolute",
                left: i * WIDTH_PER + 6,
                bottom: 28,
                width: 32,
                height: HEIGHT,
                justifyContent: "flex-end",
                alignItems: "center",
              }}
            >
              <Text style={{ fontFamily: "Rubik_500Medium", fontSize: 10, color: C.blue, marginBottom: 2 }}>
                {w.toFixed(1)}
              </Text>
              <View
                style={{
                  width: 24,
                  height: barH,
                  backgroundColor: C.blue,
                  borderRadius: 6,
                  opacity: 0.85,
                }}
              />
            </View>
          );
        })}
        {dates.map((label, i) => (
          <Text
            key={i}
            style={{
              position: "absolute",
              left: i * WIDTH_PER,
              bottom: 0,
              width: WIDTH_PER,
              textAlign: "center",
              fontFamily: "Rubik_400Regular",
              fontSize: 9,
              color: C.textMuted,
            }}
          >
            {label}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  appName: {
    fontFamily: "Rubik_700Bold",
    fontSize: 22,
    color: Colors.light.text,
    letterSpacing: -0.5,
  },
  dateText: {
    fontFamily: "Rubik_400Regular",
    fontSize: 13,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.streakOrange + "22",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 4,
  },
  streakText: {
    fontFamily: "Rubik_700Bold",
    fontSize: 13,
    color: Colors.light.streakOrange,
  },
  menuBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.light.card,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: Colors.light.card,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  centerCard: {
    alignItems: "center",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 14,
  },
  cardTitle: {
    fontFamily: "Rubik_700Bold",
    fontSize: 15,
    color: Colors.light.text,
  },
  legendRow: {
    flexDirection: "row",
    gap: 14,
    marginTop: 14,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    fontFamily: "Rubik_400Regular",
    fontSize: 12,
    color: Colors.light.textSecondary,
  },
  calorieRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 10,
  },
  calorieConsumed: {
    fontFamily: "Rubik_700Bold",
    fontSize: 28,
    color: Colors.light.text,
  },
  calorieSep: {
    fontFamily: "Rubik_400Regular",
    fontSize: 16,
    color: Colors.light.textSecondary,
  },
  calorieTarget: {
    fontFamily: "Rubik_400Regular",
    fontSize: 15,
    color: Colors.light.textSecondary,
  },
  progressBg: {
    height: 6,
    backgroundColor: Colors.light.cardLight,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  taskIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  taskInfo: {
    flex: 1,
  },
  taskLabel: {
    fontFamily: "Rubik_500Medium",
    fontSize: 14,
    color: Colors.light.text,
  },
  taskTime: {
    fontFamily: "Rubik_400Regular",
    fontSize: 12,
    color: Colors.light.textMuted,
    marginTop: 2,
  },
  taskStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  taskStatusText: {
    fontFamily: "Rubik_700Bold",
    fontSize: 11,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 8,
  },
  emptyText: {
    fontFamily: "Rubik_400Regular",
    fontSize: 13,
    color: Colors.light.textMuted,
    textAlign: "center",
  },
});
