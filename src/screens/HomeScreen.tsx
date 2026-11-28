import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DEVICE_TYPES } from '../config';
import { colors, radius, spacing } from '../theme';
import type { PickedImage } from '../types';
import { Button, Card, Chip, SectionTitle } from '../components/ui';

export interface HomeScreenProps {
  device: string;
  onDeviceChange: (value: string) => void;
  description: string;
  onDescriptionChange: (value: string) => void;
  image: PickedImage | null;
  onPickGallery: () => void;
  onTakePhoto: () => void;
  onContinue: () => void;
  needsKey: boolean;
  onOpenSettings: () => void;
}

export function HomeScreen({
  device,
  onDeviceChange,
  description,
  onDescriptionChange,
  image,
  onPickGallery,
  onTakePhoto,
  onContinue,
  needsKey,
  onOpenSettings,
}: HomeScreenProps) {
  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons name="hardware-chip-outline" size={38} color={colors.background} />
        </View>
        <View style={styles.heroText}>
          <Text style={styles.heroTitle}>سِلْك</Text>
          <Text style={styles.heroSubtitle}>مساعد ذكي لصيانة اللوحات الإلكترونية</Text>
        </View>
      </View>

      {needsKey ? (
        <Pressable onPress={onOpenSettings} style={styles.keyBanner}>
          <Ionicons name="key-outline" size={20} color={colors.accent} />
          <View style={styles.keyBannerText}>
            <Text style={styles.keyBannerTitle}>فعّل الذكاء الاصطناعي أولًا</Text>
            <Text style={styles.keyBannerBody}>أدخل مفتاح Gemini من الإعدادات (شرح مبسّط بالداخل).</Text>
          </View>
          <Ionicons name="arrow-back" size={18} color={colors.accent} />
        </Pressable>
      ) : null}

      <Card>
        <SectionTitle number="١" title="عرّف اللوحة" subtitle="كلما زادت التفاصيل، زادت دقة التشخيص" />
        <Text style={styles.label}>نوع الجهاز</Text>
        <View style={styles.chipsWrap}>
          {DEVICE_TYPES.map((item) => (
            <Chip key={item} label={item} active={device === item} onPress={() => onDeviceChange(item)} />
          ))}
        </View>

        <Text style={[styles.label, styles.labelSpaced]}>وصف مختصر للوحة أو للعطل</Text>
        <TextInput
          value={description}
          onChangeText={onDescriptionChange}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          placeholder="مثال: لوحة مزود طاقة تلفاز، لا يوجد خرج 12 فولت، توجد رائحة حرق..."
          placeholderTextColor={colors.faint}
          style={styles.input}
        />
      </Card>

      <Card>
        <SectionTitle number="٢" title="صورة اللوحة" subtitle="استخدم إضاءة جيدة وصورة مباشرة فوق اللوحة" />
        {image ? (
          <View style={styles.previewWrap}>
            <Image source={{ uri: image.uri }} style={styles.preview} resizeMode="cover" />
            <View style={styles.previewBadge}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={styles.previewBadgeText}>الصورة جاهزة</Text>
            </View>
          </View>
        ) : (
          <View style={styles.placeholder}>
            <Ionicons name="camera-outline" size={34} color={colors.muted} />
            <Text style={styles.placeholderText}>لم تختر صورة بعد</Text>
            <Text style={styles.placeholderHint}>صوّر اللوحة كاملة أو القطعة عن قرب</Text>
          </View>
        )}
        <View style={styles.imageButtons}>
          <Button label="التقط صورة" icon="camera" variant="secondary" onPress={onTakePhoto} style={styles.flexButton} />
          <Button label="من المعرض" icon="images" variant="secondary" onPress={onPickGallery} style={styles.flexButton} />
        </View>
      </Card>

      <Card>
        <SectionTitle number="٣" title="ابدأ التشخيص" subtitle="اختر ما تريد تحليله من الصورة" />
        <Button
          label="افتح لوحة الفحص"
          icon="arrow-back"
          onPress={onContinue}
          disabled={!image}
          style={styles.continueButton}
        />
        {!image ? <Text style={styles.helpText}>أضف صورة أولًا لتفعيل الزر.</Text> : null}
      </Card>

      <Text style={styles.footer}>
        تنبيه: النتائج إرشادية وتحتاج مراجعة المواصفات قبل الاستبدال، خاصة في دوائر الجهد العالي.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: 60 },
  hero: { flexDirection: 'row-reverse', alignItems: 'center', gap: spacing.md, marginBottom: spacing.lg },
  heroIcon: {
    width: 62, height: 62, borderRadius: 20, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  heroText: { flex: 1 },
  heroTitle: { color: colors.text, fontWeight: '900', fontSize: 30, textAlign: 'right', writingDirection: 'rtl' },
  heroSubtitle: { color: colors.muted, fontSize: 13, textAlign: 'right', writingDirection: 'rtl' },
  keyBanner: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: spacing.sm, padding: spacing.md,
    borderRadius: radius.md, backgroundColor: 'rgba(251,191,36,0.09)',
    borderWidth: 1, borderColor: 'rgba(251,191,36,0.4)', marginBottom: spacing.md,
  },
  keyBannerText: { flex: 1 },
  keyBannerTitle: { color: colors.accent, fontWeight: '800', fontSize: 13, textAlign: 'right', writingDirection: 'rtl' },
  keyBannerBody: { color: colors.muted, fontSize: 11, textAlign: 'right', writingDirection: 'rtl', marginTop: 2 },
  label: { color: colors.muted, fontSize: 12, fontWeight: '700', textAlign: 'right', writingDirection: 'rtl', marginBottom: 6 },
  labelSpaced: { marginTop: spacing.md },
  chipsWrap: { flexDirection: 'row-reverse', flexWrap: 'wrap' },
  input: {
    backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, color: colors.text, padding: spacing.md, fontSize: 14,
    minHeight: 90, textAlign: 'right', writingDirection: 'rtl',
  },
  previewWrap: { position: 'relative', borderRadius: radius.md, overflow: 'hidden', marginBottom: spacing.md },
  preview: { width: '100%', height: 190 },
  previewBadge: {
    position: 'absolute', bottom: 10, left: 10, flexDirection: 'row-reverse', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(8,13,24,0.85)', paddingVertical: 5, paddingHorizontal: 10, borderRadius: radius.pill,
  },
  previewBadgeText: { color: colors.success, fontSize: 11, fontWeight: '700' },
  placeholder: { alignItems: 'center', justifyContent: 'center', paddingVertical: 34, backgroundColor: colors.background, borderRadius: radius.md, borderStyle: 'dashed', borderWidth: 1, borderColor: colors.border },
  placeholderText: { color: colors.text, fontWeight: '700', marginTop: 8 },
  placeholderHint: { color: colors.muted, fontSize: 12, marginTop: 3 },
  imageButtons: { flexDirection: 'row', gap: spacing.sm },
  flexButton: { flex: 1 },
  continueButton: { marginTop: 4 },
  helpText: { color: colors.faint, fontSize: 11, textAlign: 'center', marginTop: 8 },
  footer: { color: colors.faint, fontSize: 11, lineHeight: 18, textAlign: 'center', marginTop: spacing.md },
});
