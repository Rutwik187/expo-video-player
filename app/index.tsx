import React from "react";
import { Alert, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import NativeVideoPlayerWithASS from "@/components/NativeVideoPlayerWithASS";

export default function App() {
  const handleVideoError = (error: string) => {
    console.error("Video player error:", error);
    Alert.alert("Video Error", error);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <NativeVideoPlayerWithASS
          videoSource={require("@/assets/video.mp4")}
          subtitleSource={require("@/assets/subtitles.ass")}
          autoPlay={false}
          showControlsProp={true}
          onError={handleVideoError}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
