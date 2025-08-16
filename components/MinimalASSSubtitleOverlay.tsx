/**
 * Minimal ASS Subtitle Overlay
 * Extracts only essential text and timing from ASS files without complex parsing
 * Displays subtitles as simple text overlay on video
 */

import React, { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

interface SubtitleLine {
  startTime: number;
  endTime: number;
  text: string;
}

interface MinimalASSSubtitleOverlayProps {
  assContent: string;
  currentTime: number; // in milliseconds
  visible: boolean;
  videoWidth: number;
  videoHeight: number;
}

export const MinimalASSSubtitleOverlay: React.FC<
  MinimalASSSubtitleOverlayProps
> = ({ assContent, currentTime, visible, videoWidth, videoHeight }) => {
  const [subtitleLines, setSubtitleLines] = useState<SubtitleLine[]>([]);

  // Extract only essential subtitle data - minimal processing
  useEffect(() => {
    if (!assContent) return;

    const lines = assContent.split("\n");
    const dialogueLines: SubtitleLine[] = [];

    for (const line of lines) {
      // Only process dialogue lines, extract minimal data
      if (line.startsWith("Dialogue:")) {
        const parts = line.split(",");
        if (parts.length >= 10) {
          const startTimeStr = parts[1].trim();
          const endTimeStr = parts[2].trim();

          // Extract text (everything after the 9th comma)
          const textParts = line.split(",");
          const text = textParts
            .slice(9)
            .join(",")
            .replace(/\{[^}]*\}/g, ""); // Remove ASS tags for display

          const startTime = parseTimeToMs(startTimeStr);
          const endTime = parseTimeToMs(endTimeStr);

          if (startTime >= 0 && endTime > startTime && text.trim()) {
            dialogueLines.push({
              startTime,
              endTime,
              text: text.trim(),
            });
          }
        }
      }
    }

    setSubtitleLines(dialogueLines);
  }, [assContent]);

  // Find current subtitle
  const currentSubtitle = useMemo(() => {
    if (!visible || !subtitleLines.length) return null;

    return subtitleLines.find(
      (line) => currentTime >= line.startTime && currentTime <= line.endTime
    );
  }, [currentTime, subtitleLines, visible]);

  if (!currentSubtitle) {
    return null;
  }

  return (
    <View
      style={[styles.container, { width: videoWidth, height: videoHeight }]}
    >
      <View style={styles.subtitleContainer}>
        <Text style={styles.subtitleText}>{currentSubtitle.text}</Text>
      </View>
    </View>
  );
};

// Minimal time parsing function
function parseTimeToMs(timeStr: string): number {
  const parts = timeStr.split(":");
  if (parts.length !== 3) return -1;

  const hours = parseInt(parts[0]) || 0;
  const minutes = parseInt(parts[1]) || 0;
  const secondsParts = parts[2].split(".");
  const seconds = parseInt(secondsParts[0]) || 0;
  const centiseconds = parseInt(secondsParts[1]) || 0;

  return (hours * 3600 + minutes * 60 + seconds) * 1000 + centiseconds * 10;
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    pointerEvents: "none",
    zIndex: 1000,
  },
  subtitleContainer: {
    position: "absolute",
    bottom: 80,
    left: 20,
    right: 20,
    alignItems: "center",
  },
  subtitleText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "500",
    textAlign: "center",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    overflow: "hidden",
    maxWidth: "90%",
  },
});

export default MinimalASSSubtitleOverlay;
