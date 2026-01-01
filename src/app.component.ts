import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from './services/task.service';
import { TaskItemComponent } from './components/task-item.component';
import { SmartPlannerComponent } from './components/smart-planner.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, TaskItemComponent, SmartPlannerComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  taskService = inject(TaskService);
  
  activeTab = signal<'tasks' | 'planner'>('tasks');
  
  // Add task form state
  newTaskTitle = '';
  newTaskPriority: 'عالية' | 'متوسطة' | 'منخفضة' = 'متوسطة';

  addTask() {
    if (!this.newTaskTitle.trim()) return;
    
    this.taskService.addTask(this.newTaskTitle, this.newTaskPriority);
    this.newTaskTitle = '';
    this.newTaskPriority = 'متوسطة';
  }

  handleToggle(id: string) {
    this.taskService.toggleTask(id);
  }

  handleDelete(id: string) {
    this.taskService.deleteTask(id);
  }

  getDateString() {
    return new Intl.DateTimeFormat('ar-SA', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }).format(new Date());
  }
}