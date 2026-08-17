import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { STYLES } from '../data/styles';

const MultiTagPicker = ({ visible, onClose, onConfirm, selectedTags = [] }) => {
  const [tempSelected, setTempSelected] = useState(selectedTags);

  const toggleTag = (tagId) => {
    setTempSelected(prev =>
      prev.includes(tagId)
        ? prev.filter(id => id !== tagId)
        : [...prev, tagId]
    );
  };

  const handleConfirm = () => {
    onConfirm(tempSelected);
    onClose();
  };

  const renderTagItem = ({ item }) => {
    const isSelected = tempSelected.includes(item.id);

    return (
      <TouchableOpacity
        style={[styles.tagItem, isSelected && styles.tagItemSelected]}
        onPress={() => toggleTag(item.id)}
        activeOpacity={0.7}
      >
        <Text style={styles.tagIcon}>{item.icon}</Text>
        <Text style={[styles.tagLabel, isSelected && styles.tagLabelSelected]}>
          {item.label}
        </Text>
        {isSelected && (
          <Ionicons name="checkmark-circle" size={20} color="#6C63FF" />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContainer}>
              <View style={styles.header}>
                <Text style={styles.headerTitle}>Estilos de la prenda</Text>
                <TouchableOpacity onPress={onClose}>
                  <Ionicons name="close" size={28} color="#333" />
                </TouchableOpacity>
              </View>

              <Text style={styles.subtitle}>
                Selecciona todos los estilos que apliquen a esta prenda
              </Text>

              <FlatList
                data={STYLES}
                renderItem={renderTagItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContainer}
                showsVerticalScrollIndicator={false}
              />

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={handleConfirm}
              >
                <Text style={styles.confirmButtonText}>
                  Confirmar ({tempSelected.length} estilos)
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    paddingHorizontal: 20,
    paddingTop: 12,
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  tagItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f5f5f5',
    borderRadius: 8,
    marginVertical: 2,
  },
  tagItemSelected: {
    backgroundColor: 'rgba(108, 99, 255, 0.08)',
    borderColor: '#6C63FF',
    borderWidth: 1,
  },
  tagIcon: {
    fontSize: 22,
    marginRight: 12,
  },
  tagLabel: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  tagLabelSelected: {
    color: '#6C63FF',
    fontWeight: 'bold',
  },
  confirmButton: {
    backgroundColor: '#6C63FF',
    marginHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default MultiTagPicker;