import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, Badge, Button, Card, EmptyState } from '../components/ui';
import { colors, radius, spacing } from '../theme';
import type { HistoryItem } from '../types';

export interface HistoryScreenProps {
  items: HistoryItem[];
  onOpen: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
}

export function HistoryScreen({ items, onOpen, onDelete, onBack }: HistoryScreenProps) {
  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <AppHeader title="سجل التحليلات" subtitle={`${items.length} نتيجة محفوظة على جهازك`} onBack={onBack} />

      {items.length === 0 ? (
        <EmptyState
          icon="folder-open-outline"
          title="لا توجد تحليلات محفوظة"
          message="بعد كل فحص اضغط «احفظ النتيجة» لتظهر هنا وترجع إليها وقت الحاجة."
        />
      ) : (
        items.map((item) => (
          <Card key={item.id} style={styles.card}>
            <View style={styles.head}>
              <Image source={{ uri: item.thumbnail }} style={styles.thumb} resizeMode="cover" />
              <View style={styles.headText}>
                <Badge
                  label={item.mode === 'component' ? 'قطعة محددة' : 'فحص شامل'}
                  tone={item.mode === 'component' ? 'primary' : 'muted'}
                />
                <Text style={styles.device} numberOfLines={1}>{item.device || 'جهاز غير محدد'}</Text>
                <Text style={styles.date}>
                  {new Date(item.createdAt).toLocaleDateString('ar', { dateStyle: 'medium' })}
                </Text>
              </View>
            </View>
            <Text style={styles.summary} numberOfLines={2}>{item.result.summary}</Text>
            <View style={styles.actions}>
              <Button label="عرض النتيجة" icon="eye-outline" variant="secondary" onPress={() => onOpen(item)} style={styles.flex} />
              <Button
                label="حذف"
                icon="trash-outline"
                variant="danger"
                onPress={() => onDelete(item.id)}
                style={styles.flex}
              />
            </View>
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: 60 },
  card: { padding: spacing.md },
  head: { flexDirection: 'row-reverse', gap: spacing.sm },
  thumb: { width: 74, height: 74, borderRadius: radius.sm, backgroundColor: colors.background },
  headText: { flex: 1, alignItems: 'flex-start' },
  device: { color: colors.text, fontWeight: '800', fontSize: 15, marginTop: 5, textAlign: 'right', writingDirection: 'rtl', alignSelf: 'flex-end' },
  date: { color: colors.faint, fontSize: 11, marginTop: 3, textAlign: 'right', writingDirection: 'rtl', alignSelf: 'flex-end' },
  summary: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: spacing.sm, textAlign: 'right', writingDirection: 'rtl' },
  actions: { flexDirection: 'row-reverse', gap: spacing.sm, marginTop: spacing.md },
  flex: { flex: 1 },
});
