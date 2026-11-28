import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme';

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({
  title,
  subtitle,
  number,
}: {
  title: string;
  subtitle?: string;
  number?: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      {number ? (
        <View style={styles.numberBox}>
          <Text style={styles.numberText}>{number}</Text>
        </View>
      ) : null}
      <View style={styles.sectionText}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}>
      <View style={styles.buttonContent}>
        {loading ? (
          <ActivityIndicator color={variant === 'primary' ? colors.background : colors.text} size="small" />
        ) : icon ? (
          <Ionicons
            name={icon}
            size={19}
            color={variant === 'primary' ? colors.background : colors.text}
          />
        ) : null}
        <Text style={[styles.buttonLabel, variant === 'primary' && styles.buttonLabelDark]}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && styles.pressed]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function Badge({
  label,
  tone = 'muted',
}: {
  label: string;
  tone?: 'success' | 'danger' | 'warning' | 'primary' | 'muted';
}) {
  return (
    <View style={[styles.badge, styles[`badge_${tone}`]]}>
      <Text style={[styles.badgeText, styles[`badgeText_${tone}`]]}>{label}</Text>
    </View>
  );
}

export function BulletList({ items, tone = 'text' }: { items: string[]; tone?: 'text' | 'muted' }) {
  return (
    <View style={styles.bulletList}>
      {items.map((item, index) => (
        <View key={`${index}-${item}`} style={styles.bulletRow}>
          <View style={styles.bulletDot} />
          <Text style={[styles.bulletText, tone === 'muted' && styles.mutedText]}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

export function ConfidenceMeter({ value }: { value: number }) {
  const tone = value >= 75 ? colors.success : value >= 45 ? colors.accent : colors.danger;
  return (
    <View style={styles.confidenceWrap}>
      <View style={styles.confidenceHeader}>
        <Text style={styles.mutedText}>درجة الثقة</Text>
        <Text style={[styles.confidenceValue, { color: tone }]}>{value}%</Text>
      </View>
      <View style={styles.meterTrack}>
        <View style={[styles.meterFill, { width: `${value}%`, backgroundColor: tone }]} />
      </View>
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  message,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={34} color={colors.primary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyMessage}>{message}</Text>
    </View>
  );
}

export function AppHeader({
  title,
  subtitle,
  onBack,
  action,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  action?: React.ReactNode;
}) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable onPress={onBack} style={styles.backButton} hitSlop={8}>
          <Ionicons name="arrow-forward" size={22} color={colors.text} />
        </Pressable>
      ) : null}
      <View style={styles.headerText}>
        <Text style={styles.headerTitle}>{title}</Text>
        {subtitle ? <Text style={styles.headerSubtitle}>{subtitle}</Text> : null}
      </View>
      {action}
    </View>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionHeader: { flexDirection: 'row-reverse', alignItems: 'center', marginBottom: spacing.md },
  numberBox: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  numberText: { color: colors.primary, fontWeight: '800', fontSize: 15 },
  sectionText: { flex: 1 },
  sectionTitle: { color: colors.text, fontWeight: '800', fontSize: 17, textAlign: 'right', writingDirection: 'rtl' },
  sectionSubtitle: { color: colors.muted, fontSize: 12, textAlign: 'right', writingDirection: 'rtl', marginTop: 3 },
  button: {
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  buttonContent: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8 },
  buttonLabel: { color: colors.text, fontWeight: '800', fontSize: 15, textAlign: 'center' },
  buttonLabelDark: { color: colors.background },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border },
  ghost: { backgroundColor: 'transparent' },
  danger: { backgroundColor: 'rgba(251,113,133,0.12)', borderWidth: 1, borderColor: colors.danger },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.45 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 13,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    margin: 4,
  },
  chipActive: { backgroundColor: colors.primaryDeep, borderColor: colors.primary },
  chipText: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: colors.white },
  badge: { paddingVertical: 4, paddingHorizontal: 10, borderRadius: radius.pill, borderWidth: 1 },
  badgeText: { fontSize: 11, fontWeight: '800' },
  badge_success: { backgroundColor: 'rgba(52,211,153,0.12)', borderColor: colors.success },
  badgeText_success: { color: colors.success },
  badge_danger: { backgroundColor: 'rgba(251,113,133,0.12)', borderColor: colors.danger },
  badgeText_danger: { color: colors.danger },
  badge_warning: { backgroundColor: 'rgba(251,146,60,0.12)', borderColor: colors.warning },
  badgeText_warning: { color: colors.warning },
  badge_primary: { backgroundColor: 'rgba(56,189,248,0.12)', borderColor: colors.primary },
  badgeText_primary: { color: colors.primary },
  badge_muted: { backgroundColor: 'rgba(148,167,196,0.1)', borderColor: colors.border },
  badgeText_muted: { color: colors.muted },
  bulletList: { gap: 8 },
  bulletRow: { flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 8 },
  bulletDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary, marginTop: 7 },
  bulletText: { flex: 1, color: colors.text, fontSize: 13, lineHeight: 21, textAlign: 'right', writingDirection: 'rtl' },
  mutedText: { color: colors.muted, fontSize: 12, textAlign: 'right', writingDirection: 'rtl' },
  confidenceWrap: { marginTop: spacing.sm },
  confidenceHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  confidenceValue: { fontSize: 13, fontWeight: '800' },
  meterTrack: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceAlt, overflow: 'hidden' },
  meterFill: { height: '100%', borderRadius: 3 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: 50, paddingHorizontal: spacing.lg },
  emptyIcon: {
    width: 70, height: 70, borderRadius: 22, backgroundColor: colors.surfaceAlt,
    alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md,
  },
  emptyTitle: { color: colors.text, fontWeight: '800', fontSize: 17, marginBottom: 6, textAlign: 'center' },
  emptyMessage: { color: colors.muted, fontSize: 13, textAlign: 'center', lineHeight: 20 },
  header: { flexDirection: 'row-reverse', alignItems: 'center', marginBottom: spacing.lg, gap: spacing.sm },
  backButton: {
    width: 38, height: 38, borderRadius: 12, backgroundColor: colors.surfaceAlt,
    borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center',
  },
  headerText: { flex: 1 },
  headerTitle: { color: colors.text, fontWeight: '800', fontSize: 21, textAlign: 'right', writingDirection: 'rtl' },
  headerSubtitle: { color: colors.muted, fontSize: 12, textAlign: 'right', writingDirection: 'rtl', marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
});
