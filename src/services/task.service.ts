import { Injectable, signal, computed, effect } from '@angular/core';

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'عالية' | 'متوسطة' | 'منخفضة';
  createdAt: number;
}

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  // Main state
  readonly tasks = signal<Task[]>(this.loadTasks());

  // Computed states
  readonly activeTasksCount = computed(() => this.tasks().filter(t => !t.completed).length);
  readonly completedTasksCount = computed(() => this.tasks().filter(t => t.completed).length);
  
  readonly sortedTasks = computed(() => {
    return [...this.tasks()].sort((a, b) => {
      // Sort by completion status first (incomplete first)
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      // Then by priority
      const pMap = { 'عالية': 3, 'متوسطة': 2, 'منخفضة': 1 };
      const pA = pMap[a.priority] || 0;
      const pB = pMap[b.priority] || 0;
      if (pA !== pB) return pB - pA;
      // Then by date
      return b.createdAt - a.createdAt;
    });
  });

  constructor() {
    effect(() => {
      this.saveTasks(this.tasks());
    });
  }

  addTask(title: string, priority: 'عالية' | 'متوسطة' | 'منخفضة' = 'متوسطة', description: string = '') {
    const newTask: Task = {
      id: crypto.randomUUID(),
      title,
      description,
      completed: false,
      priority,
      createdAt: Date.now()
    };
    this.tasks.update(tasks => [newTask, ...tasks]);
  }

  toggleTask(id: string) {
    this.tasks.update(tasks => 
      tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t)
    );
  }

  deleteTask(id: string) {
    this.tasks.update(tasks => tasks.filter(t => t.id !== id));
  }

  importTasks(importedTasks: any[]) {
    const newTasks: Task[] = importedTasks.map(t => ({
      id: crypto.randomUUID(),
      title: t.title,
      description: t.description || '',
      priority: t.priority || 'متوسطة',
      completed: false,
      createdAt: Date.now()
    }));
    this.tasks.update(current => [...newTasks, ...current]);
  }

  private loadTasks(): Task[] {
    try {
      const stored = localStorage.getItem('my_tasks_v1');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  private saveTasks(tasks: Task[]) {
    try {
      localStorage.setItem('my_tasks_v1', JSON.stringify(tasks));
    } catch (e) {
      console.error('Failed to save tasks', e);
    }
  }
}