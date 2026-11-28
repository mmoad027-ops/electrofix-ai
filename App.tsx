import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from './src/theme';
import { getApiKey } from './src/services/ai';
import { pickFromGallery, takePhoto } from './src/services/image';
import { addHistoryItem, loadHistory, removeHistoryItem } from './src/services/storage';
import type { AnalysisResult, AnalysisSession, HistoryItem, PickedImage, TapPoint } from './src/types';
import { HomeScreen } from './src/screens/HomeScreen';
import { WorkspaceScreen } from './src/screens/WorkspaceScreen';
import { ResultScreen } from './src/screens/ResultScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { CatalogScreen } from './src/screens/CatalogScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

type Route = 'home' | 'workspace' | 'result' | 'history' | 'catalog' | 'settings';

const TABS = [
  { id: 'home' as const, label: 'الرئيسية', icon: 'home-outline' as const },
  { id: 'history' as const, label: 'السجل', icon: 'folder-open-outline' as const },
  { id: 'catalog' as const, label: 'المكتبة', icon: 'library-outline' as const },
  { id: 'settings' as const, label: 'الإعدادات', icon: 'settings-outline' as const },
];

export default function App() {
  const [route, setRoute] = useState<Route>('home');
  const [device, setDevice] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<PickedImage | null>(null);
  const [session, setSession] = useState<AnalysisSession | null>(null);
  const [saved, setSaved] = useState(false);
  const [resultBack, setResultBack] = useState<Route>('workspace');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [hasKey, setHasKey] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [items, key] = await Promise.all([loadHistory(), getApiKey()]);
      if (alive) {
        setHistory(items);
        setHasKey(Boolean(key));
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  async function refreshKey() {
    const key = await getApiKey();
    setHasKey(Boolean(key));
  }

  async function handlePickGallery() {
    const picked = await pickFromGallery();
    if (picked) setImage(picked);
  }

  async function handleTakePhoto() {
    const picked = await takePhoto();
    if (picked) setImage(picked);
  }

  function handleContinue() {
    if (!image) return;
    setSession({ image, device, boardDescription: description });
    setRoute('workspace');
  }

  function handleResult(result: AnalysisResult, point?: TapPoint) {
    if (!session) return;
    const next = { ...session, point, result };
    setSession(next);
    setSaved(false);
    setResultBack('workspace');
    setRoute('result');
  }

  async function handleSave() {
    if (!session?.result) return;
    const item: HistoryItem = {
      id: `${Date.now()}`,
      createdAt: Date.now(),
      device: session.device,
      boardDescription: session.boardDescription,
      mode: session.result.mode,
      thumbnail: session.image.uri,
      result: session.result,
    };
    const next = await addHistoryItem(item);
    setHistory(next);
    setSaved(true);
  }

  function openHistoryItem(item: HistoryItem) {
    setSession({
      image: { uri: item.thumbnail, base64: '', width: 0, height: 0 },
      device: item.device,
      boardDescription: item.boardDescription,
      result: item.result,
    });
    setSaved(true);
    setResultBack('home');
    setRoute('result');
  }

  async function handleDelete(id: string) {
    const next = await removeHistoryItem(id);
    setHistory(next);
  }

  function startNewAnalysis() {
    setImage(null);
    setDescription('');
    setSession(null);
    setSaved(false);
    setRoute('home');
  }

  const showTabs = ['home', 'history', 'catalog', 'settings'].includes(route);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <SafeAreaView style={styles.root}>
        <ScrollView style={styles.scroll} contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
          {route === 'home' ? (
            <HomeScreen
              device={device}
              onDeviceChange={setDevice}
              description={description}
              onDescriptionChange={setDescription}
              image={image}
              onPickGallery={handlePickGallery}
              onTakePhoto={handleTakePhoto}
              onContinue={handleContinue}
              needsKey={!hasKey}
              onOpenSettings={() => setRoute('settings')}
            />
          ) : null}

          {route === 'workspace' && session ? (
            <WorkspaceScreen
              session={session}
              onBack={() => setRoute('home')}
              onResult={handleResult}
              onOpenSettings={() => setRoute('settings')}
            />
          ) : null}

          {route === 'result' && session?.result ? (
            <ResultScreen
              result={session.result}
              imageUri={session.image.uri}
              saved={saved}
              onBack={() => setRoute(resultBack)}
              onSave={handleSave}
              onNewAnalysis={startNewAnalysis}
            />
          ) : null}

          {route === 'history' ? (
            <HistoryScreen
              items={history}
              onOpen={openHistoryItem}
              onDelete={handleDelete}
              onBack={() => setRoute('home')}
            />
          ) : null}

          {route === 'catalog' ? <CatalogScreen onBack={() => setRoute('home')} /> : null}

          {route === 'settings' ? (
            <SettingsScreen
              onBack={() => setRoute('home')}
              onSettingsChanged={refreshKey}
              onHistoryCleared={() => setHistory([])}
            />
          ) : null}
        </ScrollView>

        {showTabs ? (
          <View style={styles.tabBar}>
            {TABS.map((tab) => {
              const active = route === tab.id;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => setRoute(tab.id)}
                  style={[styles.tab, active && styles.tabActive]}>
                  <Ionicons
                    name={active ? tab.icon.replace('-outline', '') as any : tab.icon}
                    size={21}
                    color={active ? colors.background : colors.muted}
                  />
                  <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{tab.label}</Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  tabBar: {
    flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center',
    paddingVertical: spacing.sm, paddingHorizontal: spacing.sm,
    borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 7, borderRadius: 14, gap: 3 },
  tabActive: { backgroundColor: colors.primary },
  tabLabel: { color: colors.muted, fontSize: 10, fontWeight: '700' },
  tabLabelActive: { color: colors.background },
});
