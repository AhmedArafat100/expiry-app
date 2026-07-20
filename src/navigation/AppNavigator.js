import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen         from '../screens/HomeScreen';
import AddProductScreen   from '../screens/AddProductScreen';
import ManageScreen       from '../screens/ManageScreen';
import SettingsScreen     from '../screens/SettingsScreen';
import ScannerScreen      from '../screens/ScannerScreen';
import EditProductScreen  from '../screens/EditProductScreen';
import NotificationsScreen from '../screens/NotificationsScreen';

import { colors } from '../theme';

const Tab   = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// ── Home stack (Home + Notifications) ────────────────────────
function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home"          component={HomeScreen}/>
      <Stack.Screen name="Notifications" component={NotificationsScreen}/>
    </Stack.Navigator>
  );
}

// ── Add stack (Add + Scanner) ─────────────────────────────────
function AddStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AddProduct" component={AddProductScreen}/>
      <Stack.Screen name="Scanner"    component={ScannerScreen}
        options={{ presentation: 'fullScreenModal' }}/>
    </Stack.Navigator>
  );
}

// ── Manage stack (Manage + Edit) ──────────────────────────────
function ManageStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Manage"      component={ManageScreen}/>
      <Stack.Screen name="EditProduct" component={EditProductScreen}/>
    </Stack.Navigator>
  );
}

// ── Root bottom tabs ──────────────────────────────────────────
export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor:   colors.primary,
          tabBarInactiveTintColor: colors.muted,
          tabBarStyle: {
            backgroundColor: '#ffffff',
            borderTopColor:  colors.border,
            borderTopWidth:  1,
            paddingBottom:   6,
            paddingTop:      6,
            height:          62,
          },
          tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        }}
      >
        <Tab.Screen
          name="HomeTab"
          component={HomeStack}
          options={{
            tabBarLabel: 'Home',
            tabBarIcon: ({ focused }) => (
              <Text style={{ fontSize: 20 }}>{focused ? '🏠' : '🏡'}</Text>
            ),
          }}
        />
        <Tab.Screen
          name="AddTab"
          component={AddStack}
          options={{
            tabBarLabel: 'Add',
            tabBarIcon: ({ focused }) => (
              <Text style={{ fontSize: 22 }}>➕</Text>
            ),
          }}
        />
        <Tab.Screen
          name="ManageTab"
          component={ManageStack}
          options={{
            tabBarLabel: 'Products',
            tabBarIcon: ({ focused }) => (
              <Text style={{ fontSize: 20 }}>{focused ? '📋' : '📄'}</Text>
            ),
          }}
        />
        <Tab.Screen
          name="SettingsTab"
          component={SettingsScreen}
          options={{
            tabBarLabel: 'Settings',
            tabBarIcon: ({ focused }) => (
              <Text style={{ fontSize: 20 }}>⚙️</Text>
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
