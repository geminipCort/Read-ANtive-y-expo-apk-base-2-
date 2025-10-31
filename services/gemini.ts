import { GoogleGenerativeAI } from '@google/generative-ai';
import Constants from 'expo-constants';

const genAI = new GoogleGenerativeAI(Constants.expoConfig?.extra?.GOOGLE_GEMINI_API_KEY || '');

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  date: string;
}

export async function prioritizeTasks(tasks: Task[]): Promise<Task[]> {
  if (!process.env.GOOGLE_GEMINI_API_KEY) {
    throw new Error('Gemini API key not configured');
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const taskList = tasks.map((task, index) =>
      `${index + 1}. ${task.text} (Prioridad actual: ${task.priority})`
    ).join('\n');

    const prompt = `
Analiza las siguientes tareas y reordénalas por prioridad de importancia y urgencia.
Considera factores como:
- Urgencia temporal
- Impacto en otras tareas
- Complejidad
- Dependencias

Tareas:
${taskList}

Responde únicamente con la lista reordenada numerada, asignando nuevas prioridades (alta, media, baja) basadas en tu análisis.
Formato esperado:
1. [Tarea] - [Nueva prioridad]
2. [Tarea] - [Nueva prioridad]
...

Explica brevemente por qué reordenaste las tareas al final.
`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    // Parse the response to extract prioritized tasks
    const lines = text.split('\n').filter(line => line.trim());
    const prioritizedTasks: Task[] = [];

    for (const line of lines) {
      if (line.match(/^\d+\./)) {
        const match = line.match(/^\d+\.\s*(.+?)\s*-\s*(alta|media|baja)/i);
        if (match) {
          const [, taskText, newPriority] = match;
          const originalTask = tasks.find(t => t.text.includes(taskText.split(' (')[0]));

          if (originalTask) {
            const priorityMap: { [key: string]: 'low' | 'medium' | 'high' } = {
              'baja': 'low',
              'media': 'medium',
              'alta': 'high'
            };

            prioritizedTasks.push({
              ...originalTask,
              priority: priorityMap[newPriority.toLowerCase()] || originalTask.priority
            });
          }
        }
      }
    }

    // If parsing failed, return original tasks
    return prioritizedTasks.length > 0 ? prioritizedTasks : tasks;
  } catch (error) {
    console.error('Error prioritizing tasks with Gemini:', error);
    throw new Error('No se pudo priorizar las tareas. Inténtalo de nuevo.');
  }
}