import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, FlatList, Alert, ActivityIndicator, TextInput, ScrollView } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TaskItem } from '@/components/task-item';
import { AddTaskModal } from '@/components/add-task-modal';
import { useTasks } from '@/hooks/use-tasks';
import { prioritizeTasks } from '@/services/gemini';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function HomeScreen() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<{ id: string; text: string; priority?: 'low' | 'medium' | 'high' } | null>(null);
  const [prioritizing, setPrioritizing] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');

  const {
    tasks,
    loading,
    addTask,
    editTask,
    toggleTask,
    deleteTask,
    prioritizeTasks: setPrioritizedTasks,
  } = useTasks(selectedDate);

  const handleAddTask = (text: string, priority: 'low' | 'medium' | 'high') => {
    addTask(text, priority);
  };

  const handleQuickAdd = () => {
    if (newTaskText.trim()) {
      addTask(newTaskText.trim(), 'medium');
      setNewTaskText('');
    }
  };

  const handleEditTask = (id: string, text: string, priority: 'low' | 'medium' | 'high') => {
    editTask(id, text, priority);
    setEditingTask(null);
  };

  const handleAIPrioritize = async () => {
    if (tasks.length === 0) {
      Alert.alert('Sin tareas', 'Agrega algunas tareas antes de usar la IA para priorizar.');
      return;
    }

    setPrioritizing(true);
    try {
      const prioritizedTasks = await prioritizeTasks(tasks);
      setPrioritizedTasks(prioritizedTasks);
      Alert.alert('¡Listo!', 'Las tareas han sido reordenadas por prioridad.');
    } catch (error) {
      Alert.alert('Error', (error as Error).message || 'No se pudieron priorizar las tareas.');
    } finally {
      setPrioritizing(false);
    }
  };

  const openEditModal = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      setEditingTask(task);
      setModalVisible(true);
    }
  };

  const completedTasks = tasks.filter(task => task.completed);
  const pendingTasks = tasks.filter(task => !task.completed);

  const getWeekDays = () => {
    const days = [];
    const today = new Date();

    for (let i = -3; i <= 3; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      days.push(date);
    }

    return days;
  };

  const weekDays = getWeekDays();

  return (
    <ThemedView style={styles.container}>
      {/* Header with title */}
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.headerTitle}>Mis Tareas Diarias pp</ThemedText>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            setEditingTask(null);
            setModalVisible(true);
          }}
        >
          <IconSymbol name="plus" size={24} color="#fff" />
        </TouchableOpacity>
      </ThemedView>

      {/* Week selector - moved down */}
      <ThemedView style={styles.weekContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.weekScroll}>
          {weekDays.map((date, index) => {
            const isSelected = date.toDateString() === selectedDate.toDateString();
            const isToday = date.toDateString() === new Date().toDateString();

            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dayButton,
                  isSelected && styles.dayButtonSelected,
                  isToday && !isSelected && styles.dayButtonToday
                ]}
                onPress={() => setSelectedDate(date)}
              >
                <ThemedText style={[
                  styles.dayName,
                  isSelected && styles.dayNameSelected
                ]}>
                  {date.toLocaleDateString('es-ES', { weekday: 'short' }).toUpperCase()}
                </ThemedText>
                <ThemedText style={[
                  styles.dayNumber,
                  isSelected && styles.dayNumberSelected
                ]}>
                  {date.getDate()}
                </ThemedText>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </ThemedView>

      {/* Quick add task - improved design */}
      <ThemedView style={styles.quickAddContainer}>
        <TextInput
          style={styles.quickAddInput}
          placeholder="¿Qué necesitas hacer hoy?"
          value={newTaskText}
          onChangeText={setNewTaskText}
          onSubmitEditing={handleQuickAdd}
          returnKeyType="done"
        />
        <TouchableOpacity
          style={[styles.quickAddButton, !newTaskText.trim() && styles.quickAddButtonDisabled]}
          onPress={handleQuickAdd}
          disabled={!newTaskText.trim()}
        >
          <IconSymbol name="plus" size={20} color="#fff" />
        </TouchableOpacity>
      </ThemedView>

      {loading ? (
        <ThemedView style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </ThemedView>
      ) : (
        <>
          {pendingTasks.length > 0 && (
            <ThemedView style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Pendientes ({pendingTasks.length})
              </ThemedText>
              <FlatList
                data={pendingTasks}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TaskItem
                    task={item}
                    onToggle={toggleTask}
                    onEdit={openEditModal}
                    onDelete={deleteTask}
                  />
                )}
                showsVerticalScrollIndicator={false}
              />
            </ThemedView>
          )}

          {completedTasks.length > 0 && (
            <ThemedView style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Completadas ({completedTasks.length})
              </ThemedText>
              <FlatList
                data={completedTasks}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TaskItem
                    task={item}
                    onToggle={toggleTask}
                    onEdit={openEditModal}
                    onDelete={deleteTask}
                  />
                )}
                showsVerticalScrollIndicator={false}
              />
            </ThemedView>
          )}

          {tasks.length === 0 && (
            <ThemedView style={styles.emptyState}>
              <ThemedText style={styles.emptyText}>
                No tienes tareas para este día.
              </ThemedText>
              <ThemedText style={styles.emptySubtext}>
                ¡Agrega tu primera tarea tocando el botón +!
              </ThemedText>
            </ThemedView>
          )}
        </>
      )}

      {tasks.length > 1 && (
        <TouchableOpacity
          style={[styles.aiButton, prioritizing && styles.aiButtonDisabled]}
          onPress={handleAIPrioritize}
          disabled={prioritizing}
        >
          {prioritizing ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <IconSymbol name="brain" size={20} color="#fff" />
          )}
          <ThemedText style={styles.aiButtonText}>
            {prioritizing ? 'Priorizando...' : 'IA te ayuda a organizar'}
          </ThemedText>
        </TouchableOpacity>
      )}

      <AddTaskModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onAdd={handleAddTask}
        editingTask={editingTask || undefined}
        onEdit={handleEditTask}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8F4FD', // Azul muy claro
  },
  header: {
    backgroundColor: '#2563EB', // Azul oscuro moderno
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 50, // Más espacio arriba para notch
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  addButton: {
    backgroundColor: '#10B981',
    borderRadius: 20,
    padding: 12,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  weekContainer: {
    backgroundColor: '#F8FAFC', // Gris muy claro
    paddingVertical: 20,
    marginTop: 8,
  },
  weekScroll: {
    paddingHorizontal: 16,
  },
  dayButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginHorizontal: 6,
    borderRadius: 16,
    minWidth: 60,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dayButtonSelected: {
    backgroundColor: '#3B82F6', // Azul moderno
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    transform: [{ scale: 1.05 }],
  },
  dayButtonToday: {
    backgroundColor: '#DBEAFE', // Azul muy claro
    borderWidth: 2,
    borderColor: '#3B82F6',
  },
  dayName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  dayNameSelected: {
    color: '#fff',
  },
  dayNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#334155',
  },
  dayNumberSelected: {
    color: '#fff',
  },
  quickAddContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 20,
    marginTop: 16,
    borderRadius: 16,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  quickAddInput: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    color: '#334155',
    fontWeight: '500',
  },
  quickAddButton: {
    backgroundColor: '#10B981', // Verde moderno
    borderRadius: 12,
    padding: 14,
    margin: 4,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#059669',
  },
  quickAddButtonDisabled: {
    backgroundColor: '#CBD5E1',
    shadowOpacity: 0,
    elevation: 0,
    borderColor: '#94A3B8',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    marginTop: 12,
  },
  sectionTitle: {
    paddingHorizontal: 20,
    marginBottom: 12,
    color: '#64748B',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 8,
    color: '#64748B',
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 16,
    textAlign: 'center',
    color: '#94A3B8',
  },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B5CF6', // Púrpura moderno
    padding: 18,
    margin: 20,
    borderRadius: 16,
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
  },
  aiButtonDisabled: {
    opacity: 0.6,
  },
  aiButtonText: {
    color: '#fff',
    fontSize: 16,
    marginLeft: 8,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
