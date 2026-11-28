import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { analyzeImage, AiRequestError, MissingApiKeyError } from '../services/ai';
import { colors, radius, spacing } from '../theme';
import type { AnalysisResult, AnalysisSession, TapPoint } from '../types';
import { AppHeader, Button, Card, SectionTitle } from '../components/ui';

const BOX_HEIGHT = 320;

export interface WorkspaceScreenProps {
  session: AnalysisSession;
  onBack: () => void;
  onResult: (result: AnalysisResult, point?: TapPoint) => void;
  onOpenSettings: () => void;
}

export function WorkspaceScreen({ session, onBack, onResult, onOpenSettings }: WorkspaceScreenProps) {
  const [point, setPoint] = useState<TapPoint | undefined>(session.point);
  const [boxWidth, setBoxWidth] = useState(0);
  const [busy, setBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState('جارٍ تحليل الصورة...');
  const [error, setError] = useState('');

  const fit = useMemo(() => {
    const image = session.image;
    if (!boxWidth || !image?.width || !image?.height) {
      return { width: 0, height: 0, offsetX: 0, offsetY: 0 };
    }
    const ratio = Math.min(boxWidth / image.width, BOX_HEIGHT / image.height);
    const width = image.width * ratio;
    const height = image.height * ratio;
    return {
      width,
      height,
      offsetX: (boxWidth - width) / 2,
      offsetY: (BOX_HEIGHT - height) / 2,
    };
  }, [boxWidth, session.image]);

  function handlePress(x: number, y: number) {
    // بعض المتصفحات أو النقرات البرمجية قد لا ترسل إحداثيات صالحة؛ نتجاهلها بدل عرض NaN.
    if (!fit.width || !fit.height || !Number.isFinite(x) || !Number.isFinite(y)) return;
    const px = (x - fit.offsetX) / fit.width;
    const py = (y - fit.offsetY) / fit.height;
    if (px < 0 || px > 1 || py < 0 || py > 1) return;
    setPoint({ x: px, y: py });
    setError('');
  }

  async function run(mode: 'board' | 'component') {
    if (mode === 'component' && !point) {
      setError('اضغط أولًا على القطعة التي تريد تحليلها داخل الصورة.');
      return;
    }
    setBusy(true);
    setBusyLabel(mode === 'board' ? 'جارٍ فحص اللوحة بالكامل...' : 'جارٍ تحليل القطعة المختارة...');
    setError('');
    try {
      const result = await analyzeImage({
        base64: session.image.base64,
        mode,
        device: session.device,
        boardDescription: session.boardDescription,
        point,
      });
      onResult(result, point);
    } catch (err) {
      if (err instanceof MissingApiKeyError) {
        setError(err.message);
      } else if (err instanceof AiRequestError) {
        setError(err.message);
      } else {
        setError('حدث خطأ غير متوقع. حاول مرة أخرى.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppHeader
          title="لوحة الفحص"
          subtitle="اضغط على أي قطعة لتحليلها، أو حلّل اللوحة كاملة"
          onBack={onBack}
        />

        <Card>
          <SectionTitle number="١" title="حدّد موضع القطعة" subtitle="اضغط مباشرة فوق القطعة في الصورة" />
          <View
            style={styles.imageBox}
            onLayout={(event) => setBoxWidth(event.nativeEvent.layout.width)}>
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={(event) =>
                handlePress(event.nativeEvent.locationX, event.nativeEvent.locationY)
              }>
              <Image
                source={{ uri: session.image.uri }}
                style={[
                  styles.image,
                  {
                    left: fit.offsetX,
                    top: fit.offsetY,
                    width: fit.width,
                    height: fit.height,
                  },
                ]}
                resizeMode="stretch"
              />
              {point && fit.width ? (
                <View
                  pointerEvents="none"
                  style={[
                    styles.marker,
                    {
                      left: fit.offsetX + point.x * fit.width - 17,
                      top: fit.offsetY + point.y * fit.height - 17,
                    },
                  ]}>
                  <View style={styles.markerCore} />
                </View>
              ) : null}
            </Pressable>
            {!point ? (
              <View style={styles.tapHint} pointerEvents="none">
                <Ionicons name="hand-left-outline" size={16} color={colors.white} />
                <Text style={styles.tapHintText}>اضغط على القطعة</Text>
              </View>
            ) : null}
          </View>
          {point ? (
            <Text style={styles.pointInfo}>
              ✅ تم تحديد موقع القطعة عند {Math.round(point.x * 100)}% من العرض و{Math.round(point.y * 100)}% من الارتفاع
            </Text>
          ) : null}
        </Card>

        <Card>
          <SectionTitle number="٢" title="اختر نوع التحليل" />
          <Button
            label="حلّل القطعة المحددة"
            icon="sparkles"
            onPress={() => run('component')}
            disabled={!point}
          />
          <Text style={styles.helpText}>
            سيعطيك: اسم القطعة ورقمها، وظيفتها، سبب العطل، وأفضل بديل، مع صورة توضيحية إن كانت تالفة نهائيًا.
          </Text>
          <View style={styles.orRow}>
            <View style={styles.orLine} />
            <Text style={styles.orText}>أو</Text>
            <View style={styles.orLine} />
          </View>
          <Button
            label="فحص شامل للوحة"
            icon="scan-outline"
            variant="secondary"
            onPress={() => run('board')}
          />
          <Text style={styles.helpText}>
            يبحث عن القطع المفقودة أو المحروقة والمناطق المشبوهة في الصورة.
          </Text>
        </Card>

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle-outline" size={19} color={colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
            {/مفتاح|النموذج|Google/.test(error) ? (
              <Button label="اذهب للإعدادات" variant="ghost" onPress={onOpenSettings} />
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      {busy ? (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingCard}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingTitle}>{busyLabel}</Text>
            <Text style={styles.loadingHint}>قد يستغرق الأمر بضع ثوانٍ حسب وضوح الصورة...</Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 50 },
  imageBox: {
    height: BOX_HEIGHT, backgroundColor: colors.background, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
  },
  image: { position: 'absolute' },
  marker: {
    position: 'absolute', width: 34, height: 34, borderRadius: 17,
    borderWidth: 2, borderColor: colors.accent, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(251,191,36,0.16)',
  },
  markerCore: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  tapHint: {
    position: 'absolute', bottom: 12, left: '50%', transform: [{ translateX: -60 }],
    flexDirection: 'row-reverse', alignItems: 'center', gap: 6, paddingVertical: 7, paddingHorizontal: 12,
    borderRadius: radius.pill, backgroundColor: 'rgba(8,13,24,0.82)',
  },
  tapHintText: { color: colors.white, fontSize: 12 },
  pointInfo: { color: colors.success, fontSize: 12, textAlign: 'right', writingDirection: 'rtl', marginTop: 9 },
  helpText: { color: colors.muted, fontSize: 12, lineHeight: 19, textAlign: 'right', writingDirection: 'rtl', marginTop: 9 },
  orRow: { flexDirection: 'row', alignItems: 'center', marginVertical: spacing.md },
  orLine: { flex: 1, height: 1, backgroundColor: colors.border },
  orText: { color: colors.faint, marginHorizontal: spacing.sm },
  errorBox: {
    flexDirection: 'row-reverse', alignItems: 'flex-start', gap: 8, padding: spacing.md,
    borderRadius: radius.md, backgroundColor: 'rgba(251,113,133,0.1)', borderWidth: 1, borderColor: colors.danger,
  },
  errorText: { flex: 1, color: colors.danger, fontSize: 13, lineHeight: 20, textAlign: 'right', writingDirection: 'rtl' },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(8,13,24,0.88)',
    alignItems: 'center', justifyContent: 'center', padding: spacing.lg,
  },
  loadingCard: {
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.lg, padding: spacing.xl, alignItems: 'center', width: '100%',
  },
  loadingTitle: { color: colors.text, fontWeight: '800', fontSize: 17, marginTop: spacing.md, textAlign: 'center' },
  loadingHint: { color: colors.muted, fontSize: 12, marginTop: 6, textAlign: 'center' },
});
