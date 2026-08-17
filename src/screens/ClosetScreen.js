import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  Alert,
  ActivityIndicator,
  SectionList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CategoryPicker from '../components/CategoryPicker';
import { CATEGORIES, getCategoryLabel, getCategoryIcon } from '../data/categories';
import { getStyleLabel } from '../data/styles';

const STORAGE_KEY = '@closet_items';

export default function ClosetScreen() {
  const [items, setItems] = useState([]);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [pendingImage, setPendingImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedSections, setExpandedSections] = useState({});

  useEffect(() => {
    loadClosetItems();
  }, []);

  const loadClosetItems = async () => {
    setLoading(true);
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error cargando items:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveItems = async (newItems) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newItems));
      setItems(newItems);
    } catch (error) {
      console.error('Error guardando items:', error);
      Alert.alert('Error', 'No se pudo guardar la prenda');
    }
  };

  // Función para añadir prenda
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

    if (!result.canceled) {
      setPendingImage(result.assets[0].uri);
      setShowCategoryPicker(true);
    }
  };

  const handleCategorySelected = async (categoryId, styleId) => {
    if (!pendingImage) return;

    const newItem = {
      id: Date.now().toString(),
      name: `Prenda ${getCategoryLabel(categoryId)}`,
      category: categoryId,
      style: styleId,
      imageUri: pendingImage,
      createdAt: new Date().toISOString(),
    };

    const updatedItems = [...items, newItem];
    await saveItems(updatedItems);
    setPendingImage(null);
    setShowCategoryPicker(false);
    Alert.alert('¡Éxito!', 'Prenda añadida a tu armario');
  };

  const deleteItem = (id) => {
    Alert.alert(
      'Eliminar prenda',
      '¿Estás seguro?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            const filtered = items.filter(item => item.id !== id);
            await saveItems(filtered);
          },
        },
      ]
    );
  };

  // 🔥 NUEVO: Agrupar prendas por categoría
  const getSections = () => {
    // Solo mostrar categorías que tienen prendas
    const sections = CATEGORIES
      .map(category => {
        const categoryItems = items.filter(item => item.category === category.id);
        return {
          ...category,
          data: categoryItems,
          count: categoryItems.length,
        };
      })
      .filter(section => section.count > 0);

    // Si no hay prendas, devolver array vacío
    return sections;
  };

  // Alternar expansión de una sección
  const toggleSection = (categoryId) => {
    setExpandedSections(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  };

  // Renderizar cada prenda dentro de una sección
  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.itemCard}
      onLongPress={() => deleteItem(item.id)}
      activeOpacity={0.7}
    >
      <Image source={{ uri: item.imageUri }} style={styles.itemImage} />
      <View style={styles.itemInfo}>
        <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryIcon}>{getCategoryIcon(item.category)}</Text>
          <Text style={styles.categoryText}>{getCategoryLabel(item.category)}</Text>
        </View>
        {item.style && (
          <Text style={styles.styleText}>
            {getStyleLabel(item.style)}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  // 🔥 NUEVO: Renderizar el encabezado de cada sección
  const renderSectionHeader = ({ section }) => {
    const isExpanded = expandedSections[section.id] !== false; // Por defecto expandido

    return (
      <TouchableOpacity
        style={styles.sectionHeader}
        onPress={() => toggleSection(section.id)}
        activeOpacity={0.7}
      >
        <View style={styles.sectionHeaderLeft}>
          <Text style={styles.sectionIcon}>{section.icon}</Text>
          <Text style={styles.sectionTitle}>{section.label}</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{section.count}</Text>
          </View>
        </View>
        <Ionicons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={24}
          color="#666"
        />
      </TouchableOpacity>
    );
  };

  // Renderizar sección vacía (cuando no hay prendas)
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="shirt-outline" size={80} color="#ccc" />
      <Text style={styles.emptyTitle}>Tu armario está vacío</Text>
      <Text style={styles.emptySubtitle}>
        Presiona el botón "+" para añadir tu primera prenda
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#6C63FF" />
        <Text style={styles.loadingText}>Cargando tu armario...</Text>
      </View>
    );
  }

  const sections = getSections();

  return (
    <View style={styles.container}>
      {items.length === 0 ? (
        renderEmptyState()
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          renderSectionHeader={renderSectionHeader}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          numColumns={2}
          // SectionList necesita que cada sección tenga su propio renderizado
          // Para grid con SectionList, usamos un enfoque diferente
          renderSectionFooter={() => null}
          // Configuración para grid de 2 columnas
          extraData={expandedSections}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={handleAddItem}>
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>

      <CategoryPicker
        visible={showCategoryPicker}
        onClose={() => {
          setShowCategoryPicker(false);
          setPendingImage(null);
        }}
        onSelect={handleCategorySelected}
        selectedCategory={null}
      />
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
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  listContainer: {
    padding: 10,
    paddingBottom: 80,
  },
  // 🔥 Estilos para el encabezado de sección
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  countBadge: {
    backgroundColor: 'rgba(108, 99, 255, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: 10,
  },
  countText: {
    fontSize: 12,
    color: '#6C63FF',
    fontWeight: 'bold',
  },
  // 🔥 Estilos para los items (grid)
  itemCard: {
    flex: 1,
    margin: 6,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    maxWidth: '48%',
  },
  itemImage: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  itemInfo: {
    padding: 8,
  },
  itemName: {
    fontSize: 13,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(108, 99, 255, 0.08)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryIcon: {
    fontSize: 10,
    marginRight: 2,
  },
  categoryText: {
    fontSize: 10,
    color: '#6C63FF',
    fontWeight: '500',
  },
  styleText: {
    fontSize: 9,
    color: '#999',
    marginTop: 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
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
    paddingHorizontal: 40,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    backgroundColor: '#6C63FF',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
});