import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CATEGORIES, getCategoryLabel } from '../data/categories';
import CategoryPicker from '../components/CategoryPicker';
import MultiTagPicker from '../components/MultiTagPicker';
import { removeBackground } from '../services/BackgroundRemoval';

const STORAGE_KEY = '@closet_items';

export default function CategoryGridScreen({ navigation }) {
  const [itemsCount, setItemsCount] = useState({});
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [showTagPicker, setShowTagPicker] = useState(false);
  const [pendingImage, setPendingImage] = useState(null);
  const [pendingCategory, setPendingCategory] = useState(null);
  const [processingImage, setProcessingImage] = useState(false); // 🔥 nuevo

  useFocusEffect(
    useCallback(() => {
      loadItemsCount();
    }, [])
  );

  const loadItemsCount = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const allItems = JSON.parse(stored);
        const count = {};
        CATEGORIES.forEach(cat => {
          count[cat.id] = allItems.filter(item => item.category === cat.id).length;
        });
        setItemsCount(count);
      } else {
        const emptyCount = {};
        CATEGORIES.forEach(cat => {
          emptyCount[cat.id] = 0;
        });
        setItemsCount(emptyCount);
      }
    } catch (error) {
      console.error('Error cargando conteo:', error);
    }
  };

  const handleAddItem = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso necesario', 'Necesitamos acceso a tu galería para subir fotos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled) return;

    const originalUri = result.assets[0].uri;

    // 🔥 Quitar el fondo antes de continuar el flujo
    setProcessingImage(true);
    try {
      const processedUri = await removeBackground(originalUri);
      setPendingImage(processedUri);
      setShowCategoryPicker(true);
    } catch (error) {
      console.error('Error quitando fondo:', error);
      Alert.alert(
        'No se pudo quitar el fondo',
        `${error.message}\n\n¿Quieres continuar con la foto original?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Usar foto original',
            onPress: () => {
              setPendingImage(originalUri);
              setShowCategoryPicker(true);
            },
          },
        ]
      );
    } finally {
      setProcessingImage(false);
    }
  };

  const handleCategorySelected = async (categoryId) => {
    setPendingCategory(categoryId);
    setShowCategoryPicker(false);
    setShowTagPicker(true);
  };

  const handleTagsConfirmed = async (selectedTags) => {
    if (!selectedTags || selectedTags.length === 0) {
      Alert.alert('Atención', 'Selecciona al menos un estilo para esta prenda');
      return;
    }

    if (!pendingImage || !pendingCategory) {
      Alert.alert('Error', 'Falta información de la prenda');
      return;
    }

    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      const allItems = stored ? JSON.parse(stored) : [];

      const newItem = {
        id: Date.now().toString(),
        name: `Prenda ${getCategoryLabel(pendingCategory)}`,
        category: pendingCategory,
        tags: selectedTags,
        imageUri: pendingImage,
        createdAt: new Date().toISOString(),
      };

      const updatedItems = [...allItems, newItem];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedItems));

      setPendingImage(null);
      setPendingCategory(null);
      setShowTagPicker(false);

      await loadItemsCount();

      Alert.alert('¡Éxito!', 'Prenda añadida a tu armario');
    } catch (error) {
      console.error('Error guardando:', error);
      Alert.alert('Error', 'No se pudo guardar la prenda');
    }
  };

  const renderCategoryItem = ({ item }) => {
    const count = itemsCount[item.id] || 0;

    return (
      <TouchableOpacity
        style={styles.categoryCard}
        onPress={() =>
          navigation.navigate('CategoryDetail', { categoryId: item.id })
        }
        activeOpacity={0.8}
      >
        <View style={styles.cardIcon}>
          <Text style={styles.categoryIcon}>{item.icon}</Text>
        </View>
        <Text style={styles.categoryLabel}>{item.label}</Text>
        {count > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{count}</Text>
          </View>
        )}
        <View style={styles.cardFooter}>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mi Armario</Text>
        <Text style={styles.headerSubtitle}>
          Selecciona una categoría para ver tu ropa
        </Text>
      </View>

      <FlatList
        data={CATEGORIES}
        renderItem={renderCategoryItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.gridContainer}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity
        style={[styles.fab, processingImage && styles.fabDisabled]}
        onPress={handleAddItem}
        disabled={processingImage}
      >
        <Ionicons name="add" size={30} color="#476d70" />
      </TouchableOpacity>

      {/* 🔥 Overlay de carga mientras se quita el fondo */}
      <Modal visible={processingImage} transparent animationType="fade">
        <View style={styles.processingOverlay}>
          <View style={styles.processingCard}>
            <ActivityIndicator size="large" color="#63f2ff" />
            <Text style={styles.processingText}>Quitando el fondo...</Text>
            <Text style={styles.processingSubtext}>Esto puede tardar unos segundos</Text>
          </View>
        </View>
      </Modal>

      <CategoryPicker
        visible={showCategoryPicker}
        onClose={() => {
          setShowCategoryPicker(false);
          setPendingImage(null);
        }}
        onSelect={handleCategorySelected}
        selectedCategory={null}
      />

      <MultiTagPicker
        visible={showTagPicker}
        onClose={() => {
          setShowTagPicker(false);
          setPendingImage(null);
          setPendingCategory(null);
        }}
        onConfirm={handleTagsConfirmed}
        selectedTags={[]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  gridContainer: {
    padding: 10,
    paddingBottom: 80,
  },
  categoryCard: {
    flex: 1,
    margin: 8,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    minHeight: 130,
    justifyContent: 'center',
    position: 'relative',
  },
  cardIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(108, 99, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryIcon: {
    fontSize: 32,
  },
  categoryLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  countBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#63f2ff',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  countText: {
    fontSize: 11,
    color: '#476d70',
    fontWeight: 'bold',
  },
  cardFooter: {
    position: 'absolute',
    bottom: 8,
    right: 12,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: '#63f2ff',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#63f2ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  fabDisabled: {
    opacity: 0.6,
  },
  processingOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    minWidth: 220,
  },
  processingText: {
    marginTop: 14,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  processingSubtext: {
    marginTop: 4,
    fontSize: 13,
    color: '#999',
  },
});