import React from "react";
import { Linking, ScrollView, StyleSheet, Text, View } from "react-native";
import { COLORS, SPACING } from "../../src/theme/tokens";
import { TYPOGRAPHY } from "../../src/theme/typography";
import { Button, Card, ScreenHeader } from "../../src/components/ui";
import { PaymentGovernanceBanner } from "../../src/components/stone";
import { PUBLIC_ENV } from "../../src/lib/env";

export default function BuyerSupportScreen() {
  return (
    <View style={styles.screen}>
      <ScreenHeader title="Help" subtitle="Contact StonesDekho" />
      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <Text style={TYPOGRAPHY.sectionTitle}>Need help?</Text>
          <Text style={[TYPOGRAPHY.body, { marginTop: 6 }]}>
            For help with an enquiry, a quote, an order or your account, contact us on the website.
          </Text>
          <Button
            title="Contact us"
            variant="outline"
            onPress={() => Linking.openURL(`${PUBLIC_ENV.siteUrl}/contact`)}
            style={{ marginTop: SPACING.md }}
          />
        </Card>

        <PaymentGovernanceBanner role="buyer" />

        <Card>
          <Text style={TYPOGRAPHY.cardTitle}>Platform Policies</Text>
          <Button
            title="Terms of Service"
            variant="ghost"
            onPress={() => Linking.openURL(`${PUBLIC_ENV.siteUrl}/terms`)}
          />
          <Button
            title="Privacy Policy"
            variant="ghost"
            onPress={() => Linking.openURL(`${PUBLIC_ENV.siteUrl}/privacy`)}
          />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.md },
});
