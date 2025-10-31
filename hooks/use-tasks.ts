import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  date: string; // YYYY-MM-DD format
}

const TASKS_STORAGE_KEY = 'daily_tasks';

export function useTasks(selectedDate: Date) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const dateKey = selectedDate.toISOString().split('T')[0];

  useEffect(() => {
    loadTasks();
  }, [dateKey]);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const storedTasks = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
      if (storedTasks) {
        const allTasks: Task[] = JSON.parse(storedTasks);
        const dayTasks = allTasks.filter(task => task.date === dateKey);
        setTasks(dayTasks);
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveTasks = async (newTasks: Task[]) => {
    try {
      const storedTasks = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
      const allTasks: Task[] = storedTasks ? JSON.parse(storedTasks) : [];

      // Remove existing tasks for this date
      const filteredTasks = allTasks.filter(task => task.date !== dateKey);

      // Add new tasks for this date
      const updatedTasks = [...filteredTasks, ...newTasks];

      await AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(updatedTasks));
    } catch (error) {
      console.error('Error saving tasks:', error);
    }
  };

  const addTask = async (text: string, priority: 'low' | 'medium' | 'high') => {
    const newTask: Task = {
      id: Date.now().toString(),
      text,
      completed: false,
      priority,
      date: dateKey,
    };

    const newTasks = [...tasks, newTask];
    setTasks(newTasks);
    await saveTasks(newTasks);
  };

  const editTask = async (id: string, text: string, priority: 'low' | 'medium' | 'high') => {
    const newTasks = tasks.map(task =>
      task.id === id ? { ...task, text, priority } : task
    );
    setTasks(newTasks);
    await saveTasks(newTasks);
  };

  const toggleTask = async (id: string) => {
    const newTasks = tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    setTasks(newTasks);
    await saveTasks(newTasks);
  };

  const deleteTask = async (id: string) => {
    const newTasks = tasks.filter(task => task.id !== id);
    setTasks(newTasks);
    await saveTasks(newTasks);
  };

  const prioritizeTasks = async (prioritizedTasks: Task[]) => {
    setTasks(prioritizedTasks);
    await saveTasks(prioritizedTasks);
  };

  return {
    tasks,
    loading,
    addTask,
    editTask,
    toggleTask,
    deleteTask,
    prioritizeTasks,
  };
}