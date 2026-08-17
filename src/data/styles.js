export const STYLES = [
  { id: 'casual', label: 'Casual', icon: '👕' },
  { id: 'formal', label: 'Formal', icon: '👔' },
  { id: 'sport', label: 'Deportivo', icon: '🏃' },
  { id: 'elegant', label: 'Elegante', icon: '💃' },
  { id: 'bohemian', label: 'Boho', icon: '🌸' },
];

export const getStyleLabel = (id) => {
  const style = STYLES.find(s => s.id === id);
  return style ? style.label : id;
};

export const getStyleIcon = (id) => {
  const style = STYLES.find(s => s.id === id);
  return style ? style.icon : '🏷️';
};