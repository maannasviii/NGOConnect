import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext.jsx';
import AppNavigator from './src/navigation/AppNavigator.jsx';

import { LogBox } from 'react-native';

LogBox.ignoreLogs(['expo-notifications: Android Push notifications']);

export default function App() {
  React.useEffect(() => {
    import('./src/services/localPushNotificationService').then(({ requestNotificationPermissions }) => {
      requestNotificationPermissions();
    });
  }, []);

  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <AppNavigator />
    </AuthProvider>
  );
}
