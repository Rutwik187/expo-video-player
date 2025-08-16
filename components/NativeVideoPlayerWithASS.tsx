/**
 * Native Video Player with Direct ASS Subtitle Support
 * Uses expo-video's built-in subtitle handling without parsing the .ass file
 */

import { Ionicons } from "@expo/vector-icons";
import { useEvent } from "expo";
import { Asset } from "expo-asset";
import { useVideoPlayer, VideoView } from "expo-video";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import * as FileSystem from "expo-file-system";
import MinimalASSSubtitleOverlay from "./MinimalASSSubtitleOverlay";

interface NativeVideoPlayerWithASSProps {
  videoSource: any; // Video source (require() or URI)
  subtitleSource: any; // ASS subtitle source (require() or URI)
  style?: any;
  autoPlay?: boolean;
  showControlsProp?: boolean;
  onError?: (error: string) => void;
}

/**
 * Main video player component using expo-video's native subtitle support
 */
export const NativeVideoPlayerWithASS: React.FC<
  NativeVideoPlayerWithASSProps
> = ({
  videoSource,
  subtitleSource,
  style,
  autoPlay = false,
  showControlsProp = true,
  onError,
}) => {
  // State management
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [videoLayout, setVideoLayout] = useState({ width: 0, height: 0 });
  const [subtitleContent, setSubtitleContent] = useState<string>("");
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);

  // Screen dimensions for responsive design
  const screenDimensions = Dimensions.get("window");
  const [dimensions, setDimensions] = useState(screenDimensions);

  // Animated values for controls
  const controlsOpacity = useSharedValue(1);

  // Video player setup - use video source directly (expo-video will handle subtitle tracks)
  const player = useVideoPlayer(videoSource, (player) => {
    player.loop = false;
    player.muted = false;
    if (autoPlay) {
      player.play();
    }
  });

  // Listen to video events
  const { isPlaying: playerIsPlaying } = useEvent(player, "playingChange", {
    isPlaying: player.playing,
  });

  const { status } = useEvent(player, "statusChange", {
    status: player.status,
  });

  // Listen for subtitle track changes
  // useEvent(player, "subtitleTrackChange", { subtitleTrack: null });

  // Update state from player events
  useEffect(() => {
    setIsPlaying(playerIsPlaying);
  }, [playerIsPlaying]);

  useEffect(() => {
    // Optimized time update with better performance
    const timer = setInterval(() => {
      if (player && isPlaying) {
        setCurrentTime(player.currentTime * 1000); // Convert to milliseconds
        if (player.duration && player.duration > 0) {
          setDuration(player.duration * 1000);
        }
      }
    }, 100); // Update every 100ms for smooth progress

    return () => clearInterval(timer);
  }, [player, isPlaying]);

  useEffect(() => {
    if (status === "error") {
      setError("Video playback error");
      onError?.("Video playback error");
    } else if (status === "readyToPlay") {
      setIsLoading(false);
    }
  }, [status, onError, player]);

  // Load subtitle file content (minimal read without complex parsing)
  useEffect(() => {
    loadSubtitleContent();
  }, [subtitleSource]);

  // Handle dimension changes
  useEffect(() => {
    const subscription = Dimensions.addEventListener("change", ({ window }) => {
      setDimensions(window);
    });

    return () => subscription?.remove();
  }, []);

  // Auto-hide controls
  useEffect(() => {
    if (controlsVisible && isPlaying) {
      const timer = setTimeout(() => {
        controlsOpacity.value = withTiming(0, { duration: 200 });
        setTimeout(() => setControlsVisible(false), 200);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [controlsVisible, isPlaying, controlsOpacity]);

  /**
   * Load subtitle file content for minimal overlay display
   */
  const loadSubtitleContent = async (): Promise<void> => {
    try {
      setIsLoading(true);
      let content: string = "";

      if (typeof subtitleSource === "number") {
        // Local asset - read the content
        const asset = Asset.fromModule(subtitleSource);
        await asset.downloadAsync();

        if (asset.localUri) {
          content = await FileSystem.readAsStringAsync(asset.localUri);
        } else {
          throw new Error("Failed to load subtitle asset");
        }
      } else if (typeof subtitleSource === "string") {
        // Remote URL - fetch the content
        const response = await fetch(subtitleSource);
        if (!response.ok) {
          throw new Error("Failed to fetch subtitle file");
        }
        content = await response.text();
      } else {
        throw new Error("Invalid subtitle source");
      }

      setSubtitleContent(content);
      setError(null);
    } catch (err) {
      const errorMessage = `Failed to load subtitle file: ${
        err instanceof Error ? err.message : "Unknown error"
      }`;
      setError(errorMessage);
      onError?.(errorMessage);
      console.error("Subtitle loading error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Toggle play/pause
   */
  const togglePlayPause = useCallback(() => {
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
    showControls();
  }, [isPlaying, player]);

  /**
   * Toggle subtitle visibility
   */
  const toggleSubtitles = useCallback(() => {
    // Toggle subtitle visibility state
    setSubtitlesEnabled(!subtitlesEnabled);
    showControls();
  }, [subtitlesEnabled]);

  /**
   * Show controls with animation
   */
  const showControls = useCallback(() => {
    setControlsVisible(true);
    controlsOpacity.value = withTiming(1, { duration: 200 });
  }, [controlsOpacity]);

  /**
   * Handle video layout change
   */
  const onVideoLayout = useCallback((event: any) => {
    const { width, height } = event.nativeEvent.layout;
    setVideoLayout({ width, height });
  }, []);

  /**
   * Handle container touch to show/hide controls
   */
  const handleContainerTouch = useCallback(() => {
    if (controlsVisible) {
      controlsOpacity.value = withTiming(0, { duration: 200 });
      setTimeout(() => setControlsVisible(false), 200);
    } else {
      showControls();
    }
  }, [controlsVisible, showControls, controlsOpacity]);

  /**
   * Format time for display
   */
  const formatTime = useCallback((timeMs: number): string => {
    const totalSeconds = Math.floor(timeMs / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  }, []);

  /**
   * Animated style for controls
   */
  const controlsAnimatedStyle = useAnimatedStyle(() => ({
    opacity: controlsOpacity.value,
  }));

  /**
   * Memoized responsive video dimensions
   */
  const videoContainerStyle = useMemo(
    () => ({
      width: dimensions.width,
      height:
        Platform.OS === "web"
          ? Math.min(dimensions.height * 0.8, dimensions.width * 0.5625)
          : dimensions.width * 0.5625,
      backgroundColor: "#000",
    }),
    [dimensions.width, dimensions.height]
  );

  if (error) {
    return (
      <View style={[styles.errorContainer, style]}>
        <Ionicons name="alert-circle" size={48} color="#ff4444" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={loadSubtitleContent}
        >
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity
        style={[styles.videoContainer, videoContainerStyle]}
        activeOpacity={1}
        onPress={handleContainerTouch}
      >
        <VideoView
          style={styles.video}
          player={player}
          allowsFullscreen={true}
          allowsPictureInPicture={Platform.OS !== "web"}
          nativeControls={false}
          onLayout={onVideoLayout}
        />

        {/* Minimal ASS Subtitle Overlay */}
        {subtitleContent && videoLayout.width > 0 && (
          <MinimalASSSubtitleOverlay
            assContent={subtitleContent}
            currentTime={currentTime}
            visible={subtitlesEnabled && !isLoading}
            videoWidth={videoLayout.width}
            videoHeight={videoLayout.height}
          />
        )}

        {/* Loading indicator */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        )}

        {/* Enhanced Custom Controls */}
        {showControlsProp && (
          <Animated.View
            style={[styles.controlsContainer, controlsAnimatedStyle]}
          >
            {/* Main Control Row */}
            <View style={styles.mainControls}>
              {/* Play/Pause Button */}
              <TouchableOpacity
                style={styles.playButton}
                onPress={togglePlayPause}
              >
                <Ionicons
                  name={isPlaying ? "pause" : "play"}
                  size={40}
                  color="#fff"
                />
              </TouchableOpacity>

              {/* Time Display */}
              <View style={styles.timeContainer}>
                <Text style={styles.timeText}>
                  {formatTime(currentTime)} / {formatTime(duration)}
                </Text>
              </View>

              {/* Subtitle Toggle */}
              <TouchableOpacity
                style={styles.subtitleButton}
                onPress={toggleSubtitles}
              >
                <Ionicons
                  name={subtitlesEnabled ? "chatbubble" : "chatbubble-outline"}
                  size={24}
                  color={subtitlesEnabled ? "#4CAF50" : "#fff"}
                />
              </TouchableOpacity>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width:
                        duration > 0
                          ? `${(currentTime / duration) * 100}%`
                          : "0%",
                    },
                  ]}
                />
              </View>
            </View>
          </Animated.View>
        )}
      </TouchableOpacity>

      {/* Subtitle Info */}
      {subtitleContent && (
        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>
            ASS Subtitle File: Loaded • Minimal text overlay (no complex
            parsing)
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#000",
  },
  videoContainer: {
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  video: {
    width: "100%",
    height: "100%",
  },
  loadingContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
  },
  loadingText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "500",
  },
  controlsContainer: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  mainControls: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  playButton: {
    marginRight: 15,
    padding: 5,
  },
  timeContainer: {
    flex: 1,
    alignItems: "center",
  },
  timeText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
  },
  subtitleButton: {
    marginLeft: 15,
    padding: 5,
  },
  progressContainer: {
    width: "100%",
    height: 20,
    justifyContent: "center",
  },
  progressBar: {
    width: "100%",
    height: 4,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    borderRadius: 2,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#4CAF50",
    borderRadius: 2,
  },
  infoContainer: {
    padding: 15,
    backgroundColor: "#f5f5f5",
  },
  infoText: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#000",
  },
  errorText: {
    color: "#ff4444",
    fontSize: 16,
    textAlign: "center",
    marginVertical: 15,
  },
  retryButton: {
    backgroundColor: "#4CAF50",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
  },
  retryText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
});

export default NativeVideoPlayerWithASS;
