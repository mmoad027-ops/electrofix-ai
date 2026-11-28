import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ComponentIllustration } from '../components/Illustration';
import { AppHeader, Card, EmptyState } from '../components/ui';
import { CATALOG, type CatalogEntry } from '../data/catalog';
import { colors, radius, spacing } from '../theme';

export interface CatalogScreenProps {
  onBack: () => void;
}

export function CatalogScreen({ onBack }: CatalogScreenProps) {
  const [query, setQuery] = useState('');
  const [openType, setOpenType] = useState<string | null>(null);

  const results = CATALOG.filter((entry) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [entry.name, entry.en, entry.marking, entry.shape].some((v) => v.toLowerCase().includes(q));
  });

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <AppHeader title="مكتبة القطع" subtitle="شكل القطعة ورقمها وطريقة فحصها" onBack={onBack} />

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="ابحث عن قطعة، مثال: مكثف،MOSFET،7805..."
        placeholderTextColor={colors.faint}
        style={styles.search}
      />

      {results.length === 0 ? (
        <EmptyState icon="search-outline" title="لا توجد نتيجة" message="جرّب كلمة بحث أخرى أو اسم إنجليزي للقطعة." />
      ) : (
        results.map((entry) => (
          <CatalogRow
            key={entry.type}
            entry={entry}
            expanded={openType === entry.type}
            onToggle={() => setOpenType((current) => (current === entry.type ? null : entry.type))}
          />
        ))
      )}
    </ScrollView>
  );
}

function CatalogRow({
  entry,
  expanded,
  onToggle,
}: {
  entry: CatalogEntry;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <Card style={styles.card}>
      <Pressable onPress={onToggle} style={styles.row}>
        <View style={styles.smallIllustration}>
          <ComponentIllustration type={entry.type} compact />
        </View>
        <View style={styles.rowText}>
          <Text style={styles.name}>{entry.name}</Text>
          <Text style={styles.en}>{entry.en}</Text>
          <Text style={styles.marking} numberOfLines={1}>{entry.marking}</Text>
        </View>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={19} color={colors.muted} />
      </Pressable>

      {expanded ? (
        <View style={styles.details}>
          <Info title="الشكل"> {entry.shape}</Info>
          <Info title="الأرجل والاتجاه">{entry.pinout}</Info>
          <Info title="أعراض التلف">{entry.symptoms}</Info>
          <Info title="طريقة الفحص">{entry.check}</Info>
        </View>
      ) : null}
    </Card>
  );
}

function Info({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.info}>
      <Text style={styles.infoTitle}>{title}</Text>
      <Text style={styles.infoBody}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: 60 },
  search: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, color: colors.text, padding: spacing.md,
    fontSize: 14, textAlign: 'right', writingDirection: 'rtl', marginBottom: spacing.md,
  },
  card: { padding: spacing.md },
  row: { flexDirection: 'row-reverse', alignItems: 'center', gap: spacing.sm },
  smallIllustration: { width: 110 },
  rowText: { flex: 1 },
  name: { color: colors.text, fontWeight: '800', fontSize: 16, textAlign: 'right', writingDirection: 'rtl' },
  en: { color: colors.primary, fontSize: 12, marginTop: 2, textAlign: 'right' },
  marking: { color: colors.muted, fontSize: 11, marginTop: 4, textAlign: 'right', writingDirection: 'rtl' },
  details: { marginTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm },
  info: { marginTop: spacing.sm },
  infoTitle: { color: colors.accent, fontWeight: '800', fontSize: 12, textAlign: 'right', writingDirection: 'rtl', marginBottom: 3 },
  infoBody: { color: colors.muted, fontSize: 12, lineHeight: 19, textAlign: 'right', writingDirection: 'rtl' },
});
