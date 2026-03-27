import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import Colors from "@/constants/colors";

const C = Colors.light;

interface Section {
  id: string;
  title: string;
  icon: string;
  color: string;
  content: string;
}

const SHAKE_RECIPE: Section[] = [
  {
    id: "r1",
    title: "Classic Mass Gainer Shake",
    icon: "coffee",
    color: C.green,
    content:
      "Ingredients:\n• 500ml whole milk\n• 2 scoops whey protein\n• 80g rolled oats\n• 2 tbsp peanut butter\n• 1 large banana\n• 1 tbsp honey\n\nInstructions:\n1. Add all ingredients to blender\n2. Blend on high for 45-60 seconds until smooth\n3. Drink within 30 minutes\n\nMacros: ~900-1000 kcal | 60g protein | 100g carbs",
  },
  {
    id: "r2",
    title: "Ensure High-Calorie Shake",
    icon: "droplets",
    color: C.blue,
    content:
      "Ingredients:\n• 1 can Ensure Plus (vanilla)\n• 200ml whole milk\n• 1 scoop milk powder\n• 1 tbsp peanut butter\n• 1 banana\n\nInstructions:\n1. Pour Ensure into blender\n2. Add milk, milk powder, peanut butter, banana\n3. Blend for 30 seconds\n4. Serve chilled\n\nMacros: ~700-750 kcal | 35g protein",
  },
  {
    id: "r3",
    title: "Night-Time Recovery Shake",
    icon: "moon",
    color: C.tint,
    content:
      "Best consumed 1 hour before bed:\n\n• 400ml milk\n• 2 scoops casein protein (or cottage cheese)\n• 1 tbsp almond butter\n• A pinch of cinnamon\n\nBlend until smooth. Casein digests slowly, feeding muscles through the night.\n\nMacros: ~500 kcal | 45g slow-release protein",
  },
];

const TIPS: Section[] = [
  {
    id: "t1",
    title: "The Ectomorph Advantage",
    icon: "zap",
    color: C.orange,
    content:
      "Ectomorphs have fast metabolisms. This is actually an advantage — you rarely accumulate excess fat. But to build muscle, you must eat more than you burn.\n\nKey principle: You must be in a consistent caloric SURPLUS of 300-500 kcal per day to build muscle effectively.",
  },
  {
    id: "t2",
    title: "Nutrition Strategy",
    icon: "target",
    color: C.green,
    content:
      "• Eat every 3-4 hours — never skip meals\n• Aim for 1.6-2.2g protein per kg of bodyweight\n• Don't fear carbs — they are muscle fuel\n• Liquid calories (shakes) are easier to consume in volume\n• Track your food daily for the first month\n• Pre-workout meal: 90 min before training\n• Post-workout: eat within 30 minutes",
  },
  {
    id: "t3",
    title: "Workout Principles",
    icon: "activity",
    color: C.red,
    content:
      "For ectomorphs, LESS is often MORE:\n\n• Focus on compound movements (push-ups, squats, pull-ups, dips)\n• 3-4 sessions per week is optimal\n• Progressive overload is KEY — add reps or sets weekly\n• Rest 48h between training same muscle groups\n• Sessions: 45-60 minutes max\n• Avoid excessive cardio — it burns calories you need for growth",
  },
  {
    id: "t4",
    title: "Sleep & Recovery",
    icon: "moon",
    color: C.tint,
    content:
      "Muscle is built during REST, not during training:\n\n• Target 7-9 hours of sleep nightly\n• Sleep before midnight for optimal hormone production\n• Growth hormone peaks during deep sleep\n• Consider a protein shake before bed\n• Avoid alcohol — it disrupts sleep quality\n• Cold showers can reduce inflammation after workouts",
  },
  {
    id: "t5",
    title: "Consistency is Everything",
    icon: "calendar",
    color: C.streakOrange,
    content:
      "Transformation takes time. Ectomorphs typically see visible changes in 8-12 weeks with consistent effort.\n\n• Miss 0 shakes in week 1-4\n• Log weight every morning (same conditions)\n• Take weekly photos — the camera doesn't lie\n• Trust the process even when you don't see results\n• A 5-day streak is worth more than 1 perfect week",
  },
  {
    id: "t6",
    title: "Supplement Stack",
    icon: "package",
    color: C.blue,
    content:
      "Recommended for ectomorphs:\n\n• Creatine Monohydrate (5g/day) — most researched supplement for strength\n• Whey Protein — convenient post-workout protein source\n• Vitamin D3 + K2 — supports testosterone production\n• Zinc + Magnesium — improve sleep quality\n• Omega-3 Fish Oil — reduces inflammation\n\nNote: Supplements are NOT substitutes for food.",
  },
];

function AccordionItem({ section }: { section: Section }) {
  const [open, setOpen] = useState(false);
  const height = useSharedValue(0);

  const animStyle = useAnimatedStyle(() => ({
    maxHeight: withTiming(open ? 600 : 0, { duration: 250 }),
    opacity: withTiming(open ? 1 : 0, { duration: 200 }),
  }));

  const toggle = () => {
    setOpen(prev => !prev);
  };

  return (
    <View style={styles.accordionItem}>
      <Pressable style={styles.accordionHeader} onPress={toggle}>
        <View style={[styles.accordionIcon, { backgroundColor: section.color + "22" }]}>
          <Feather name={section.icon as any} size={16} color={section.color} />
        </View>
        <Text style={styles.accordionTitle}>{section.title}</Text>
        <Feather name={open ? "chevron-up" : "chevron-down"} size={16} color={C.textSecondary} />
      </Pressable>
      <Animated.View style={[styles.accordionContent, animStyle]}>
        <Text style={styles.accordionText}>{section.content}</Text>
      </Animated.View>
    </View>
  );
}

export default function GuideScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<"recipes" | "tips">("recipes");
  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  const sections = tab === "recipes" ? SHAKE_RECIPE : TIPS;

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: topPadding + 16 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Guide</Text>

        {/* Tab Toggle */}
        <View style={styles.tabRow}>
          <Pressable
            style={[styles.tabBtn, tab === "recipes" && styles.tabBtnActive]}
            onPress={() => setTab("recipes")}
          >
            <Feather name="coffee" size={14} color={tab === "recipes" ? "#fff" : C.textSecondary} />
            <Text style={[styles.tabBtnText, tab === "recipes" && styles.tabBtnTextActive]}>
              Recipes
            </Text>
          </Pressable>
          <Pressable
            style={[styles.tabBtn, tab === "tips" && styles.tabBtnActive]}
            onPress={() => setTab("tips")}
          >
            <Feather name="book-open" size={14} color={tab === "tips" ? "#fff" : C.textSecondary} />
            <Text style={[styles.tabBtnText, tab === "tips" && styles.tabBtnTextActive]}>
              Tips & Science
            </Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          {sections.map((section, i) => (
            <View key={section.id}>
              <AccordionItem section={section} />
              {i < sections.length - 1 && <View style={styles.sep} />}
            </View>
          ))}
        </View>

        {/* Quick Reference */}
        <View style={styles.quickRef}>
          <Text style={styles.quickRefTitle}>Quick Reference</Text>
          <View style={styles.quickRefGrid}>
            <QuickStat label="Protein" value="2g/kg" color={C.green} />
            <QuickStat label="Calorie Surplus" value="+400" color={C.orange} />
            <QuickStat label="Water" value="3L/day" color={C.blue} />
            <QuickStat label="Sleep" value="8h/night" color={C.tint} />
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

function QuickStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={[styles.quickStatBox, { borderColor: color + "44" }]}>
      <Text style={[styles.quickStatValue, { color }]}>{value}</Text>
      <Text style={styles.quickStatLabel}>{label}</Text>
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
  tabRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
  },
  tabBtnActive: {
    backgroundColor: C.tint,
    borderColor: C.tint,
  },
  tabBtnText: {
    fontFamily: "Rubik_500Medium",
    fontSize: 13,
    color: C.textSecondary,
  },
  tabBtnTextActive: {
    color: "#fff",
    fontFamily: "Rubik_700Bold",
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 14,
  },
  sep: {
    height: 1,
    backgroundColor: C.border,
  },
  accordionItem: {},
  accordionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
  },
  accordionIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  accordionTitle: {
    flex: 1,
    fontFamily: "Rubik_500Medium",
    fontSize: 14,
    color: C.text,
  },
  accordionContent: {
    overflow: "hidden",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  accordionText: {
    fontFamily: "Rubik_400Regular",
    fontSize: 14,
    color: C.textSecondary,
    lineHeight: 22,
  },
  quickRef: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: C.border,
  },
  quickRefTitle: {
    fontFamily: "Rubik_700Bold",
    fontSize: 15,
    color: C.text,
    marginBottom: 14,
  },
  quickRefGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  quickStatBox: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: C.cardLight,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    gap: 4,
  },
  quickStatValue: {
    fontFamily: "Rubik_900Black",
    fontSize: 20,
  },
  quickStatLabel: {
    fontFamily: "Rubik_400Regular",
    fontSize: 12,
    color: C.textSecondary,
  },
});
