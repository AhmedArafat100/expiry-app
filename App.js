import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import {
  registerForPushNotifications,
  scheduleDailyCheck,
} from './src/services/notifications';

export default function App() {
  useEffect(() => {
    (async () => {
      const granted = await registerForPushNotifications();
      if (granted) {
        await scheduleDailyCheck();
      }
    })();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor="#c0392b"/>
      <AppNavigator/>
    </SafeAreaProvider>
  );
}
