import { Feather, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";

const C = Colors.light;

export default function TasksScreen() {
  const insets = useSafeAreaInsets();
  const { todayTracking, updateTodayTracking, settings, workouts, dietItems } = useApp();

  const [waterInput, setWaterInput] = useState(
    todayTracking.water_intake.toString()
  );
  const [sleepInput, setSleepInput] = useState(
    todayTracking.sleep_hours.toString()
  );
  const [weightInput, setWeightInput] = useState(
    todayTracking.logged_weight > 0
      ? todayTracking.logged_weight.toString()
      : ""
  );
  const [notesInput, setNotesInput] = useState(todayTracking.daily_notes);
  const [activeTimer, setActiveTimer] = useState<string | null>(null);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerPhase, setTimerPhase] = useState<"work" | "rest">("work");
  const [currentSet, setCurrentSet] = useState(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const totalCalories = React.useMemo(
    () => Math.round(dietItems.reduce((sum, item) => sum + item.calories_per_unit, 0)),
    [dietItems]
  );

  const saveField = useCallback(
    async (field: string, value: any) => {
      await updateTodayTracking({ [field]: value } as any);
    },
    [updateTodayTracking]
  );

  const toggleShake = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const next = !todayTracking.shake_consumed;
    await updateTodayTracking({
      shake_consumed: next,
      calories_consumed: next ? totalCalories : 0,
    });
  };

  const toggleWorkout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await updateTodayTracking({ workout_completed: !todayTracking.workout_completed });
    checkAndUpdateStatus();
  };

  const checkAndUpdateStatus = async () => {
    const { shake_consumed, workout_completed, water_intake, sleep_hours } = todayTracking;
    const score = [shake_consumed, workout_completed, water_intake >= 3, sleep_hours >= 7].filter(Boolean).length;
    const status = score === 4 ? "completed" : "pending";
    const performance = Math.ceil((score / 4) * 5);
    await updateTodayTracking({ day_status: status, performance_score: performance });
  };

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission needed", "We need photo access to save progress photos.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      await saveField("progress_photo_path", result.assets[0].uri);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  };

  const startTimer = (workoutId: string, exercise: { duration_seconds: number; sets_count: number; rest_between_sets: number }) => {
    if (activeTimer === workoutId) {
      stopTimer();
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setActiveTimer(workoutId);
    setTimerPhase("work");
    setCurrentSet(1);
    setTimerSeconds(exercise.duration_seconds);

    if (timerRef.current) clearInterval(timerRef.current);
    let secs = exercise.duration_seconds;
    let phase: "work" | "rest" = "work";
    let set = 1;

    timerRef.current = setInterval(() => {
      secs -= 1;
      setTimerSeconds(secs);
      if (secs <= 0) {
        if (phase === "work" && set < exercise.sets_count) {
          phase = "rest";
          secs = exercise.rest_between_sets;
          setTimerPhase("rest");
        } else if (phase === "rest") {
          phase = "work";
          set += 1;
          secs = exercise.duration_seconds;
          setCurrentSet(set);
          setTimerPhase("work");
        } else {
          stopTimer();
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
      }
    }, 1000);
  };

  const stopTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setActiveTimer(null);
    setTimerSeconds(0);
    setCurrentSet(1);
    setTimerPhase("work");
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: topPadding + 16 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.screenTitle}>Today's Plan</Text>
        <Text style={styles.screenSubtitle}>
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </Text>

        {/* Diet Section */}
        <SectionHeader icon="droplets" label="Nutrition" color={C.green} />
        <View style={styles.card}>
          <Pressable
            style={styles.checkRow}
            onPress={toggleShake}
          >
            <View style={[styles.checkbox, todayTracking.shake_consumed && styles.checkboxDone]}>
              {todayTracking.shake_consumed && <Feather name="check" size={14} color="#000" />}
            </View>
            <View style={styles.checkInfo}>
              <Text style={styles.checkLabel}>High-Calorie Shake</Text>
              <Text style={styles.checkSub}>~{totalCalories} kcal · {dietItems.length} ingredients</Text>
            </View>
          </Pressable>
          <View style={styles.separator} />
          <View style={styles.inlineInputRow}>
            <MaterialCommunityIcons name="water" size={18} color={C.blue} />
            <TextInput
              style={styles.inlineInput}
              placeholder="Water intake (L)"
              placeholderTextColor={C.textMuted}
              value={waterInput}
              onChangeText={setWaterInput}
              keyboardType="decimal-pad"
              onBlur={async () => {
                const v = parseFloat(waterInput) || 0;
                await saveField("water_intake", v);
                await checkAndUpdateStatus();
              }}
            />
            <Text style={styles.inputUnit}>L</Text>
          </View>
        </View>

        {/* Workout Section */}
        <SectionHeader icon="activity" label="Workout" color={C.orange} />
        <View style={styles.card}>
          {workouts.map((w) => {
            const isActive = activeTimer === w.workout_id;
            return (
              <View key={w.workout_id} style={styles.workoutRow}>
                <View style={styles.workoutInfo}>
                  <Text style={styles.workoutName}>{w.exercise_name}</Text>
                  <Text style={styles.workoutMeta}>
                    {w.sets_count} sets · {w.duration_seconds}s work · {w.rest_between_sets}s rest
                  </Text>
                  {isActive && (
                    <View style={styles.timerBadge}>
                      <View style={[styles.timerDot, { backgroundColor: timerPhase === "work" ? C.green : C.orange }]} />
                      <Text style={[styles.timerText, { color: timerPhase === "work" ? C.green : C.orange }]}>
                        Set {currentSet} · {timerPhase === "work" ? "WORK" : "REST"} · {formatTime(timerSeconds)}
                      </Text>
                    </View>
                  )}
                </View>
                <Pressable
                  style={[styles.timerBtn, isActive && styles.timerBtnActive]}
                  onPress={() =>
                    startTimer(w.workout_id, {
                      duration_seconds: w.duration_seconds,
                      sets_count: w.sets_count,
                      rest_between_sets: w.rest_between_sets,
                    })
                  }
                >
                  <Feather
                    name={isActive ? "square" : "play"}
                    size={14}
                    color={isActive ? C.red : C.green}
                  />
                </Pressable>
              </View>
            );
          })}
          <View style={styles.separator} />
          <Pressable
            style={styles.checkRow}
            onPress={toggleWorkout}
          >
            <View style={[styles.checkbox, todayTracking.workout_completed && styles.checkboxDone]}>
              {todayTracking.workout_completed && <Feather name="check" size={14} color="#000" />}
            </View>
            <Text style={styles.checkLabel}>Mark Workout Complete</Text>
          </Pressable>
        </View>

        {/* Sleep & Weight */}
        <SectionHeader icon="moon" label="Recovery & Weight" color={C.tint} />
        <View style={styles.card}>
          <View style={styles.inlineInputRow}>
            <Feather name="moon" size={18} color={C.tint} />
            <TextInput
              style={styles.inlineInput}
              placeholder="Sleep hours"
              placeholderTextColor={C.textMuted}
              value={sleepInput}
              onChangeText={setSleepInput}
              keyboardType="decimal-pad"
              onBlur={async () => {
                const v = parseFloat(sleepInput) || 0;
                await saveField("sleep_hours", v);
                await checkAndUpdateStatus();
              }}
            />
            <Text style={styles.inputUnit}>hrs</Text>
          </View>
          <View style={styles.separator} />
          <View style={styles.inlineInputRow}>
            <Feather name="trending-up" size={18} color={C.orange} />
            <TextInput
              style={styles.inlineInput}
              placeholder="Body weight"
              placeholderTextColor={C.textMuted}
              value={weightInput}
              onChangeText={setWeightInput}
              keyboardType="decimal-pad"
              onBlur={async () => {
                const v = parseFloat(weightInput) || 0;
                if (v > 0) {
                  await saveField("logged_weight", v);
                }
              }}
            />
            <Text style={styles.inputUnit}>kg</Text>
          </View>
        </View>

        {/* Photo Upload */}
        <SectionHeader icon="camera" label="Progress Photo" color={C.blue} />
        <View style={styles.card}>
          {todayTracking.progress_photo_path ? (
            <View>
              <Image
                source={{ uri: todayTracking.progress_photo_path }}
                style={styles.photoPreview}
              />
              <Pressable style={styles.photoBtn} onPress={pickPhoto}>
                <Feather name="refresh-cw" size={15} color={C.tint} />
                <Text style={styles.photoBtnText}>Change Photo</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable style={styles.photoUpload} onPress={pickPhoto}>
              <Feather name="camera" size={28} color={C.textMuted} />
              <Text style={styles.photoUploadText}>Tap to add progress photo</Text>
            </Pressable>
          )}
        </View>

        {/* Notes */}
        <SectionHeader icon="edit-3" label="Notes" color={C.textSecondary} />
        <View style={styles.card}>
          <TextInput
            style={styles.notesInput}
            placeholder="How do you feel today? Note fatigue, soreness, or achievements..."
            placeholderTextColor={C.textMuted}
            value={notesInput}
            onChangeText={setNotesInput}
            multiline
            numberOfLines={4}
            onBlur={async () => {
              await saveField("daily_notes", notesInput);
            }}
          />
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

function SectionHeader({ icon, label, color }: { icon: string; label: string; color: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Feather name={icon as any} size={14} color={color} />
      <Text style={[styles.sectionTitle, { color }]}>{label}</Text>
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  screenTitle: {
    fontFamily: "Rubik_700Bold",
    fontSize: 26,
    color: C.text,
    marginBottom: 4,
  },
  screenSubtitle: {
    fontFamily: "Rubik_400Regular",
    fontSize: 14,
    color: C.textSecondary,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
    marginTop: 8,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontFamily: "Rubik_700Bold",
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  separator: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 12,
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxDone: {
    backgroundColor: C.green,
    borderColor: C.green,
  },
  checkInfo: { flex: 1 },
  checkLabel: {
    fontFamily: "Rubik_500Medium",
    fontSize: 15,
    color: C.text,
  },
  checkSub: {
    fontFamily: "Rubik_400Regular",
    fontSize: 12,
    color: C.textSecondary,
    marginTop: 2,
  },
  inlineInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  inlineInput: {
    flex: 1,
    fontFamily: "Rubik_400Regular",
    fontSize: 16,
    color: C.text,
    paddingVertical: 4,
  },
  inputUnit: {
    fontFamily: "Rubik_500Medium",
    fontSize: 14,
    color: C.textSecondary,
  },
  workoutRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  workoutInfo: { flex: 1 },
  workoutName: {
    fontFamily: "Rubik_500Medium",
    fontSize: 15,
    color: C.text,
  },
  workoutMeta: {
    fontFamily: "Rubik_400Regular",
    fontSize: 12,
    color: C.textSecondary,
    marginTop: 2,
  },
  timerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
    backgroundColor: C.cardLight,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  timerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  timerText: {
    fontFamily: "Rubik_700Bold",
    fontSize: 12,
  },
  timerBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.green + "22",
    alignItems: "center",
    justifyContent: "center",
  },
  timerBtnActive: {
    backgroundColor: C.red + "22",
  },
  photoUpload: {
    height: 120,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    borderStyle: "dashed",
    gap: 8,
  },
  photoUploadText: {
    fontFamily: "Rubik_400Regular",
    fontSize: 13,
    color: C.textMuted,
  },
  photoPreview: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    marginBottom: 12,
  },
  photoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    justifyContent: "center",
  },
  photoBtnText: {
    fontFamily: "Rubik_500Medium",
    fontSize: 14,
    color: C.tint,
  },
  notesInput: {
    fontFamily: "Rubik_400Regular",
    fontSize: 15,
    color: C.text,
    minHeight: 100,
    textAlignVertical: "top",
  },
});
