import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

interface AddTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (text: string, priority: 'low' | 'medium' | 'high') => void;
  editingTask?: {
    id: string;
    text: string;
    priority?: 'low' | 'medium' | 'high';
  };
  onEdit?: (id: string, text: string, priority: 'low' | 'medium' | 'high') => void;
}

export function AddTaskModal({ visible, onClose, onAdd, editingTask, onEdit }: AddTaskModalProps) {
  const [text, setText] = useState(editingTask?.text || '');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>(editingTask?.priority || 'medium');

  const handleSubmit = () => {
    if (!text.trim()) {
      Alert.alert('Error', 'Por favor ingresa una tarea');
      return;
    }

    if (editingTask && onEdit) {
      onEdit(editingTask.id, text.trim(), priority);
    } else {
      onAdd(text.trim(), priority);
    }

    setText('');
    setPriority('medium');
    onClose();
  };

  const handleClose = () => {
    setText('');
    setPriority('medium');
    onClose();
  };

  if (!visible) return null;

  return (
    <ThemedView style={styles.overlay}>
      <ThemedView style={styles.modal}>
        <ThemedText type="title" style={styles.title}>
          {editingTask ? 'Editar tarea' : 'Nueva tarea'}
        </ThemedText>

        <TextInput
          style={styles.input}
          placeholder="¿Qué necesitas hacer?"
          value={text}
          onChangeText={setText}
          multiline
          autoFocus
        />

        <ThemedText style={styles.priorityLabel}>Prioridad:</ThemedText>
        <ThemedView style={styles.priorityContainer}>
          {(['low', 'medium', 'high'] as const).map((p) => (
            <TouchableOpacity
              key={p}
              style={[
                styles.priorityButton,
                priority === p && styles.priorityButtonSelected,
                { borderColor: p === 'high' ? '#ff4444' : p === 'medium' ? '#ffaa00' : '#44aa44' }
              ]}
              onPress={() => setPriority(p)}
            >
              <ThemedText style={[
                styles.priorityText,
                priority === p && styles.priorityTextSelected
              ]}>
                {p === 'high' ? 'Alta' : p === 'medium' ? 'Media' : 'Baja'}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </ThemedView>

        <ThemedView style={styles.buttonContainer}>
          <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
            <ThemedText style={styles.cancelText}>Cancelar</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.addButton} onPress={handleSubmit}>
            <ThemedText style={styles.addText}>
              {editingTask ? 'Guardar' : 'Agregar'}
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    margin: 20,
    width: '90%',
    maxWidth: 400,
  },
  title: {
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  priorityLabel: {
    marginTop: 16,
    marginBottom: 8,
    fontSize: 16,
  },
  priorityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  priorityButton: {
    flex: 1,
    padding: 10,
    borderWidth: 2,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  priorityButtonSelected: {
    backgroundColor: '#007AFF',
  },
  priorityText: {
    fontSize: 14,
  },
  priorityTextSelected: {
    color: '#fff',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    marginRight: 8,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  cancelText: {
    color: '#666',
  },
  addButton: {
    flex: 1,
    padding: 12,
    marginLeft: 8,
    borderRadius: 8,
    backgroundColor: '#007AFF',
    alignItems: 'center',
  },
  addText: {
    color: '#fff',
  },
});