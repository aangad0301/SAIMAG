import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { RootNavigator } from './src/navigation/RootNavigator';
import { useUserStore } from './src/store/userStore';
import { theme } from './src/lib/theme';

export default function App() {
  const restore = useUserStore((s) => s.restoreSession);
  useEffect(() => { restore(); }, [restore]);

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={theme.navigation}>
        <StatusBar style="light" />
        <RootNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
