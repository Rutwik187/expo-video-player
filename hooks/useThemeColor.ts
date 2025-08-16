/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

// Simplified hook for compatibility

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName?: string
) {
  // Simplified implementation - always return light color or fallback
  return props.light || "#000";
}
