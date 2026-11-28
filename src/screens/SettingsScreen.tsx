import React, { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppHeader, Button, Card, Chip, SectionTitle } from '../components/ui';
import { AI_MODELS } from '../config';
import {
  AiRequestError,
  diagnoseKey,
  getApiKey,
  getModel,
  saveApiKey,
  saveModel,
  testConnection,
} from '../services/ai';
import { clearAllHistory } from '../services/storage';
import { colors, radius, spacing } from '../theme';

const API_KEY_URL = 'https://aistudio.google.com/app/apikey';

export interface SettingsScreenProps {
  onBack: () => void;
  onSettingsChanged: () => void;
  onHistoryCleared: () => void;
}

export function SettingsScreen({ onBack, onSettingsChanged, onHistoryCleared }: SettingsScreenProps) {
  const [key, setKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [model, setModel] = useState<string>(AI_MODELS[0].id);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [rawError, setRawError] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [storedKey, storedModel] = await Promise.all([getApiKey(), getModel()]);
      if (alive) {
        setKey(storedKey);
        setModel(storedModel);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  async function handleSave() {
    setBusy(true);
    setMessage('');
    setRawError('');
    try {
      await saveApiKey(key);
      setIsError(false);
      setMessage(key.trim() ? '✅ تم حفظ المفتاح على هذا الجهاز.' : 'تم حذف المفتاح.');
      onSettingsChanged();
    } catch {
      setIsError(true);
      setMessage('تعذّر حفظ المفتاح.');
    } finally {
      setBusy(false);
    }
  }

  async function handleModelSelect(id: string) {
    setModel(id);
    try {
      await saveModel(id);
      setMessage(`تم اختيار النموذج: ${id}`);
      setRawError('');
      setIsError(false);
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : 'تعذّر حفظ اختيار النموذج.');
    }
  }

  async function handleTest() {
    if (!key.trim()) {
      setIsError(true);
      setMessage('أدخل المفتاح واحفظه أولًا.');
      return;
    }
    setBusy(true);
    setMessage('');
    setRawError('');
    try {
      await saveApiKey(key);
      const ok = await testConnection();
      setIsError(false);
      setMessage(ok);
      onSettingsChanged();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : 'فشل اختبار الاتصال.');
      if (error instanceof AiRequestError && error.raw) setRawError(error.raw);
    } finally {
      setBusy(false);
    }
  }

  async function handleDiagnose() {
    if (!key.trim()) {
      setIsError(true);
      setRawError('');
      setMessage('أدخل المفتاح واحفظه أولًا.');
      return;
    }
    setBusy(true);
    setMessage('');
    setRawError('');
    try {
      await saveApiKey(key);
      const report = await diagnoseKey();
      setIsError(false);
      setMessage(report);
      onSettingsChanged();
    } catch (error) {
      setIsError(true);
      setMessage(error instanceof Error ? error.message : 'تعذّر تشخيص المفتاح.');
      if (error instanceof AiRequestError && error.raw) setRawError(error.raw);
    } finally {
      setBusy(false);
    }
  }

  function handleClearHistory() {
    Alert.alert('تأكيد', 'سيتم حذف كل التحليلات المحفوظة على هذا الجهاز.', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          await clearAllHistory();
          onHistoryCleared();
          setMessage('تم حذف السجل.');
          setIsError(false);
        },
      },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <AppHeader title="الإعدادات" subtitle="ربط الذكاء الاصطناعي وإدارة البيانات" onBack={onBack} />

      <Card>
        <SectionTitle number="?" title="ما هو مفتاح API؟" subtitle="شرح مبسّط" />
        <Text style={styles.paragraph}>
          المفتاح هو كلمة سر مجانية من Google تُعطي التطبيق إذنًا لإرسال صورة اللوحة إلى ذكاء Gemini ليحلّلها. بدون هذا المفتاح لا يستطيع التطبيق فهم الصورة. لا تشاركه مع أحد، ويمكنك إنشاء مفتاح جديد في أي وقت.
        </Text>
        <Text style={styles.step}>١. افتح رابط Google AI Studio بالضغط على الزر أدناه.</Text>
        <Text style={styles.step}>٢. سجّل الدخول بحساب Google ثم اضغط «Create API key».</Text>
        <Text style={styles.step}>٣. انسخ المفتاح والصقه في الحقل هنا ثم اضغط حفظ.</Text>
        <Button
          label="افتح صفحة إنشاء المفتاح"
          icon="open-outline"
          variant="secondary"
          onPress={() => Linking.openURL(API_KEY_URL).catch(() => {})}
          style={styles.urlButton}
        />
        <Text style={styles.url}>{API_KEY_URL}</Text>
      </Card>

      <Card>
        <SectionTitle number="١" title="مفتاح Google Gemini" />
        <View style={styles.inputWrap}>
          <TextInput
            value={key}
            onChangeText={setKey}
            secureTextEntry={!showKey}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="AIza..."
            placeholderTextColor={colors.faint}
            style={styles.input}
          />
          <Pressable onPress={() => setShowKey((v) => !v)} hitSlop={8} style={styles.eyeButton}>
            <Ionicons name={showKey ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.muted} />
          </Pressable>
        </View>
        <View style={styles.actions}>
          <Button label="حفظ المفتاح" icon="save-outline" onPress={handleSave} loading={busy} style={styles.flex} />
          <Button label="اختبر الاتصال" icon="wifi-outline" variant="secondary" onPress={handleTest} disabled={busy} style={styles.flex} />
        </View>
        <Button
          label="شخّص المفتاح والنموذج"
          icon="help-circle-outline"
          variant="ghost"
          onPress={handleDiagnose}
          disabled={busy}
          style={styles.diagnoseButton}
        />
        {message ? (
          <Text style={[styles.message, isError && styles.messageError]}>{message}</Text>
        ) : null}
        {rawError ? (
          <Text style={styles.rawError} selectable>
            {rawError}
          </Text>
        ) : null}
      </Card>

      <Card>
        <SectionTitle number="٢" title="نموذج الذكاء الاصطناعي" subtitle="الأدق يقرأ النقوش الصغيرة بشكل أفضل" />
        <View style={styles.chipsWrap}>
          {AI_MODELS.map((item) => (
            <Chip key={item.id} label={item.name} active={model === item.id} onPress={() => handleModelSelect(item.id)} />
          ))}
        </View>
        <Text style={styles.modelNote}>
          {AI_MODELS.find((item) => item.id === model)?.note ?? ''}
        </Text>
        <Text style={styles.modelId}>{model}</Text>
      </Card>

      <Card>
        <SectionTitle number="٣" title="الخصوصية والبيانات" />
        <Text style={styles.paragraph}>
          تُرسل الصورة ووصفك إلى Google فقط عند الضغط على زر التحليل، وتُستخدم لإنتاج التشخيص. التحليلات المحفوظة تبقى داخل جهازك ولا تُرسل لأي جهة أخرى. على الهاتف يُحفظ المفتاح في تخزين آمن، وفي نسخة المتصفح أو التطبيق المثبّت يُحفظ داخل هذا المتصفح فقط.
        </Text>
        <Button label="حذف كل السجل" icon="trash-outline" variant="danger" onPress={handleClearHistory} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, paddingBottom: 60 },
  paragraph: { color: colors.muted, fontSize: 13, lineHeight: 22, textAlign: 'right', writingDirection: 'rtl' },
  step: { color: colors.text, fontSize: 12, lineHeight: 21, marginTop: 7, textAlign: 'right', writingDirection: 'rtl' },
  urlButton: { marginTop: spacing.md },
  url: { color: colors.primary, fontSize: 10, marginTop: 8, textAlign: 'right', direction: 'ltr' },
  inputWrap: { position: 'relative' },
  input: {
    backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, color: colors.text, padding: spacing.md, paddingLeft: 50,
    fontSize: 14, direction: 'ltr', textAlign: 'left',
  },
  eyeButton: { position: 'absolute', right: 12, top: 14 },
  actions: { flexDirection: 'row-reverse', gap: spacing.sm, marginTop: spacing.md },
  flex: { flex: 1 },
  diagnoseButton: { marginTop: spacing.sm },
  message: { color: colors.success, fontSize: 12, marginTop: spacing.sm, textAlign: 'right', writingDirection: 'rtl' },
  rawError: {
    color: colors.faint, fontSize: 10, lineHeight: 15, marginTop: 8,
    direction: 'ltr', textAlign: 'left',
  },
  messageError: { color: colors.danger },
  chipsWrap: { flexDirection: 'row-reverse', flexWrap: 'wrap' },
  modelNote: { color: colors.muted, fontSize: 12, lineHeight: 19, marginTop: spacing.md, textAlign: 'right', writingDirection: 'rtl' },
  modelId: { color: colors.primary, fontSize: 11, marginTop: 6, textAlign: 'right', direction: 'ltr' },
});
