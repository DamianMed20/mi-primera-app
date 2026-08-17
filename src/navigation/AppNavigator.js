import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import CategoryGridScreen from '../screens/CategoryGridScreen';
import CategoryDetailScreen from '../screens/CategoryDetailScreen';
import OutfitGeneratorScreen from '../screens/OutfitGeneratorScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import FavoriteDetailScreen from '../screens/FavoriteDetailScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function ClosetStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CategoryGrid" component={CategoryGridScreen} />
      <Stack.Screen name="CategoryDetail" component={CategoryDetailScreen} />
    </Stack.Navigator>
  );
}

function FavoritesStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="FavoritesList" component={FavoritesScreen} />
      <Stack.Screen name="FavoriteDetail" component={FavoriteDetailScreen} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, size }) => {
          let iconName;
          if (route.name === 'Mi Armario') {
            iconName = focused ? 'grid' : 'grid-outline';
          } else if (route.name === 'Generar Outfit') {
            iconName = focused ? 'sparkles' : 'sparkles-outline';
          } else if (route.name === 'Favoritos') {
            iconName = focused ? 'heart' : 'heart-outline';
          }
          // ✅ El ícono cambia de color según si está seleccionado o no
          const iconColor = focused ? '#63f2ff' : 'gray';
          return <Ionicons name={iconName} size={size} color={iconColor} />;
        },
        // ✅ El texto SIEMPRE será gris (no cambia)
        tabBarActiveTintColor: 'gray',
        tabBarInactiveTintColor: 'gray',
        headerStyle: {
          backgroundColor: '#63f2ff',
        },
        headerTintColor: '#476d70',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: '#e0e0e0',
        },
      })}
    >
      <Tab.Screen name="Mi Armario" component={ClosetStack} />
      <Tab.Screen name="Generar Outfit" component={OutfitGeneratorScreen} />
      <Tab.Screen name="Favoritos" component={FavoritesStack} />
    </Tab.Navigator>
  );
}