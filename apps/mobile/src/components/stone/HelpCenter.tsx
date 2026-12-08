import React, { useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { COLORS, SPACING } from "../../theme/tokens";
import { TYPOGRAPHY } from "../../theme/typography";
import { Button, Card, Input } from "../ui";
import { PUBLIC_ENV } from "../../lib/env";
import { useAuthStore } from "../../store/auth-store";

/** Digits with country code, e.g. 919876543210. Leave unset to hide the WhatsApp option. */
const WHATSAPP_NUMBER = (process.env.EXPO_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");

const FAQ: Record<"buyer" | "seller", Array<{ q: string; a: string }>> = {
  buyer: [
    {
      q: "How do I get prices?",
      a: "Post a requirement from the Post tab. Suppliers who deal in that stone send you quotes, and you compare them in Quotations.",
    },
    {
      q: "How do I pay?",
      a: "Payment is agreed directly with the supplier. StonesDekho does not collect payment in the app.",
    },
    {
      q: "Can I ask for samples?",
      a: "Yes. Mention samples in your requirement or message the supplier from their quote.",
    },
  ],
  seller: [
    {
      q: "How do I get leads?",
      a: "Complete your profile, get verified and list your stone. Matching buyer requirements appear in Leads.",
    },
    {
      q: "Why is my product not visible?",
      a: "New listings are reviewed by our team before they go live. You'll get a notification once approved.",
    },
    {
      q: "How does verification work?",
      a: "Upload your GST and business documents from Verification. Our team reviews them, usually within a few working days.",
    },
  ],
};

function normalisePhone(v: string) {
  const d = v.replace(/\D/g, "");
  const ten = d.length === 12 && d.startsWith("91") ? d.slice(2) : d.length === 11 && d.startsWith("0") ? d.slice(1) : d;
  return /^[6-9]\d{9}$/.test(ten) ? ten : null;
}

export function HelpCenter({ role }: { role: "buyer" | "seller" }) {
  const profile = useAuthStore((s) => s.profile);
  const [name, setName] = useState(profile?.full_name ?? "");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ name?: string; phone?: string; message?: string; form?: string }>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  async function submit() {
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = "Enter your name";
    if (!normalisePhone(phone)) next.phone = "Enter a 10-digit mobile number";
    if (message.trim().length < 5) next.message = "Tell us briefly what you need";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSending(true);
    try {
      const res = await fetch(`${PUBLIC_ENV.siteUrl}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel: "app",
          intent: "support",
          name: name.trim(),
          phone: normalisePhone(phone),
          message: `[${role} app] ${message.trim()}`,
          pagePath: `/app/${role}/support`,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrors({ form: data.error ?? "Couldn't send your request. Please try again." });
        return;
      }
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSent(true);
    } catch {
      setErrors({ form: "No internet connection. Please try again." });
    } finally {
      setSending(false);
    }
  }

  return (
    <View style={{ gap: SPACING.md }}>
      {WHATSAPP_NUMBER ? (
        <Pressable
          onPress={() =>
            Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi StonesDekho, I need help.")}`)
          }
          style={({ pressed }) => [styles.whatsapp, pressed && { opacity: 0.85 }]}
          accessibilityRole="button"
          accessibilityLabel="Chat with us on WhatsApp"
        >
          <View style={styles.whatsappIcon}>
            <Ionicons name="logo-whatsapp" size={24} color={COLORS.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.whatsappTitle}>Chat on WhatsApp</Text>
            <Text style={styles.whatsappSub}>Talk to our team directly</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
        </Pressable>
      ) : null}

      <Card>
        {sent ? (
          <View style={styles.sent}>
            <Ionicons name="checkmark-circle" size={44} color={COLORS.primary} />
            <Text style={[TYPOGRAPHY.sectionTitle, { textAlign: "center" }]}>Request sent</Text>
            <Text style={[TYPOGRAPHY.body, { textAlign: "center" }]}>Our team will call you soon.</Text>
            <Button
              title="Send another"
              variant="ghost"
              onPress={() => {
                setSent(false);
                setMessage("");
              }}
            />
          </View>
        ) : (
          <View style={{ gap: SPACING.sm }}>
            <Text style={TYPOGRAPHY.sectionTitle}>Request a call back</Text>
            <Text style={TYPOGRAPHY.body}>Tell us what you need and we&apos;ll call you.</Text>
            <Input label="Name" value={name} onChangeText={setName} autoComplete="name" error={errors.name} />
            <Input
              label="Mobile number"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              autoComplete="tel"
              placeholder="98765 43210"
              error={errors.phone}
            />
            <Input
              label="How can we help?"
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={3}
              style={{ minHeight: 84, textAlignVertical: "top" }}
              error={errors.message}
            />
            {errors.form ? <Text style={styles.formError}>{errors.form}</Text> : null}
            <Button title="Request call back" onPress={submit} loading={sending} fullWidth />
          </View>
        )}
      </Card>

      <Card>
        <Text style={[TYPOGRAPHY.sectionTitle, { marginBottom: SPACING.xs }]}>Common questions</Text>
        {FAQ[role].map((item, i) => {
          const open = openFaq === i;
          return (
            <Pressable
              key={item.q}
              onPress={() => setOpenFaq(open ? null : i)}
              style={[styles.faqRow, i > 0 && styles.faqDivider]}
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
            >
              <View style={styles.faqHead}>
                <Text style={[TYPOGRAPHY.cardTitle, { flex: 1 }]}>{item.q}</Text>
                <Ionicons name={open ? "remove" : "add"} size={20} color={COLORS.primary} />
              </View>
              {open ? <Text style={[TYPOGRAPHY.body, { marginTop: 6 }]}>{item.a}</Text> : null}
            </Pressable>
          );
        })}
      </Card>

      <View style={styles.links}>
        {[
          { label: "Terms", path: "/terms" },
          { label: "Privacy", path: "/privacy" },
          { label: "Contact", path: "/contact" },
        ].map((l) => (
          <Pressable key={l.path} onPress={() => Linking.openURL(`${PUBLIC_ENV.siteUrl}${l.path}`)} hitSlop={8}>
            <Text style={styles.link}>{l.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  whatsapp: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  whatsappIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#25D366",
    alignItems: "center",
    justifyContent: "center",
  },
  whatsappTitle: { fontSize: 16, fontWeight: "700", color: COLORS.textPrimary },
  whatsappSub: { fontSize: 14, color: COLORS.textSecondary, marginTop: 2 },
  sent: { alignItems: "center", gap: SPACING.xs, paddingVertical: SPACING.md },
  formError: { color: COLORS.error, fontSize: 14 },
  faqRow: { paddingVertical: SPACING.sm },
  faqDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: COLORS.border },
  faqHead: { flexDirection: "row", alignItems: "center", gap: SPACING.sm },
  links: { flexDirection: "row", justifyContent: "center", gap: SPACING.lg, paddingVertical: SPACING.sm },
  link: { color: COLORS.textSecondary, fontSize: 14, fontWeight: "600" },
});
