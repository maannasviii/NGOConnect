import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';

// ── Auth & Landing ────────────────────────────────────────────────────────────
import LandingScreen from '../screens/LandingScreen';
import LoginScreen   from '../screens/LoginScreen';
import SignupScreen  from '../screens/SignupScreen';
import NGORegistrationScreen from '../screens/NGORegistrationScreen';

// ── Phase 1 User screens ─────────────────────────────────────────────────────
import HomeScreen                     from '../screens/HomeScreen';
import CategoryEventsScreen           from '../screens/CategoryEventsScreen';
import EventDetailsScreen             from '../screens/EventDetailsScreen';
import EventRegistrationScreen        from '../screens/EventRegistrationScreen';
import RegistrationConfirmationScreen from '../screens/RegistrationConfirmationScreen';
import OrgDetailsScreen               from '../screens/OrgDetailsScreen';
import DonationScreen                 from '../screens/DonationScreen';
import ProfileScreen                  from '../screens/ProfileScreen';

// ── Phase 2 User screens ─────────────────────────────────────────────────────
import NotificationsScreen   from '../screens/NotificationsScreen';
import ApplicationsScreen    from '../screens/ApplicationsScreen';
import MessagesScreen        from '../screens/MessagesScreen';
import ChatScreen            from '../screens/ChatScreen';
import LeaderboardScreen     from '../screens/LeaderboardScreen';
import ImpactDashboardScreen from '../screens/ImpactDashboardScreen';
import CommunityScreen       from '../screens/CommunityScreen';

// ── Phase 3 screens ───────────────────────────────────────────────────────────
import NearbyEventsScreen from '../screens/NearbyEventsScreen';
import MyCalendarScreen from '../screens/MyCalendarScreen';

// ── Admin screens ─────────────────────────────────────────────────────────────
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import AdminEventsScreen    from '../screens/AdminEventsScreen';
import AdminOrgsScreen      from '../screens/AdminOrgsScreen';
import AdminUsersScreen     from '../screens/AdminUsersScreen';

// ── NGO screens ───────────────────────────────────────────────────────────────
import NGODashboardScreen from '../screens/NGODashboardScreen';
import NGOEventsScreen    from '../screens/NGOEventsScreen';
import NGOCreateEventScreen from '../screens/NGOCreateEventScreen';
import NGOProfileScreen   from '../screens/NGOProfileScreen';
import NGOEventApplicationsScreen from '../screens/NGOEventApplicationsScreen';

import messageService from '../services/messageService';
import api from '../services/api';

const Stack = createStackNavigator();
const Tab   = createBottomTabNavigator();

const HEADER_OPTS = {
  headerStyle: { backgroundColor: '#FAFAF8', elevation: 0, shadowOpacity: 0 },
  headerTintColor: '#2C3333',
  headerTitleStyle: { fontWeight: '700' },
};

// ── Auth Navigator (Landing → Login → Signup) ─────────────────────────────────
function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Landing" component={LandingScreen} />
      <Stack.Screen name="Login"   component={LoginScreen} />
      <Stack.Screen name="Signup"  component={SignupScreen} />
      <Stack.Screen name="NGORegistration" component={NGORegistrationScreen} />
    </Stack.Navigator>
  );
}

// ── Admin Navigator ───────────────────────────────────────────────────────────
function AdminNavigator() {
  return (
    <Stack.Navigator screenOptions={HEADER_OPTS}>
      <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} options={{ headerShown: false }} />
      <Stack.Screen name="AdminEvents"    component={AdminEventsScreen}    options={{ title: 'All Events' }} />
      <Stack.Screen name="AdminOrgs"      component={AdminOrgsScreen}      options={{ title: 'Organisations' }} />
      <Stack.Screen name="AdminUsers"     component={AdminUsersScreen}     options={{ title: 'Users' }} />
    </Stack.Navigator>
  );
}

// ── NGO Dashboard Stack ─────────────────────────────────────────────────────────
function NGODashboardStack() {
  return (
    <Stack.Navigator screenOptions={HEADER_OPTS}>
      <Stack.Screen name="NGODashboard"         component={NGODashboardScreen} options={{ headerShown: false }} />
      <Stack.Screen name="NGOEvents"            component={NGOEventsScreen} options={{ title: 'My Events' }} />
      <Stack.Screen name="NGOCreateEvent"       component={NGOCreateEventScreen} options={{ title: 'New Event' }} />
      <Stack.Screen name="NGOProfile"           component={NGOProfileScreen} options={{ title: 'Edit Profile' }} />
      <Stack.Screen name="EventDetails"         component={EventDetailsScreen} options={{ title: 'Event Details' }} />
      <Stack.Screen name="NGOEventApplications" component={NGOEventApplicationsScreen} options={({ route }) => ({ title: route.params?.eventTitle || 'Applications' })} />
      <Stack.Screen name="EventRegistration"    component={EventRegistrationScreen} options={{ title: 'Register' }} />
      <Stack.Screen name="RegistrationConfirmation" component={RegistrationConfirmationScreen} options={{ headerShown: false }} />
      <Stack.Screen name="OrgDetails"           component={OrgDetailsScreen} options={{ title: 'Organisation' }} />
      <Stack.Screen name="Chat"                 component={ChatScreen} options={({ route }) => ({ title: route.params?.otherUser?.fullName || 'Chat' })} />
    </Stack.Navigator>
  );
}

// ── NGO Main Navigator (Bottom Tabs) ──────────────────────────────────────────
function NGONavigator() {
  const [msgCount, setMsgCount] = useState(0);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const res = await messageService.getTotalUnreadCount();
        setMsgCount(res.data.count || 0);
      } catch {}
    };
    fetchCounts();
    const interval = setInterval(fetchCounts, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#97B3AE',
        tabBarInactiveTintColor: '#B0BEC5',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E8EDEC',
          height: 62,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            DashboardTab: focused ? 'grid'        : 'grid-outline',
            MessagesTab:  focused ? 'chatbubbles' : 'chatbubbles-outline',
          };
          return (
            <View>
              <Ionicons name={icons[route.name] || 'ellipse'} size={size} color={color} />
              {route.name === 'MessagesTab' && <TabBadge count={msgCount} />}
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="DashboardTab" component={NGODashboardStack} options={{ title: 'Dashboard' }} />
      <Tab.Screen name="MessagesTab"  component={MessagesStack}     options={{ title: 'Messages' }} />
    </Tab.Navigator>
  );
}

// ── Tab badge ─────────────────────────────────────────────────────────────────
function TabBadge({ count }) {
  if (!count) return null;
  return (
    <View style={badge.wrap}>
      <Text style={badge.txt}>{count > 9 ? '9+' : count}</Text>
    </View>
  );
}
const badge = StyleSheet.create({
  wrap: { position: 'absolute', top: -4, right: -8, backgroundColor: '#F48FB1', borderRadius: 8, minWidth: 16, height: 16, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 3 },
  txt:  { fontSize: 9, color: '#FFFFFF', fontWeight: '700' },
});

// ── Home Stack ────────────────────────────────────────────────────────────────
function HomeStack() {
  return (
    <Stack.Navigator screenOptions={HEADER_OPTS}>
      <Stack.Screen name="Home"                     component={HomeScreen}                     options={{ headerShown: false }} />
      <Stack.Screen name="CategoryEvents"           component={CategoryEventsScreen}           options={({ route }) => ({ title: route.params?.category || 'Events' })} />
      <Stack.Screen name="EventDetails"             component={EventDetailsScreen}             options={{ title: 'Event Details' }} />
      <Stack.Screen name="EventRegistration"        component={EventRegistrationScreen}        options={{ title: 'Register' }} />
      <Stack.Screen name="RegistrationConfirmation" component={RegistrationConfirmationScreen} options={{ headerShown: false }} />
      <Stack.Screen name="OrgDetails"               component={OrgDetailsScreen}               options={{ title: 'Organisation' }} />
      <Stack.Screen name="Notifications"            component={NotificationsScreen}            options={{ title: 'Notifications' }} />
      <Stack.Screen name="Leaderboard"              component={LeaderboardScreen}              options={{ title: 'Leaderboard' }} />
      <Stack.Screen name="ImpactDashboard"          component={ImpactDashboardScreen}          options={{ title: 'My Impact' }} />
      <Stack.Screen name="Donate"                   component={DonationScreen}                 options={{ title: 'Donate' }} />
      <Stack.Screen name="Chat"                     component={ChatScreen}                     options={({ route }) => ({ title: route.params?.otherUser?.fullName || 'Chat' })} />
    </Stack.Navigator>
  );
}

// ── Profile Stack ─────────────────────────────────────────────────────────────
function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={HEADER_OPTS}>
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Applications" component={ApplicationsScreen} options={{ title: 'Applied Events' }} />
      <Stack.Screen name="MyCalendar" component={MyCalendarScreen} options={{ headerShown: false }} />
      <Stack.Screen name="EventDetails" component={EventDetailsScreen} options={{ title: 'Event Details' }} />
      <Stack.Screen name="EventRegistration" component={EventRegistrationScreen} options={{ title: 'Register' }} />
      <Stack.Screen name="RegistrationConfirmation" component={RegistrationConfirmationScreen} options={{ headerShown: false }} />
      <Stack.Screen name="OrgDetails" component={OrgDetailsScreen} options={{ title: 'Organisation' }} />
      <Stack.Screen name="Donate" component={DonationScreen} options={{ title: 'Donate' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={({ route }) => ({ title: route.params?.otherUser?.fullName || 'Chat' })} />
    </Stack.Navigator>
  );
}

// ── Map Stack ─────────────────────────────────────────────────────────────────
function MapStack() {
  return (
    <Stack.Navigator screenOptions={HEADER_OPTS}>
      <Stack.Screen name="NearbyEvents" component={NearbyEventsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="EventDetails" component={EventDetailsScreen} options={{ title: 'Event Details' }} />
      <Stack.Screen name="EventRegistration" component={EventRegistrationScreen} options={{ title: 'Register' }} />
      <Stack.Screen name="RegistrationConfirmation" component={RegistrationConfirmationScreen} options={{ headerShown: false }} />
      <Stack.Screen name="OrgDetails" component={OrgDetailsScreen} options={{ title: 'Organisation' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={({ route }) => ({ title: route.params?.otherUser?.fullName || 'Chat' })} />
    </Stack.Navigator>
  );
}

// ── Community Stack ────────────────────────────────────────────────────────
function CommunityStack() {
  return (
    <Stack.Navigator screenOptions={HEADER_OPTS}>
      <Stack.Screen name="Community" component={CommunityScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={({ route }) => ({ title: route.params?.otherUser?.fullName || 'Chat' })} />
      <Stack.Screen name="OrgDetails" component={OrgDetailsScreen} options={{ title: 'Organisation' }} />
      <Stack.Screen name="EventDetails" component={EventDetailsScreen} options={{ title: 'Event Details' }} />
    </Stack.Navigator>
  );
}

// ── Applications Stack ────────────────────────────────────────────────────────
function ApplicationsStack() {
  return (
    <Stack.Navigator screenOptions={HEADER_OPTS}>
      <Stack.Screen name="Applications" component={ApplicationsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="EventDetails" component={EventDetailsScreen} options={{ title: 'Event Details' }} />
      <Stack.Screen name="EventRegistration" component={EventRegistrationScreen} options={{ title: 'Register' }} />
      <Stack.Screen name="RegistrationConfirmation" component={RegistrationConfirmationScreen} options={{ headerShown: false }} />
      <Stack.Screen name="OrgDetails" component={OrgDetailsScreen} options={{ title: 'Organisation' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={({ route }) => ({ title: route.params?.otherUser?.fullName || 'Chat' })} />
    </Stack.Navigator>
  );
}

// ── Messages Stack ────────────────────────────────────────────────────────────
function MessagesStack() {
  return (
    <Stack.Navigator screenOptions={HEADER_OPTS}>
      <Stack.Screen name="Messages" component={MessagesScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Chat"     component={ChatScreen}     options={({ route }) => ({ title: route.params?.otherUser?.fullName || 'Chat' })} />
    </Stack.Navigator>
  );
}

// ── User Main Navigator (Bottom Tabs) ─────────────────────────────────────────
function UserMainNavigator() {
  const [msgCount, setMsgCount] = useState(0);
  const [reqCount, setReqCount] = useState(0);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const res = await messageService.getTotalUnreadCount();
        setMsgCount(res.data.count || 0);
      } catch {}
      
      try {
        const res2 = await api.get('/community/friends');
        setReqCount(res2.data.pendingReceived?.length || 0);
      } catch {}
    };
    fetchCounts();
    const interval = setInterval(fetchCounts, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#97B3AE',
        tabBarInactiveTintColor: '#B0BEC5',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E8EDEC',
          height: 62,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            HomeTab:         focused ? 'home'        : 'home-outline',
            MapTab:          focused ? 'map'         : 'map-outline',
            CommunityTab:    focused ? 'earth'       : 'earth-outline',
            MessagesTab:     focused ? 'chatbubbles' : 'chatbubbles-outline',
            ProfileTab:      focused ? 'person'      : 'person-outline',
          };
          return (
            <View>
              <Ionicons name={icons[route.name] || 'ellipse'} size={size} color={color} />
              {route.name === 'MessagesTab' && <TabBadge count={msgCount} />}
              {route.name === 'CommunityTab' && <TabBadge count={reqCount} />}
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="HomeTab"         component={HomeStack}         options={{ title: 'Home' }} />
      <Tab.Screen name="MapTab"          component={MapStack}          options={{ title: 'Nearby' }} />
      <Tab.Screen name="CommunityTab"    component={CommunityStack}    options={{ title: 'Community' }} />
      <Tab.Screen name="MessagesTab"     component={MessagesStack}     options={{ title: 'Messages' }} />
      <Tab.Screen name="ProfileTab"      component={ProfileStack}      options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}

// ── Root Navigator ─────────────────────────────────────────────────────────────
export default function AppNavigator() {
  const { isAuthenticated, loading, isAdmin, isNGO } = useAuth();

  if (loading) return null;

  const renderMain = () => {
    if (isAdmin) return <AdminNavigator />;
    if (isNGO)   return <NGONavigator />;
    return <UserMainNavigator />;
  };

  return (
    <NavigationContainer>
      {isAuthenticated ? renderMain() : <AuthNavigator />}
    </NavigationContainer>
  );
}
