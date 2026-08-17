import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { loadFavorites, deleteFavorite } from '../utils/storage';
import { getCategoryLabel, getCategoryIcon } from '../data/categories';

export default function FavoritesScreen({ navigation }) {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadFavoritesList();
    }, [])
  );

  const loadFavoritesList = async () => {
    setLoading(true);
    const data = await loadFavorites();
    setFavorites(data);
    setLoading(false);
  };

  const handleDelete = (id, name) => {
    Alert.alert(
      'Eliminar outfit',
      `¿Estás seguro de que quieres eliminar "${name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            await deleteFavorite(id);
            await loadFavoritesList();
          },
        },
      ]
    );
  };

  const renderFavoriteItem = ({ item }) => (
    <TouchableOpacity
      style={styles.favoriteCard}
      onPress={() =>
        navigation.navigate('FavoriteDetail', { outfit: item })
      }
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.favoriteName}>{item.name || 'Outfit sin nombre'}</Text>
        <TouchableOpacity onPress={() => handleDelete(item.id, item.name)}>
          <Ionicons name="trash-outline" size={22} color="#FF6B6B" />
        </TouchableOpacity>
      </View>

      <View style={styles.cardBody}>
        {item.items && item.items.length > 0 ? (
          <View style={styles.previewContainer}>
            {item.items.slice(0, 3).map((clothingItem) => (
              <View key={clothingItem.id} style={styles.previewBadge}>
                <Text style={styles.previewIcon}>
                  {getCategoryIcon(clothingItem.category)}
                </Text>
                <Text style={styles.previewText}>
                  {getCategoryLabel(clothingItem.category)}
                </Text>
              </View>
            ))}
            {item.items.length > 3 && (
              <View style={styles.previewBadge}>
                <Text style={styles.previewText}>+{item.items.length - 3}</Text>
              </View>
            )}
          </View>
        ) : (
          <Text style={styles.emptyText}>Sin prendas</Text>
        )}
      </View>

      <Text style={styles.dateText}>
        Guardado: {new Date(item.createdAt).toLocaleDateString()}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4A9FF5" />
        <Text style={styles.loadingText}>Cargando favoritos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {favorites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="heart-outline" size={80} color="#ccc" />
          <Text style={styles.emptyTitle}>Sin outfits guardados</Text>
          <Text style={styles.emptySubtitle}>
            Genera un outfit y presiona "Guardar Outfit" para guardarlo aquí
          </Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          renderItem={renderFavoriteItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 30,
  },
  favoriteCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  favoriteName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  cardBody: {
    marginBottom: 8,
  },
  previewContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  previewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 159, 245, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  previewIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  previewText: {
    fontSize: 11,
    color: '#4A9FF5',
  },
  dateText: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginTop: 10,
    paddingHorizontal: 30,
  },
  emptyText: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
    padding: 10,
  },
});