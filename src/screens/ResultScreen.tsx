import React, { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ComponentIllustration } from '../components/Illustration';
import { ComponentCard, SummaryCard, SuspectsCard, TipsCard } from '../components/AnalysisCards';
import { AppHeader, Button, Card } from '../components/ui';
import { CATALOG_MAP } from '../data/catalog';
import { colors, radius, spacing } from '../theme';
import type { AnalysisResult, ComponentAnalysis } from '../types';

export interface ResultScreenProps {
  result: AnalysisResult;
  imageUri: string;
  saved: boolean;
  onBack: () => void;
  onSave: () => void;
  onNewAnalysis: () => void;
}

export function ResultScreen({
  result,
  imageUri,
  saved,
  onBack,
  onSave,
  onNewAnalysis,
}: ResultScreenProps) {
  const [illustrated, setIllustrated] = useState<ComponentAnalysis | null>(null);

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppHeader
          title="نتيجة التشخيص"
          subtitle={result.mode === 'component' ? 'تحليل قطعة محددة' : 'فحص شامل للوحة'}
          onBack={onBack}
        />

        <Image source={{ uri: imageUri }} style={styles.thumbnail} resizeMode="cover" />

        <SummaryCard
          boardGuess={result.boardGuess}
          summary={result.summary}
          confidence={result.confidence}
          device={result.device}
        />

        <SuspectsCard suspects={result.suspects} />

        {result.components.length ? (
          <View>
            <Text style={styles.sectionLabel}>القطع المحددة ({result.components.length})</Text>
            {result.components.map((component, index) => (
              <ComponentCard
                key={`${component.ref}-${index}`}
                component={component}
                index={index}
                onIllustrate={setIllustrated}
              />
            ))}
          </View>
        ) : (
          <Card>
            <Text style={styles.noComponents}>
              لم يتم تحديد قطعة بعينها من الصورة. جرّب التقاط صورة أقرب أو اضغط على القطعة مباشرة من لوحة الفحص.
            </Text>
          </Card>
        )}

        <TipsCard tips={result.tips} safetyNote={result.safetyNote} />

        <View style={styles.actions}>
          <Button
            label={saved ? 'تم الحفظ في السجل ✅' : 'احفظ النتيجة'}
            icon={saved ? 'checkmark-done-outline' : 'save-outline'}
            variant={saved ? 'secondary' : 'primary'}
            onPress={onSave}
            disabled={saved}
            style={styles.flexButton}
          />
          <Button label="تحليل جديد" icon="add-outline" variant="secondary" onPress={onNewAnalysis} style={styles.flexButton} />
        </View>
      </ScrollView>

      <Modal visible={!!illustrated} transparent animationType="fade" onRequestClose={() => setIllustrated(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setIllustrated(null)}>
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                شكل القطعة: {illustrated ? (CATALOG_MAP[illustrated.type]?.name ?? illustrated.name) : ''}
              </Text>
              <Pressable onPress={() => setIllustrated(null)} hitSlop={8}>
                <Ionicons name="close" size={24} color={colors.muted} />
              </Pressable>
            </View>
            {illustrated ? (
              <ScrollView showsVerticalScrollIndicator={false}>
                <ComponentIllustration type={illustrated.type} />
                <Text style={styles.modalNote}>
                  الرقم المرجعي على اللوحة: {illustrated.ref || 'غير ظاهر'} — القيمة المقروءة: {illustrated.value}
                </Text>
                <Text style={styles.modalNote}>
                  إن كانت القطعة تالفة نهائيًا، ابحث عن الرقم المكتوب على القطعة السليمة وطابق الشكل وعدد الأرجل قبل الطلب.
                </Text>
              </ScrollView>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 60 },
  thumbnail: { width: '100%', height: 160, borderRadius: radius.lg, marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border },
  sectionLabel: { color: colors.text, fontWeight: '800', fontSize: 17, marginBottom: spacing.sm, textAlign: 'right', writingDirection: 'rtl' },
  noComponents: { color: colors.muted, fontSize: 13, lineHeight: 21, textAlign: 'right', writingDirection: 'rtl' },
  actions: { flexDirection: 'row-reverse', gap: spacing.sm, marginTop: spacing.md },
  flexButton: { flex: 1 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', padding: spacing.lg },
  modalCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg,
    borderWidth: 1, borderColor: colors.border, maxHeight: '85%',
  },
  modalHeader: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  modalTitle: { color: colors.text, fontWeight: '800', fontSize: 17, textAlign: 'right', writingDirection: 'rtl', flex: 1 },
  modalNote: { color: colors.muted, fontSize: 12, lineHeight: 19, marginTop: spacing.md, textAlign: 'right', writingDirection: 'rtl' },
});
