import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { useUserStore } from '../store/userStore';
import { LoginScreen } from '../screens/LoginScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { QuestsScreen } from '../screens/QuestsScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { AchievementsScreen } from '../screens/AchievementsScreen';
import { colors } from '../lib/theme';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

const tabIcon = (label: string) => ({ color }: { color: string }) => (
  <Text style={{ color, fontSize: 18 }}>{label}</Text>
);

function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.subtext,
      }}
    >
      <Tabs.Screen name="Home" component={DashboardScreen} options={{ tabBarIcon: tabIcon('◆') }} />
      <Tabs.Screen name="Quests" component={QuestsScreen} options={{ tabBarIcon: tabIcon('▤') }} />
      <Tabs.Screen name="Trophies" component={AchievementsScreen} options={{ tabBarIcon: tabIcon('★') }} />
      <Tabs.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: tabIcon('◉') }} />
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  const token = useUserStore((s) => s.token);
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {token ? (
        <Stack.Screen name="Main" component={MainTabs} />
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}
