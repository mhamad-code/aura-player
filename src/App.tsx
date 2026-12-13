import { useState } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Manrope_300Light, Manrope_500Medium, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { PlayerProvider } from './audio';
import { PlayerScreen } from './PlayerScreen';
import { LibrarySheet } from './LibrarySheet';
import { color } from './theme';

export default function App() {
  const [fonts] = useFonts({ Manrope_300Light, Manrope_500Medium, Manrope_700Bold });
  const [lib, setLib] = useState(false);
  if (!fonts) return <View style={{ flex: 1, backgroundColor: color.mist }} />;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PlayerProvider>
          <StatusBar style="dark" />
          <PlayerScreen onOpenLibrary={() => setLib(true)} />
          <LibrarySheet open={lib} onClose={() => setLib(false)} />
        </PlayerProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
