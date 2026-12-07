import React from "react";
import { Image, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { COLORS } from "../../theme/tokens";
import { FONTS } from "../../theme/typography";
import { BRAND_MARK } from "../../theme/assets";

/**
 * StonesDekho logo: Facet mark + wordmark, same as the website (packages/ui/src/brand.tsx).
 * `inverted` is for dark green backgrounds.
 */
export function BrandLogo({
  size = 32,
  inverted = false,
  style,
}: {
  size?: number;
  inverted?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const fontSize = Math.round(size * 0.62);
  return (
    <View style={[styles.row, style]} accessibilityRole="header" accessibilityLabel="StonesDekho">
      <Image source={inverted ? BRAND_MARK.onDark : BRAND_MARK.onLight} style={{ width: size, height: size }} />
      <Text style={[styles.word, { fontSize, color: inverted ? COLORS.white : COLORS.textPrimary }]}>
        Stones
        <Text style={{ color: inverted ? "#DDBD8E" : COLORS.primary }}>Dekho</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  word: { fontFamily: FONTS.displayBold, letterSpacing: -0.2 },
});
