import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { COLORS, SPACING } from "../../src/theme/tokens";
import { ScreenHeader } from "../../src/components/ui";
import { HelpCenter, PaymentGovernanceBanner } from "../../src/components/stone";

export default function BuyerSupportScreen() {
  return (
    <View style={styles.screen}>
      <ScreenHeader title="Help" subtitle="We're here to help" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <HelpCenter role="buyer" />
        <PaymentGovernanceBanner role="buyer" />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xxl },
});
