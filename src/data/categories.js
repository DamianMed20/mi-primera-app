export const CATEGORIES = [
  { id: 'top', label: 'Parte Superior', icon: '👕' },
  { id: 'bottom', label: 'Parte Inferior', icon: '👖' },
  { id: 'shoes', label: 'Zapatos', icon: '👟' },
  { id: 'accessory', label: 'Accesorios', icon: '🧣' },
  { id: 'outerwear', label: 'Chaquetas', icon: '🧥' },
  { id: 'dress', label: 'Vestidos', icon: '👗' },
];

export const getCategoryLabel = (id) => {
  const category = CATEGORIES.find(cat => cat.id === id);
  return category ? category.label : 'Sin categoría';
};

export const getCategoryIcon = (id) => {
  const category = CATEGORIES.find(cat => cat.id === id);
  return category ? category.icon : '👕';
};