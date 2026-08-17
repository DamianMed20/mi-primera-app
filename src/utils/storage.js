import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@closet_items';
const FAVORITES_KEY = '@closet_favorites';

// Guardar todas las prendas
export const saveItems = async (items) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch (error) {
    console.error('Error guardando prendas:', error);
    return false;
  }
};

// Cargar todas las prendas
export const loadItems = async () => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error cargando prendas:', error);
    return [];
  }
};

// Guardar outfits favoritos
export const saveFavorites = async (favorites) => {
  try {
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    return true;
  } catch (error) {
    console.error('Error guardando favoritos:', error);
    return false;
  }
};

// Cargar outfits favoritos
export const loadFavorites = async () => {
  try {
    const stored = await AsyncStorage.getItem(FAVORITES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error cargando favoritos:', error);
    return [];
  }
};

// Eliminar una prenda por ID
export const deleteItem = async (id) => {
  try {
    const items = await loadItems();
    const filtered = items.filter(item => item.id !== id);
    await saveItems(filtered);
    return true;
  } catch (error) {
    console.error('Error eliminando prenda:', error);
    return false;
  }
};

// Actualizar una prenda existente
export const updateItem = async (id, updatedData) => {
  try {
    const items = await loadItems();
    const index = items.findIndex(item => item.id === id);
    if (index !== -1) {
      items[index] = { ...items[index], ...updatedData };
      await saveItems(items);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error actualizando prenda:', error);
    return false;
  }
};

// Eliminar un outfit favorito por ID
export const deleteFavorite = async (id) => {
  try {
    const favorites = await loadFavorites();
    const filtered = favorites.filter(fav => fav.id !== id);
    await saveFavorites(filtered);
    return true;
  } catch (error) {
    console.error('Error eliminando favorito:', error);
    return false;
  }
};