import React from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { COLORS, SPACING } from "../src/theme/tokens";
import { ScreenHeader } from "../src/components/ui";
import { HelpCenter } from "../src/components/stone";

/** Help for anyone, signed in or not (linked from the sign-in screen). */
export default function PublicHelpScreen() {
  return (
    <View style={styles.screen}>
      <ScreenHeader title="Help" subtitle="We're here to help" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <HelpCenter role="buyer" />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xxl },
});
