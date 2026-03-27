import { Feather } from "@expo/vector-icons";
import React, { useState, useMemo } from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";

const C = Colors.light;

const MONTH_NAMES = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];
const DAY_NAMES = ["Su","Mo","Tu","We","Th","Fr","Sa"];

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const { allTracking, settings, getTrackingForDate } = useApp();
  const today = new Date();

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const daysInMonth = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysCount = new Date(viewYear, viewMonth + 1, 0).getDate();
    const days: (string | null)[] = Array(firstDay).fill(null);
    for (let d = 1; d <= daysCount; d++) {
      const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      days.push(dateStr);
    }
    while (days.length % 7 !== 0) days.push(null);
    return days;
  }, [viewYear, viewMonth]);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  };

  const getDayColor = (dateStr: string) => {
    const tracking = allTracking[dateStr];
    const d = new Date(dateStr);
    const dayOfWeek = d.getDay();
    if (settings.rest_days.includes(dayOfWeek) && !tracking) return "#1C3A5C";
    if (!tracking || tracking.day_status === "pending") return "transparent";
    if (tracking.day_status === "completed") return C.green + "33";
    if (tracking.day_status === "missed") return C.red + "33";
    if (tracking.day_status === "rest_day") return "#1C3A5C";
    return "transparent";
  };

  const getDayDot = (dateStr: string) => {
    const tracking = allTracking[dateStr];
    if (!tracking) return null;
    if (tracking.day_status === "completed") return C.green;
    if (tracking.day_status === "missed") return C.red;
    if (tracking.day_status === "rest_day") return "#2A4A6B";
    return null;
  };

  const todayStr = today.toISOString().split("T")[0];
  const selectedTracking = selectedDate ? getTrackingForDate(selectedDate) : null;

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: topPadding + 16 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Progress Calendar</Text>

        {/* Month Nav */}
        <View style={[styles.card, { padding: 16 }]}>
          <View style={styles.monthNav}>
            <Pressable style={styles.navBtn} onPress={prevMonth}>
              <Feather name="chevron-left" size={20} color={C.text} />
            </Pressable>
            <Text style={styles.monthTitle}>
              {MONTH_NAMES[viewMonth]} {viewYear}
            </Text>
            <Pressable style={styles.navBtn} onPress={nextMonth}>
              <Feather name="chevron-right" size={20} color={C.text} />
            </Pressable>
          </View>

          {/* Day headers */}
          <View style={styles.dayHeaderRow}>
            {DAY_NAMES.map((d) => (
              <Text key={d} style={styles.dayHeader}>{d}</Text>
            ))}
          </View>

          {/* Calendar Grid */}
          <View style={styles.gridContainer}>
            {daysInMonth.map((dateStr, idx) => {
              if (!dateStr) {
                return <View key={idx} style={styles.dayCell} />;
              }
              const dayNum = parseInt(dateStr.split("-")[2], 10);
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDate;
              const bgColor = getDayColor(dateStr);
              const dotColor = getDayDot(dateStr);

              return (
                <Pressable
                  key={idx}
                  style={[
                    styles.dayCell,
                    { backgroundColor: bgColor },
                    isToday && styles.todayCell,
                    isSelected && styles.selectedCell,
                  ]}
                  onPress={() => setSelectedDate(isSelected ? null : dateStr)}
                >
                  <Text
                    style={[
                      styles.dayNum,
                      isToday && styles.todayNum,
                      isSelected && { color: C.text },
                    ]}
                  >
                    {dayNum}
                  </Text>
                  {dotColor && (
                    <View style={[styles.dateDot, { backgroundColor: dotColor }]} />
                  )}
                </Pressable>
              );
            })}
          </View>

          {/* Legend */}
          <View style={styles.legend}>
            <LegendItem color={C.green + "33"} dot={C.green} label="Completed" />
            <LegendItem color={C.red + "33"} dot={C.red} label="Missed" />
            <LegendItem color="#1C3A5C" dot="#2A4A6B" label="Rest Day" />
          </View>
        </View>

        {/* Selected Day Details */}
        {selectedDate && (
          <View style={styles.card}>
            <View style={styles.selectedDateHeader}>
              <Feather name="calendar" size={16} color={C.tint} />
              <Text style={styles.selectedDateTitle}>
                {new Date(selectedDate + "T12:00:00").toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </Text>
            </View>

            {!selectedTracking ? (
              <View style={styles.emptyDay}>
                <Feather name="inbox" size={28} color={C.textMuted} />
                <Text style={styles.emptyDayText}>No data recorded for this day</Text>
              </View>
            ) : (
              <View>
                {/* Status Badge */}
                <View style={[styles.statusBadge, {
                  backgroundColor: selectedTracking.day_status === "completed" ? C.green + "22" :
                    selectedTracking.day_status === "missed" ? C.red + "22" : C.tint + "22"
                }]}>
                  <Text style={[styles.statusBadgeText, {
                    color: selectedTracking.day_status === "completed" ? C.green :
                      selectedTracking.day_status === "missed" ? C.red : C.tint
                  }]}>
                    {selectedTracking.day_status.replace("_", " ").toUpperCase()}
                  </Text>
                </View>

                {/* Photo */}
                {selectedTracking.progress_photo_path ? (
                  <Image
                    source={{ uri: selectedTracking.progress_photo_path }}
                    style={styles.dayPhoto}
                    resizeMode="cover"
                  />
                ) : null}

                {/* Stats Grid */}
                <View style={styles.statsGrid}>
                  <StatBox icon="droplets" label="Water" value={`${selectedTracking.water_intake}L`} color={C.blue} />
                  <StatBox icon="moon" label="Sleep" value={`${selectedTracking.sleep_hours}h`} color={C.tint} />
                  <StatBox icon="trending-up" label="Weight" value={selectedTracking.logged_weight > 0 ? `${selectedTracking.logged_weight}kg` : "—"} color={C.orange} />
                  <StatBox icon="zap" label="Calories" value={`${selectedTracking.calories_consumed}`} color={C.green} />
                </View>

                {/* Task Checkmarks */}
                <View style={styles.taskList}>
                  <TaskCheck done={selectedTracking.shake_consumed} label="High-Cal Shake" />
                  <TaskCheck done={selectedTracking.workout_completed} label="Workout Done" />
                  <TaskCheck done={selectedTracking.sleep_hours >= 7} label="Sleep 7+ hours" />
                  <TaskCheck done={selectedTracking.water_intake >= 3} label="Water 3+ Liters" />
                </View>

                {/* Notes */}
                {selectedTracking.daily_notes ? (
                  <View style={styles.notesBlock}>
                    <Text style={styles.notesLabel}>Notes</Text>
                    <Text style={styles.notesText}>{selectedTracking.daily_notes}</Text>
                  </View>
                ) : null}
              </View>
            )}
          </View>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

function LegendItem({ color, dot, label }: { color: string; dot: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendSwatch, { backgroundColor: color, borderRadius: 4 }]}>
        <View style={[styles.legendDot, { backgroundColor: dot }]} />
      </View>
      <Text style={styles.legendLabel}>{label}</Text>
    </View>
  );
}

function StatBox({ icon, label, value, color }: { icon: string; label: string; value: string; color: string }) {
  return (
    <View style={[styles.statBox, { borderColor: color + "44" }]}>
      <Feather name={icon as any} size={14} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function TaskCheck({ done, label }: { done: boolean; label: string }) {
  return (
    <View style={styles.taskCheckRow}>
      <Feather
        name={done ? "check-circle" : "circle"}
        size={16}
        color={done ? C.green : C.textMuted}
      />
      <Text style={[styles.taskCheckLabel, !done && { color: C.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 40 },
  screenTitle: {
    fontFamily: "Rubik_700Bold",
    fontSize: 26,
    color: C.text,
    marginBottom: 20,
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  monthNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  monthTitle: {
    fontFamily: "Rubik_700Bold",
    fontSize: 18,
    color: C.text,
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.cardLight,
    alignItems: "center",
    justifyContent: "center",
  },
  dayHeaderRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  dayHeader: {
    flex: 1,
    textAlign: "center",
    fontFamily: "Rubik_500Medium",
    fontSize: 11,
    color: C.textMuted,
    letterSpacing: 0.5,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    position: "relative",
    marginBottom: 2,
  },
  todayCell: {
    borderWidth: 2,
    borderColor: C.tint,
  },
  selectedCell: {
    backgroundColor: C.tint + "33",
  },
  dayNum: {
    fontFamily: "Rubik_500Medium",
    fontSize: 13,
    color: C.textSecondary,
  },
  todayNum: {
    color: C.tint,
    fontFamily: "Rubik_700Bold",
  },
  dateDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    position: "absolute",
    bottom: 4,
  },
  legend: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 14,
    marginTop: 14,
    flexWrap: "wrap",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  legendSwatch: {
    width: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendLabel: {
    fontFamily: "Rubik_400Regular",
    fontSize: 11,
    color: C.textSecondary,
  },
  selectedDateHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  selectedDateTitle: {
    fontFamily: "Rubik_700Bold",
    fontSize: 16,
    color: C.text,
  },
  emptyDay: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 8,
  },
  emptyDayText: {
    fontFamily: "Rubik_400Regular",
    fontSize: 14,
    color: C.textMuted,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
    marginBottom: 14,
  },
  statusBadgeText: {
    fontFamily: "Rubik_700Bold",
    fontSize: 11,
    letterSpacing: 0.8,
  },
  dayPhoto: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginBottom: 14,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  statBox: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: C.cardLight,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    gap: 4,
  },
  statValue: {
    fontFamily: "Rubik_700Bold",
    fontSize: 18,
    color: C.text,
  },
  statLabel: {
    fontFamily: "Rubik_400Regular",
    fontSize: 11,
    color: C.textSecondary,
  },
  taskList: {
    gap: 8,
    marginBottom: 14,
  },
  taskCheckRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  taskCheckLabel: {
    fontFamily: "Rubik_500Medium",
    fontSize: 14,
    color: C.text,
  },
  notesBlock: {
    backgroundColor: C.cardLight,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  notesLabel: {
    fontFamily: "Rubik_700Bold",
    fontSize: 12,
    color: C.textSecondary,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  notesText: {
    fontFamily: "Rubik_400Regular",
    fontSize: 14,
    color: C.text,
    lineHeight: 22,
  },
});
