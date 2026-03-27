import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { useApp, DietItem, WorkoutItem } from "@/context/AppContext";

const C = Colors.light;

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { settings, updateSettings, dietItems, addDietItem, removeDietItem, workouts, addWorkout, removeWorkout } = useApp();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const [name, setName] = useState(settings.name);
  const [height, setHeight] = useState(settings.height_cm.toString());
  const [weight, setWeight] = useState(settings.current_weight.toString());
  const [age, setAge] = useState("25");
  const [calorieTarget, setCalorieTarget] = useState(settings.daily_calorie_target.toString());

  const [newDietName, setNewDietName] = useState("");
  const [newDietUnit, setNewDietUnit] = useState("");
  const [newDietCal, setNewDietCal] = useState("");
  const [newDietProtein, setNewDietProtein] = useState("");

  const [newWorkoutName, setNewWorkoutName] = useState("");
  const [newWorkoutSets, setNewWorkoutSets] = useState("3");
  const [newWorkoutDuration, setNewWorkoutDuration] = useState("45");
  const [newWorkoutRest, setNewWorkoutRest] = useState("60");

  const bmi = React.useMemo(() => {
    const w = parseFloat(weight);
    const h = parseFloat(height);
    if (!w || !h) return 0;
    return w / ((h / 100) ** 2);
  }, [weight, height]);
  const bodyType = bmi < 18.5 ? "Ectomorph (Lean)" : bmi < 25 ? "Mesomorph (Average)" : "Endomorph (Stocky)";

  const toggleRestDay = async (day: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const current = settings.rest_days;
    const next = current.includes(day) ? current.filter(d => d !== day) : [...current, day];
    await updateSettings({ rest_days: next });
  };

  const saveProfile = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await updateSettings({
      name,
      height_cm: parseFloat(height) || settings.height_cm,
      current_weight: parseFloat(weight) || settings.current_weight,
      daily_calorie_target: parseInt(calorieTarget) || settings.daily_calorie_target,
      onboarding_complete: true,
    });
    Alert.alert("Saved", "Your profile has been updated.");
  };

  const handleAddDiet = async () => {
    if (!newDietName.trim()) return;
    const item: DietItem = {
      item_id: Date.now().toString(),
      item_name: newDietName.trim(),
      unit_type: newDietUnit.trim() || "unit",
      calories_per_unit: parseFloat(newDietCal) || 0,
      protein_per_unit: parseFloat(newDietProtein) || 0,
    };
    await addDietItem(item);
    setNewDietName("");
    setNewDietUnit("");
    setNewDietCal("");
    setNewDietProtein("");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleAddWorkout = async () => {
    if (!newWorkoutName.trim()) return;
    const item: WorkoutItem = {
      workout_id: Date.now().toString(),
      exercise_name: newWorkoutName.trim(),
      sets_count: parseInt(newWorkoutSets) || 3,
      duration_seconds: parseInt(newWorkoutDuration) || 45,
      rest_between_sets: parseInt(newWorkoutRest) || 60,
    };
    await addWorkout(item);
    setNewWorkoutName("");
    setNewWorkoutSets("3");
    setNewWorkoutDuration("45");
    setNewWorkoutRest("60");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: topPadding + 16 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.screenTitle}>Settings</Text>

        {/* BMI / Profile */}
        <SectionHeader icon="user" label="Profile & Body Analysis" color={C.blue} />
        <View style={styles.card}>
          <SettingInput label="Your Name" value={name} onChangeText={setName} placeholder="Enter name" />
          <Sep />
          <View style={styles.rowInputs}>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>Height (cm)</Text>
              <TextInput style={styles.input} value={height} onChangeText={setHeight} keyboardType="decimal-pad" placeholderTextColor={C.textMuted} placeholder="175" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>Weight (kg)</Text>
              <TextInput style={styles.input} value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholderTextColor={C.textMuted} placeholder="60" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.inputLabel}>Age</Text>
              <TextInput style={styles.input} value={age} onChangeText={setAge} keyboardType="number-pad" placeholderTextColor={C.textMuted} placeholder="25" />
            </View>
          </View>
          <Sep />
          <View style={styles.bmiCard}>
            <View>
              <Text style={styles.bmiLabel}>BMI</Text>
              <Text style={styles.bmiValue}>{bmi.toFixed(1)}</Text>
            </View>
            <View style={[styles.bodyTypeBadge, { backgroundColor: bmi < 18.5 ? C.blue + "22" : bmi < 25 ? C.green + "22" : C.orange + "22" }]}>
              <Text style={[styles.bodyTypeText, { color: bmi < 18.5 ? C.blue : bmi < 25 ? C.green : C.orange }]}>{bodyType}</Text>
            </View>
          </View>
          <Sep />
          <SettingInput label="Daily Calorie Target (kcal)" value={calorieTarget} onChangeText={setCalorieTarget} placeholder="2500" keyboardType="number-pad" />
          <Sep />
          <Pressable style={styles.saveBtn} onPress={saveProfile}>
            <Text style={styles.saveBtnText}>Save Profile</Text>
          </Pressable>
        </View>

        {/* Rest Days */}
        <SectionHeader icon="moon" label="Rest Days" color={C.tint} />
        <View style={styles.card}>
          <Text style={styles.cardSub}>Select which days are designated rest days</Text>
          <View style={styles.daysRow}>
            {DAY_NAMES.map((day, idx) => {
              const isRest = settings.rest_days.includes(idx);
              return (
                <Pressable
                  key={day}
                  style={[styles.dayBtn, isRest && styles.dayBtnActive]}
                  onPress={() => toggleRestDay(idx)}
                >
                  <Text style={[styles.dayBtnText, isRest && styles.dayBtnTextActive]}>{day}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Diet Builder */}
        <SectionHeader icon="coffee" label="Diet Builder" color={C.green} />
        <View style={styles.card}>
          {dietItems.map((item) => (
            <View key={item.item_id} style={styles.listRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.listRowName}>{item.item_name}</Text>
                <Text style={styles.listRowSub}>{item.calories_per_unit} kcal / {item.unit_type} · {item.protein_per_unit}g protein</Text>
              </View>
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  removeDietItem(item.item_id);
                }}
              >
                <Feather name="trash-2" size={16} color={C.red} />
              </Pressable>
            </View>
          ))}
          <Sep />
          <Text style={styles.addLabel}>Add Ingredient</Text>
          <TextInput style={styles.addInput} placeholder="Name (e.g. Ensure Vanilla)" placeholderTextColor={C.textMuted} value={newDietName} onChangeText={setNewDietName} />
          <View style={styles.rowInputs}>
            <TextInput style={[styles.addInput, { flex: 1 }]} placeholder="Unit" placeholderTextColor={C.textMuted} value={newDietUnit} onChangeText={setNewDietUnit} />
            <TextInput style={[styles.addInput, { flex: 1 }]} placeholder="kcal" placeholderTextColor={C.textMuted} value={newDietCal} onChangeText={setNewDietCal} keyboardType="decimal-pad" />
            <TextInput style={[styles.addInput, { flex: 1 }]} placeholder="protein" placeholderTextColor={C.textMuted} value={newDietProtein} onChangeText={setNewDietProtein} keyboardType="decimal-pad" />
          </View>
          <Pressable style={styles.addBtn} onPress={handleAddDiet}>
            <Feather name="plus" size={16} color={C.text} />
            <Text style={styles.addBtnText}>Add Ingredient</Text>
          </Pressable>
        </View>

        {/* Workout Config */}
        <SectionHeader icon="activity" label="Workout Configuration" color={C.orange} />
        <View style={styles.card}>
          {workouts.map((w) => (
            <View key={w.workout_id} style={styles.listRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.listRowName}>{w.exercise_name}</Text>
                <Text style={styles.listRowSub}>{w.sets_count} sets · {w.duration_seconds}s work · {w.rest_between_sets}s rest</Text>
              </View>
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  removeWorkout(w.workout_id);
                }}
              >
                <Feather name="trash-2" size={16} color={C.red} />
              </Pressable>
            </View>
          ))}
          <Sep />
          <Text style={styles.addLabel}>Add Exercise</Text>
          <TextInput style={styles.addInput} placeholder="Exercise name" placeholderTextColor={C.textMuted} value={newWorkoutName} onChangeText={setNewWorkoutName} />
          <View style={styles.rowInputs}>
            <View style={{ flex: 1, alignItems: "center" }}>
              <Text style={styles.miniLabel}>Sets</Text>
              <TextInput style={[styles.addInput, { width: "100%", textAlign: "center" }]} placeholder="3" placeholderTextColor={C.textMuted} value={newWorkoutSets} onChangeText={setNewWorkoutSets} keyboardType="number-pad" />
            </View>
            <View style={{ flex: 1, alignItems: "center" }}>
              <Text style={styles.miniLabel}>Work (s)</Text>
              <TextInput style={[styles.addInput, { width: "100%", textAlign: "center" }]} placeholder="45" placeholderTextColor={C.textMuted} value={newWorkoutDuration} onChangeText={setNewWorkoutDuration} keyboardType="number-pad" />
            </View>
            <View style={{ flex: 1, alignItems: "center" }}>
              <Text style={styles.miniLabel}>Rest (s)</Text>
              <TextInput style={[styles.addInput, { width: "100%", textAlign: "center" }]} placeholder="60" placeholderTextColor={C.textMuted} value={newWorkoutRest} onChangeText={setNewWorkoutRest} keyboardType="number-pad" />
            </View>
          </View>
          <Pressable style={styles.addBtn} onPress={handleAddWorkout}>
            <Feather name="plus" size={16} color={C.text} />
            <Text style={styles.addBtnText}>Add Exercise</Text>
          </Pressable>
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

function SettingInput({ label, value, onChangeText, placeholder, keyboardType }: any) {
  return (
    <View>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={C.textMuted}
        keyboardType={keyboardType ?? "default"}
      />
    </View>
  );
}

function Sep() {
  return <View style={styles.sep} />;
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
  cardSub: {
    fontFamily: "Rubik_400Regular",
    fontSize: 13,
    color: C.textSecondary,
    marginBottom: 14,
  },
  inputLabel: {
    fontFamily: "Rubik_500Medium",
    fontSize: 12,
    color: C.textSecondary,
    marginBottom: 6,
  },
  input: {
    fontFamily: "Rubik_400Regular",
    fontSize: 15,
    color: C.text,
    backgroundColor: C.cardLight,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: C.border,
  },
  rowInputs: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 4,
  },
  bmiCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.cardLight,
    borderRadius: 12,
    padding: 14,
  },
  bmiLabel: {
    fontFamily: "Rubik_400Regular",
    fontSize: 12,
    color: C.textSecondary,
  },
  bmiValue: {
    fontFamily: "Rubik_900Black",
    fontSize: 32,
    color: C.text,
  },
  bodyTypeBadge: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  bodyTypeText: {
    fontFamily: "Rubik_700Bold",
    fontSize: 13,
  },
  saveBtn: {
    backgroundColor: C.tint,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 4,
  },
  saveBtnText: {
    fontFamily: "Rubik_700Bold",
    fontSize: 15,
    color: "#fff",
  },
  sep: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 12,
  },
  daysRow: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
  },
  dayBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: C.cardLight,
    borderWidth: 1,
    borderColor: C.border,
  },
  dayBtnActive: {
    backgroundColor: C.tint + "33",
    borderColor: C.tint,
  },
  dayBtnText: {
    fontFamily: "Rubik_500Medium",
    fontSize: 13,
    color: C.textSecondary,
  },
  dayBtnTextActive: {
    color: C.tint,
  },
  listRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    gap: 10,
  },
  listRowName: {
    fontFamily: "Rubik_500Medium",
    fontSize: 14,
    color: C.text,
  },
  listRowSub: {
    fontFamily: "Rubik_400Regular",
    fontSize: 12,
    color: C.textSecondary,
    marginTop: 2,
  },
  addLabel: {
    fontFamily: "Rubik_700Bold",
    fontSize: 13,
    color: C.textSecondary,
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  addInput: {
    fontFamily: "Rubik_400Regular",
    fontSize: 14,
    color: C.text,
    backgroundColor: C.cardLight,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: C.border,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: C.cardLight,
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: C.border,
    marginTop: 4,
  },
  addBtnText: {
    fontFamily: "Rubik_700Bold",
    fontSize: 14,
    color: C.text,
  },
  miniLabel: {
    fontFamily: "Rubik_400Regular",
    fontSize: 11,
    color: C.textSecondary,
    marginBottom: 4,
  },
});
