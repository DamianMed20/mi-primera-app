import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getCategoryLabel, getCategoryIcon } from '../data/categories';

export default function FavoriteDetailScreen({ route, navigation }) {
  const { outfit } = route.params;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={28} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{outfit.name || 'Outfit guardado'}</Text>
      </View>

      <View style={styles.outfitContainer}>
        <Text style={styles.sectionTitle}>Prendas</Text>
        <View style={styles.itemsGrid}>
          {outfit.items && outfit.items.length > 0 ? (
            outfit.items.map((item) => (
              <View key={item.id} style={styles.itemCard}>
                {item.imageUri ? (
                  <Image source={{ uri: item.imageUri }} style={styles.itemImage} />
                ) : (
                  <View style={styles.itemPlaceholder}>
                    <Ionicons name="shirt-outline" size={40} color="#ccc" />
                  </View>
                )}
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.name}
                </Text>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryIcon}>
                    {getCategoryIcon(item.category)}
                  </Text>
                  <Text style={styles.categoryText}>
                    {getCategoryLabel(item.category)}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No hay prendas en este outfit</Text>
          )}
        </View>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>
          Guardado el: {new Date(outfit.createdAt).toLocaleDateString()}
        </Text>
        {outfit.occasion && (
          <Text style={styles.infoText}>Ocasión: {outfit.occasion}</Text>
        )}
        {outfit.style && (
          <Text style={styles.infoText}>Estilo: {outfit.style}</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    padding: 4,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  outfitContainer: {
    margin: 16,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  itemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  itemCard: {
    width: '30%',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  itemImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  itemPlaceholder: {
    width: 70,
    height: 70,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemName: {
    fontSize: 11,
    color: '#333',
    marginTop: 4,
    textAlign: 'center',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  categoryIcon: {
    fontSize: 10,
    marginRight: 2,
  },
  categoryText: {
    fontSize: 9,
    color: '#4A9FF5',
  },
  emptyText: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
    padding: 20,
  },
  infoContainer: {
    marginHorizontal: 16,
    marginBottom: 30,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
});