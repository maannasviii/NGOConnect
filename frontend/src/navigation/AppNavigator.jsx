import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, StyleSheet, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext.jsx';
import { COLORS } from '../constants/colors.js';

import AuthNavigator from './AuthNavigator.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

// Screens
import HomeScreen from '../screens/HomeScreen.jsx';
import CategoryEventsScreen from '../screens/CategoryEventsScreen.jsx';
import EventDetailsScreen from '../screens/EventDetailsScreen.jsx';
import EventRegistrationScreen from '../screens/EventRegistrationScreen.jsx';
import RegistrationConfirmationScreen from '../screens/RegistrationConfirmationScreen.jsx';
import OrgDetailsScreen from '../screens/OrgDetailsScreen.jsx';
import DonationScreen from '../screens/DonationScreen.jsx';
import ProfileScreen from '../screens/ProfileScreen.jsx';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const HomeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="HomeMain" component={HomeScreen} />
    <Stack.Screen name="CategoryEvents" component={CategoryEventsScreen} />
    <Stack.Screen name="EventDetails" component={EventDetailsScreen} />
    <Stack.Screen name="EventRegistration" component={EventRegistrationScreen} />
    <Stack.Screen name="RegistrationConfirmation" component={RegistrationConfirmationScreen} />
    <Stack.Screen name="OrgDetails" component={OrgDetailsScreen} />
  </Stack.Navigator>
);

const TabIcon = ({ iconName, label, focused }) => (
  <View style={styles.tabItem}>
    <Ionicons name={iconName} size={22} color={focused ? COLORS.SAGE : COLORS.TEXT_SECONDARY} />
    <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>{label}</Text>
  </View>
);

const MainNavigator = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: styles.tabBar,
      tabBarShowLabel: false,
      tabBarBackground: () => (
        <BlurView tint="light" intensity={80} style={StyleSheet.absoluteFill} />
      ),
    }}
  >
    <Tab.Screen
      name="Home"
      component={HomeStack}
      options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="home" label="Home" focused={focused} /> }}
    />
    <Tab.Screen
      name="Donate"
      component={DonationScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="heart" label="Donate" focused={focused} /> }}
    />
    <Tab.Screen
      name="Profile"
      component={ProfileScreen}
      options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="person" label="Profile" focused={focused} /> }}
    />
  </Tab.Navigator>
);

const AppNavigator = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingSpinner />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          <Stack.Screen name="Main" component={MainNavigator} />
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, backgroundColor: COLORS.PRIMARY_BG },
  tabBar: {
    backgroundColor: Platform.OS === 'ios' ? 'transparent' : COLORS.CARD_BG,
    position: Platform.OS === 'ios' ? 'absolute' : 'relative',
    borderTopWidth: 0,
    elevation: 10,
    shadowColor: 'rgba(0,0,0,0.1)',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    height: 72,
    paddingBottom: 10,
    paddingTop: 8,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  tabItem: { alignItems: 'center', gap: 2 },
  tabLabel: { fontSize: 8, color: COLORS.TEXT_SECONDARY },
  tabLabelFocused: { color: COLORS.SAGE, fontWeight: '700' },
});

export default AppNavigator;
