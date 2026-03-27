import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle, G } from "react-native-svg";
import Colors from "@/constants/colors";

interface Segment {
  status: "completed" | "missed" | "rest_day" | "pending";
  count: number;
}

interface Props {
  segments: Segment[];
  dayCount: number;
  size?: number;
  strokeWidth?: number;
}

export function CircularProgress({ segments, dayCount, size = 180, strokeWidth = 14 }: Props) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  const total = segments.reduce((a, b) => a + b.count, 0) || 1;
  const gap = 0.02;
  const totalGap = gap * segments.length;
  const availableProportion = 1 - totalGap;

  const segmentColors: Record<string, string> = {
    completed: Colors.light.green,
    missed: Colors.light.red,
    rest_day: "#2A4A6B",
    pending: "#1C3A5C",
  };

  let offset = 0;
  const arcs: { strokeDashoffset: number; strokeDasharray: string; color: string }[] = [];

  for (const seg of segments) {
    if (seg.count === 0) continue;
    const proportion = (seg.count / total) * availableProportion;
    const dashLength = proportion * circumference;
    const gapLength = (gap / total) * circumference * total;

    arcs.push({
      strokeDasharray: `${dashLength} ${circumference - dashLength}`,
      strokeDashoffset: circumference * (1 - offset),
      color: segmentColors[seg.status] ?? "#1C3A5C",
    });
    offset += proportion + gap;
  }

  const completedCount = segments.find(s => s.status === "completed")?.count ?? 0;
  const missedCount = segments.find(s => s.status === "missed")?.count ?? 0;
  const ratio = total > 0 ? completedCount / Math.max(completedCount + missedCount, 1) : 0;

  const performanceLabel =
    ratio >= 0.9 ? "Excellent" :
    ratio >= 0.75 ? "Great" :
    ratio >= 0.6 ? "Good" :
    ratio >= 0.4 ? "Fair" :
    "Keep Going";

  const performanceColor =
    ratio >= 0.9 ? Colors.light.green :
    ratio >= 0.75 ? "#4ECDC4" :
    ratio >= 0.6 ? Colors.light.blue :
    ratio >= 0.4 ? Colors.light.orange :
    Colors.light.red;

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        <G rotation="-90" origin={`${center}, ${center}`}>
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke="#1C3A5C"
            strokeWidth={strokeWidth}
            fill="none"
          />
          {arcs.map((arc, i) => (
            <Circle
              key={i}
              cx={center}
              cy={center}
              r={radius}
              stroke={arc.color}
              strokeWidth={strokeWidth}
              fill="none"
              strokeDasharray={arc.strokeDasharray}
              strokeDashoffset={arc.strokeDashoffset}
              strokeLinecap="round"
            />
          ))}
        </G>
      </Svg>
      <View style={[styles.center, { width: size, height: size }]}>
        <Text style={styles.dayLabel}>Day</Text>
        <Text style={styles.dayCount}>{dayCount}</Text>
        <Text style={[styles.performance, { color: performanceColor }]}>{performanceLabel}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  center: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  dayLabel: {
    fontFamily: "Rubik_400Regular",
    fontSize: 13,
    color: Colors.light.textSecondary,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  dayCount: {
    fontFamily: "Rubik_900Black",
    fontSize: 48,
    color: Colors.light.text,
    lineHeight: 56,
  },
  performance: {
    fontFamily: "Rubik_500Medium",
    fontSize: 13,
    marginTop: 2,
  },
});
