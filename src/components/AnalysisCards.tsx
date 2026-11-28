import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CATALOG_MAP, CONDITION_LABELS, SEVERITY_LABELS } from '../data/catalog';
import { colors, radius, spacing } from '../theme';
import type { ComponentAnalysis, ComponentCondition, Severity, SuspectArea } from '../types';
import { Badge, BulletList, Card, ConfidenceMeter, Divider } from './ui';

function conditionTone(condition: ComponentCondition) {
  if (condition === 'healthy') return 'success' as const;
  if (condition === 'marking_erased' || condition === 'corroded') return 'warning' as const;
  if (condition === 'unknown') return 'muted' as const;
  return 'danger' as const;
}

function severityTone(severity: Severity) {
  if (severity === 'high') return 'danger' as const;
  if (severity === 'low') return 'success' as const;
  return 'warning' as const;
}

export function SummaryCard({
  boardGuess,
  summary,
  confidence,
  device,
}: {
  boardGuess: string;
  summary: string;
  confidence: number;
  device: string;
}) {
  return (
    <Card style={styles.summaryCard}>
      <View style={styles.rowBetween}>
        <Badge label="نتيجة التحليل" tone="primary" />
        <Text style={styles.deviceText}>{device || 'جهاز غير محدد'}</Text>
      </View>
      <Text style={styles.boardGuess}>{boardGuess}</Text>
      <Text style={styles.summary}>{summary}</Text>
      <ConfidenceMeter value={confidence} />
    </Card>
  );
}

export function SuspectsCard({ suspects }: { suspects: SuspectArea[] }) {
  if (!suspects.length) return null;
  return (
    <Card>
      <Text style={styles.cardTitle}>المناطق المشبوهة في اللوحة</Text>
      {suspects.map((item, index) => (
        <View key={`${item.ref}-${index}`} style={styles.suspectRow}>
          <View style={styles.suspectHead}>
            <Text style={styles.suspectRef}>{item.ref}</Text>
            <Badge label={SEVERITY_LABELS[item.severity] ?? 'متوسطة'} tone={severityTone(item.severity)} />
          </View>
          <Text style={styles.suspectLocation}>📍 {item.location}</Text>
          <Text style={styles.suspectIssue}>{item.issue}</Text>
        </View>
      ))}
    </Card>
  );
}

function DetailBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.detailBlock}>
      <Text style={styles.detailTitle}>{title}</Text>
      {children}
    </View>
  );
}

export function ComponentCard({
  component,
  index,
  onIllustrate,
}: {
  component: ComponentAnalysis;
  index: number;
  onIllustrate: (component: ComponentAnalysis) => void;
}) {
  const [expanded, setExpanded] = useState(index === 0);
  const catalog = CATALOG_MAP[component.type] ?? CATALOG_MAP.other;

  return (
    <Card style={styles.componentCard}>
      <Pressable onPress={() => setExpanded((v) => !v)} style={styles.componentHead}>
        <View style={styles.componentTitleBox}>
          <View style={styles.refBox}>
            <Text style={styles.refText}>{component.ref || '?'}</Text>
          </View>
          <View style={styles.componentText}>
            <Text style={styles.componentName}>{component.name}</Text>
            <Text style={styles.componentValue}>{component.value}</Text>
          </View>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={colors.muted}
        />
      </Pressable>

      <View style={styles.badgeRow}>
        <Badge label={CONDITION_LABELS[component.condition] ?? 'غير محدد'} tone={conditionTone(component.condition)} />
        <Badge label={catalog.name} tone="primary" />
        <Text style={styles.percent}>ثقة {component.confidence}%</Text>
      </View>

      {expanded ? (
        <View style={styles.details}>
          <Divider />
          <DetailBlock title="وظيفتها باختصار">
            <Text style={styles.bodyText}>{component.function}</Text>
          </DetailBlock>

          {component.symptoms.length ? (
            <DetailBlock title="الأعراض التي تظهر عند تلفها">
              <BulletList items={component.symptoms} />
            </DetailBlock>
          ) : null}

          <DetailBlock title="المشكلة التي تواجهها بسببها">
            <Text style={styles.bodyText}>{component.cause}</Text>
          </DetailBlock>

          <View style={styles.alternativeBox}>
            <View style={styles.alternativeHead}>
              <Ionicons name="sparkles" size={18} color={colors.accent} />
              <Text style={styles.alternativeTitle}>أفضل قطعة بديلة</Text>
            </View>
            <Text style={styles.alternativeName}>{component.bestAlternative.name}</Text>
            <Text style={styles.alternativeValue}>المواصفة: {component.bestAlternative.value}</Text>
            <Text style={styles.bodyText}>{component.bestAlternative.reason}</Text>
            {component.bestAlternative.notes ? (
              <Text style={styles.noteText}>⚠ {component.bestAlternative.notes}</Text>
            ) : null}
          </View>

          {component.replacementSteps.length ? (
            <DetailBlock title="خطوات الاستبدال">
              <BulletList items={component.replacementSteps} tone="muted" />
            </DetailBlock>
          ) : null}

          {component.safetyNote ? (
            <View style={styles.safetyBox}>
              <Text style={styles.safetyText}>🛡 {component.safetyNote}</Text>
            </View>
          ) : null}

          <Pressable onPress={() => onIllustrate(component)} style={styles.illustrateButton}>
            <Ionicons name="image-outline" size={18} color={colors.primary} />
            <Text style={styles.illustrateText}>اعرض شكل القطعة ورقمها التوضيحي</Text>
          </Pressable>
        </View>
      ) : null}
    </Card>
  );
}

export function TipsCard({ tips, safetyNote }: { tips: string[]; safetyNote: string }) {
  if (!tips.length && !safetyNote) return null;
  return (
    <Card>
      <Text style={styles.cardTitle}>نصائح قبل أن تبدأ</Text>
      {tips.length ? <BulletList items={tips} /> : null}
      {safetyNote ? (
        <View style={styles.safetyBox}>
          <Text style={styles.safetyText}>🛡 {safetyNote}</Text>
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  summaryCard: { borderColor: colors.primaryDeep },
  rowBetween: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  deviceText: { color: colors.muted, fontSize: 12, maxWidth: '60%', textAlign: 'left' },
  boardGuess: { color: colors.text, fontWeight: '800', fontSize: 19, textAlign: 'right', writingDirection: 'rtl', marginBottom: 6 },
  summary: { color: colors.muted, fontSize: 14, lineHeight: 23, textAlign: 'right', writingDirection: 'rtl' },
  cardTitle: { color: colors.text, fontWeight: '800', fontSize: 16, textAlign: 'right', writingDirection: 'rtl', marginBottom: spacing.md },
  suspectRow: { paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  suspectHead: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  suspectRef: { color: colors.text, fontWeight: '800', fontSize: 15 },
  suspectLocation: { color: colors.primary, fontSize: 12, textAlign: 'right', writingDirection: 'rtl' },
  suspectIssue: { color: colors.muted, fontSize: 13, lineHeight: 20, textAlign: 'right', writingDirection: 'rtl', marginTop: 3 },
  componentCard: { paddingVertical: spacing.md },
  componentHead: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
  componentTitleBox: { flexDirection: 'row-reverse', alignItems: 'center', gap: spacing.sm, flex: 1 },
  refBox: {
    minWidth: 52, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10,
    backgroundColor: colors.primaryDeep, alignItems: 'center', justifyContent: 'center',
  },
  refText: { color: colors.white, fontWeight: '900', fontSize: 14 },
  componentText: { flex: 1 },
  componentName: { color: colors.text, fontWeight: '800', fontSize: 16, textAlign: 'right', writingDirection: 'rtl' },
  componentValue: { color: colors.muted, fontSize: 12, textAlign: 'right', writingDirection: 'rtl', marginTop: 2 },
  badgeRow: { flexDirection: 'row-reverse', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginTop: spacing.sm },
  percent: { color: colors.faint, fontSize: 11 },
  details: { marginTop: spacing.sm },
  detailBlock: { marginTop: spacing.md },
  detailTitle: { color: colors.accent, fontWeight: '800', fontSize: 13, textAlign: 'right', writingDirection: 'rtl', marginBottom: 6 },
  bodyText: { color: colors.text, fontSize: 13, lineHeight: 21, textAlign: 'right', writingDirection: 'rtl' },
  alternativeBox: {
    marginTop: spacing.md, padding: spacing.md, borderRadius: radius.md,
    backgroundColor: 'rgba(251,191,36,0.07)', borderWidth: 1, borderColor: 'rgba(251,191,36,0.35)',
  },
  alternativeHead: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, marginBottom: 5 },
  alternativeTitle: { color: colors.accent, fontWeight: '800', fontSize: 14, textAlign: 'right', writingDirection: 'rtl' },
  alternativeName: { color: colors.text, fontWeight: '800', fontSize: 15, textAlign: 'right', writingDirection: 'rtl' },
  alternativeValue: { color: colors.primary, fontSize: 12, marginBottom: 5, textAlign: 'right', writingDirection: 'rtl' },
  noteText: { color: colors.warning, fontSize: 12, lineHeight: 19, marginTop: 6, textAlign: 'right', writingDirection: 'rtl' },
  safetyBox: { marginTop: spacing.md, padding: spacing.sm, borderRadius: radius.sm, backgroundColor: 'rgba(251,113,133,0.08)' },
  safetyText: { color: colors.danger, fontSize: 12, lineHeight: 19, textAlign: 'right', writingDirection: 'rtl' },
  illustrateButton: {
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 7,
    marginTop: spacing.md, paddingVertical: 11, borderRadius: radius.sm,
    borderWidth: 1, borderColor: colors.primary, backgroundColor: 'rgba(56,189,248,0.07)',
  },
  illustrateText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
});
