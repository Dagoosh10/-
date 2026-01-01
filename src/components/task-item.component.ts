import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task } from '../services/task.service';

@Component({
  selector: 'app-task-item',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div 
      class="group flex items-start gap-3 p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 mb-3"
      [class.opacity-60]="task().completed"
      [class.bg-gray-50]="task().completed"
    >
      <!-- Checkbox -->
      <button 
        (click)="onToggle.emit(task().id)"
        class="mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        [class.border-gray-300]="!task().completed"
        [class.border-green-500]="task().completed"
        [class.bg-green-500]="task().completed"
      >
        @if (task().completed) {
          <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
          </svg>
        }
      </button>

      <!-- Content -->
      <div class="flex-1 min-w-0">
        <h3 
          class="text-lg font-medium text-gray-900 leading-snug transition-all"
          [class.line-through]="task().completed"
          [class.text-gray-500]="task().completed"
        >
          {{ task().title }}
        </h3>
        @if (task().description) {
          <p class="text-gray-500 text-sm mt-1 line-clamp-2">{{ task().description }}</p>
        }
        
        <div class="flex items-center gap-2 mt-2">
          <span 
            class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium"
            [class.bg-red-100]="task().priority === 'عالية'"
            [class.text-red-800]="task().priority === 'عالية'"
            [class.bg-yellow-100]="task().priority === 'متوسطة'"
            [class.text-yellow-800]="task().priority === 'متوسطة'"
            [class.bg-green-100]="task().priority === 'منخفضة'"
            [class.text-green-800]="task().priority === 'منخفضة'"
          >
            {{ task().priority }}
          </span>
        </div>
      </div>

      <!-- Delete Action -->
      <button 
        (click)="onDelete.emit(task().id)"
        class="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all focus:opacity-100"
        title="حذف المهمة"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
        </svg>
      </button>
    </div>
  `
})
export class TaskItemComponent {
  readonly task = input.required<Task>();
  readonly onToggle = output<string>();
  readonly onDelete = output<string>();
}