import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';

import { FavoritesScreen } from '@/src/features/favorites/screens/FavoritesScreen';
import { useFavoritesStore } from '@/src/features/favorites/store/useFavoritesStore';
import { ProductsScreen } from '@/src/features/products/screens/ProductsScreen';
import { ProductDetailScreen } from '@/src/features/products/screens/ProductDetailScreen';
import { colors } from '@/src/theme';
import type { HomeTabParams, RootStackParams } from '@/src/navigation/types';

const Stack = createNativeStackNavigator<RootStackParams>();
const Tabs = createBottomTabNavigator<HomeTabParams>();

function HomeTabs() {
  const count = useFavoritesStore((state) => Object.keys(state.favorites).length);
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { borderTopWidth: 0, backgroundColor: colors.surface },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarIcon: ({ color, size }) => (
          <Text
            accessible={false}
            allowFontScaling={false}
            style={{ color, fontSize: size, lineHeight: size + 2 }}
          >
            {route.name === 'Products' ? '⊞' : '♡'}
          </Text>
        ),
      })}
    >
      <Tabs.Screen name="Products" component={ProductsScreen} />
      <Tabs.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          tabBarAccessibilityLabel: count ? `Favorites, ${count} saved` : 'Favorites',
          tabBarBadge: count || undefined,
          tabBarBadgeStyle: { backgroundColor: colors.favorite, color: colors.surface },
        }}
      />
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeTabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="ProductDetail"
          component={ProductDetailScreen}
          options={{
            title: 'Product Detail',
            headerStyle: { backgroundColor: colors.background },
            headerBackButtonDisplayMode: 'minimal',
            headerTintColor: colors.primary,
            headerTitleStyle: { color: colors.text },
            headerShadowVisible: false,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
