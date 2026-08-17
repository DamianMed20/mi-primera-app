import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getCategoryLabel, getCategoryIcon } from '../data/categories';
import { getStyleLabel, STYLES } from '../data/styles';
import { loadFavorites, saveFavorites } from '../utils/storage';

const STORAGE_KEY = '@closet_items';

export default function OutfitGeneratorScreen() {
  const [selectedOccasion, setSelectedOccasion] = useState(null);
  const [selectedStyle, setSelectedStyle] = useState(null);
  const [generatedOutfit, setGeneratedOutfit] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [outfitHistory, setOutfitHistory] = useState([]);
  const [availableStyles, setAvailableStyles] = useState([]);

  // 🔥 Cargar datos CADA VEZ que la pantalla recibe foco
  useFocusEffect(
    useCallback(() => {
      loadItems();
      // Limpiar outfit generado al volver a la pantalla
      setGeneratedOutfit([]);
    }, [])
  );

  // 🔥 Cuando cambia el estilo o la ocasión, limpiar el outfit generado
  useEffect(() => {
    setGeneratedOutfit([]);
  }, [selectedStyle, selectedOccasion]);

  const loadItems = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const itemsData = JSON.parse(stored);
        setItems(itemsData);
        // Calcular estilos disponibles
        setAvailableStyles(getAvailableStyles(itemsData));
      } else {
        setItems([]);
        setAvailableStyles([]);
      }
    } catch (error) {
      console.error('Error cargando items:', error);
    }
  };

  const getAvailableStyles = (itemsData) => {
    const stylesSet = new Set();
    itemsData.forEach(item => {
      if (item.tags && item.tags.length > 0) {
        item.tags.forEach(tag => stylesSet.add(tag));
      }
    });
    return STYLES.filter(style => stylesSet.has(style.id));
  };

  const occasions = [
    { id: 'casual', label: 'Casual', icon: 'happy-outline' },
    { id: 'work', label: 'Trabajo', icon: 'briefcase-outline' },
    { id: 'party', label: 'Fiesta', icon: 'beer-outline' },
    { id: 'gym', label: 'Gimnasio', icon: 'barbell-outline' },
  ];

  const getCategoryIdsForOccasion = (occasion) => {
    const occasionMap = {
      casual: ['top', 'bottom', 'shoes'],
      work: ['top', 'bottom', 'shoes'],
      party: ['top', 'bottom', 'shoes', 'accessory'],
      gym: ['top', 'bottom', 'shoes'],
    };
    return occasionMap[occasion] || [];
  };

  const getOccasionLabel = () => {
    const found = occasions.find(o => o.id === selectedOccasion);
    return found ? found.label : '';
  };

  const getSelectedStyleLabel = () => {
    if (!selectedStyle) return 'Cualquier estilo';
    const found = STYLES.find(s => s.id === selectedStyle);
    return found ? found.label : 'Cualquier estilo';
  };

  const generateOutfit = () => {
    if (!selectedOccasion) {
      Alert.alert('Atención', 'Selecciona una ocasión primero');
      return;
    }

    if (items.length === 0) {
      Alert.alert('Armario vacío', 'Añade prendas a tu armario primero');
      return;
    }

    setLoading(true);

    const requiredCategories = getCategoryIdsForOccasion(selectedOccasion);
    
    let filteredItems = items;
    if (selectedStyle) {
      filteredItems = items.filter(item => 
        item.tags && item.tags.includes(selectedStyle)
      );
      
      if (filteredItems.length === 0) {
        Alert.alert(
          'Sin prendas de este estilo',
          `No tienes prendas con estilo "${getSelectedStyleLabel()}". Prueba con otro estilo o añade más prendas.`
        );
        setLoading(false);
        setGeneratedOutfit([]);
        return;
      }
    }

    const usedItemIds = new Set();
    outfitHistory.forEach(outfit => {
      outfit.forEach(item => {
        usedItemIds.add(item.id);
      });
    });

    const outfit = [];
    const selectedItems = new Set();

    requiredCategories.forEach((categoryId) => {
      let availableItems = filteredItems.filter(
        (item) => 
          item.category === categoryId && 
          !selectedItems.has(item.id) &&
          !usedItemIds.has(item.id)
      );
      
      if (availableItems.length === 0) {
        availableItems = filteredItems.filter(
          (item) => 
            item.category === categoryId && 
            !selectedItems.has(item.id)
        );
      }
      
      if (availableItems.length > 0) {
        const randomIndex = Math.floor(Math.random() * availableItems.length);
        const selectedItem = availableItems[randomIndex];
        outfit.push(selectedItem);
        selectedItems.add(selectedItem.id);
      }
    });

    if (outfit.length === 0) {
      Alert.alert(
        'No hay suficientes prendas',
        `Necesitas al menos una prenda de cada categoría para esta ocasión. ¡Añade más ropa a tu armario!`
      );
      setLoading(false);
      setGeneratedOutfit([]);
      return;
    }

    const missingCategories = requiredCategories.filter(
      cat => !outfit.some(item => item.category === cat)
    );

    if (missingCategories.length > 0) {
      Alert.alert(
        'Outfit incompleto',
        `Te faltan prendas para completar el outfit. Estilo: ${getSelectedStyleLabel()}. Te sugerimos añadir: ${missingCategories
          .map(cat => getCategoryLabel(cat))
          .join(', ')}`
      );
    }

    setOutfitHistory(prev => {
      const newHistory = [...prev, outfit];
      if (newHistory.length > 3) {
        newHistory.shift();
      }
      return newHistory;
    });

    setGeneratedOutfit(outfit);
    setLoading(false);
  };

  const handleSaveOutfit = async () => {
    if (generatedOutfit.length === 0) {
      Alert.alert('Atención', 'Genera un outfit primero');
      return;
    }

    try {
      const favorites = await loadFavorites();
      const newFavorite = {
        id: Date.now().toString(),
        name: `Outfit ${favorites.length + 1}`,
        items: generatedOutfit,
        occasion: getOccasionLabel(),
        style: getSelectedStyleLabel(),
        createdAt: new Date().toISOString(),
      };

      await saveFavorites([...favorites, newFavorite]);
      Alert.alert('¡Guardado!', 'Outfit guardado en favoritos');
    } catch (error) {
      console.error('Error guardando favorito:', error);
      Alert.alert('Error', 'No se pudo guardar el outfit');
    }
  };

  const renderOutfitItem = (item) => (
    <View key={item.id} style={styles.outfitItem}>
      {item.imageUri ? (
        <Image source={{ uri: item.imageUri }} style={styles.outfitImage} />
      ) : (
        <View style={styles.outfitPlaceholder}>
          <Ionicons name="shirt-outline" size={40} color="#ccc" />
        </View>
      )}
      <Text style={styles.outfitItemName} numberOfLines={1}>
        {item.name}
      </Text>
      <View style={styles.outfitCategoryBadge}>
        <Text style={styles.outfitCategoryIcon}>
          {getCategoryIcon(item.category)}
        </Text>
        <Text style={styles.outfitCategoryText}>
          {getCategoryLabel(item.category)}
        </Text>
      </View>
      {item.tags && item.tags.length > 0 && (
        <View style={styles.outfitTagsContainer}>
          {item.tags.slice(0, 2).map((tagId) => (
            <Text key={tagId} style={styles.outfitTagText}>
              {getStyleLabel(tagId)}
            </Text>
          ))}
          {item.tags.length > 2 && (
            <Text style={styles.outfitTagText}>+{item.tags.length - 2}</Text>
          )}
        </View>
      )}
    </View>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>✨ Generar Outfit</Text>
      <Text style={styles.subtitle}>
        Selecciona la ocasión y el estilo, y te sugeriremos un look basado en tu armario
      </Text>

      <View style={styles.counterContainer}>
        <Ionicons name="shirt-outline" size={20} color="#476d70" />
        <Text style={styles.counterText}>
          {items.length} prendas en tu armario
        </Text>
      </View>

      <Text style={styles.sectionTitle}>1. Elige la ocasión</Text>
      <View style={styles.occasionContainer}>
        {occasions.map((occ) => (
          <TouchableOpacity
            key={occ.id}
            style={[
              styles.optionCard,
              selectedOccasion === occ.id && styles.optionSelected,
            ]}
            onPress={() => {
              setSelectedOccasion(occ.id);
            }}
          >
            <Ionicons
              name={occ.icon}
              size={28}
              color={selectedOccasion === occ.id ? '#476d70' : '#666'}
            />
            <Text
              style={[
                styles.optionLabel,
                selectedOccasion === occ.id && styles.optionLabelSelected,
              ]}
            >
              {occ.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>2. Elige el estilo</Text>
      <View style={styles.styleContainer}>
        <TouchableOpacity
          style={[
            styles.optionCard,
            !selectedStyle && styles.optionSelected,
          ]}
          onPress={() => {
            setSelectedStyle(null);
          }}
        >
          <Ionicons
            name="options-outline"
            size={28}
            color={!selectedStyle ? '#63f2ff' : '#666'}
          />
          <Text
            style={[
              styles.optionLabel,
              !selectedStyle && styles.optionLabelSelected,
            ]}
          >
            Cualquier estilo
          </Text>
        </TouchableOpacity>

        {availableStyles.map((style) => (
          <TouchableOpacity
            key={style.id}
            style={[
              styles.optionCard,
              selectedStyle === style.id && styles.optionSelected,
            ]}
            onPress={() => {
              setSelectedStyle(style.id);
            }}
          >
            <Text style={styles.optionIcon}>{style.icon}</Text>
            <Text
              style={[
                styles.optionLabel,
                selectedStyle === style.id && styles.optionLabelSelected,
              ]}
            >
              {style.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity 
        style={styles.generateButton} 
        onPress={generateOutfit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Ionicons name="sparkles" size={24} color="#476d70" />
        )}
        <Text style={styles.generateButtonText}>
          {loading ? 'Generando...' : 'Generar Outfit'}
        </Text>
      </TouchableOpacity>

      {generatedOutfit.length > 0 && !loading && (
        <View style={styles.outfitContainer}>
          <Text style={styles.outfitTitle}>
            👔 Outfit para {getOccasionLabel()}
            {selectedStyle && ` (${getSelectedStyleLabel()})`}
          </Text>
          
          <View style={styles.outfitGrid}>
            {generatedOutfit.map((item) => renderOutfitItem(item))}
          </View>

          <TouchableOpacity 
            style={styles.saveOutfitButton} 
            onPress={handleSaveOutfit}
          >
            <Ionicons name="bookmark-outline" size={20} color="#fff" />
            <Text style={styles.saveOutfitButtonText}>Guardar Outfit</Text>
          </TouchableOpacity>
        </View>
      )}

      {items.length > 0 && (
        <View style={styles.tipContainer}>
          <Text style={styles.tipText}>
            💡 Consejo: Para mejores combinaciones, añade al menos 3-4 prendas por categoría y estilo.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
    marginBottom: 10,
  },
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(108, 99, 255, 0.08)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginBottom: 16,
  },
  counterText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#476d70',
    fontWeight: '500',
  },
  occasionContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  styleContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  optionCard: {
    width: '31%',
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionSelected: {
    borderColor: '#63f2ff',
    backgroundColor: 'rgba(74, 159, 245, 0.05)',
  },
  optionIcon: {
    fontSize: 24,
  },
  optionLabel: {
    marginTop: 4,
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
    textAlign: 'center',
  },
  optionLabelSelected: {
    color: '#476d70',
    fontWeight: 'bold',
  },
  generateButton: {
    flexDirection: 'row',
    backgroundColor: '#63f2ff',
    paddingVertical: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 20,
    shadowColor: '#63f2ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  generateButtonText: {
    color: '#476d70',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  outfitContainer: {
    marginTop: 10,
    marginBottom: 20,
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  outfitTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  outfitGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  outfitItem: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 4,
  },
  outfitImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  outfitPlaceholder: {
    width: 80,
    height: 80,
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  outfitItemName: {
    fontSize: 12,
    color: '#333',
    marginTop: 5,
    textAlign: 'center',
    fontWeight: '500',
  },
  outfitCategoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    backgroundColor: 'rgba(108, 99, 255, 0.08)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  outfitCategoryIcon: {
    fontSize: 10,
    marginRight: 2,
  },
  outfitCategoryText: {
    fontSize: 9,
    color: '#63f2ff',
  },
  outfitTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 2,
    gap: 2,
  },
  outfitTagText: {
    fontSize: 8,
    color: '#999',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
    marginHorizontal: 1,
  },
  saveOutfitButton: {
    flexDirection: 'row',
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  saveOutfitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tipContainer: {
    marginTop: 10,
    marginBottom: 30,
    padding: 15,
    backgroundColor: 'rgba(108, 99, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(108, 99, 255, 0.1)',
  },
  tipText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});