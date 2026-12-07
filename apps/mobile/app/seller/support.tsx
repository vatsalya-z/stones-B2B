import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { COLORS, SPACING } from "../../src/theme/tokens";
import { ScreenHeader } from "../../src/components/ui";
import { HelpCenter, PaymentGovernanceBanner } from "../../src/components/stone";

export default function SellerSupportScreen() {
  return (
    <View style={styles.screen}>
      <ScreenHeader title="Help" subtitle="We're here to help" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <HelpCenter role="seller" />
        <PaymentGovernanceBanner role="seller" />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xxl },
});
