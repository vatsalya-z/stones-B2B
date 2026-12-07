import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, RADII, SPACING } from "../../theme/tokens";
import { FONTS } from "../../theme/typography";

/**
 * Payment note. Online payment is not live yet, so buyers and sellers agree
 * payment terms directly. Do not claim escrow or a payment aggregator here
 * until one is actually integrated.
 */
export function PaymentGovernanceBanner({ role }: { role: "buyer" | "seller" }) {
  return (
    <View style={styles.box}>
      <View style={styles.header}>
        <Ionicons name="information-circle-outline" size={16} color={COLORS.primary} />
        <Text style={styles.title}>About payment</Text>
      </View>
      <Text style={styles.body}>
        {role === "buyer"
          ? "Online payment on StonesDekho is not live yet. Agree payment terms directly with the supplier, and pay only to a bank account the supplier has confirmed with you directly."
          : "Online payment on StonesDekho is not live yet. Agree payment terms directly with the buyer."}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: "#EEF6F2",
    borderWidth: 1,
    borderColor: "#AFD4C4",
    borderRadius: RADII.md,
    padding: SPACING.md,
    gap: 6,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  title: {
    fontFamily: FONTS.bodySemiBold,
    fontSize: 13,
    color: COLORS.deepGreen,
  },
  body: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
});
