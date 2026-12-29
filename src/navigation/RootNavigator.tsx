import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, Text, View } from 'react-native';

import { ProductsScreen } from '@/src/features/products/screens/ProductsScreen';
import { ProductDetailScreen } from '@/src/features/products/screens/ProductDetailScreen';
import { colors } from '@/src/theme';
import type { HomeTabParams, RootStackParams } from '@/src/navigation/types';

const Stack = createNativeStackNavigator<RootStackParams>();
const Tabs = createBottomTabNavigator<HomeTabParams>();

function Placeholder({ title }: { title: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text>Implement this screen as part of the assignment.</Text>
    </View>
  );
}

function FavoritesScreen() {
  return <Placeholder title="Favorites" />;
}

function HomeTabs() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarIcon: ({ color, size }) => (
          <Text style={{ color, fontSize: size, lineHeight: size + 2 }}>
            {route.name === 'Products' ? '⊞' : '♡'}
          </Text>
        ),
      })}
    >
      <Tabs.Screen name="Products" component={ProductsScreen} />
      <Tabs.Screen name="Favorites" component={FavoritesScreen} />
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

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, gap: 12 },
  title: { fontSize: 24, fontWeight: 'bold' },
});
