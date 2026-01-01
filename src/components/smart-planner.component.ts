import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GeminiService } from '../services/gemini.service';
import { TaskService } from '../services/task.service';

@Component({
  selector: 'app-smart-planner',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl p-6 border border-blue-100">
      <div class="flex items-center gap-3 mb-4">
        <div class="p-2 bg-indigo-600 rounded-lg text-white">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
          </svg>
        </div>
        <div>
          <h2 class="text-xl font-bold text-gray-900">المخطط الذكي</h2>
          <p class="text-sm text-gray-600">اطلب من الذكاء الاصطناعي تنظيم يومك</p>
        </div>
      </div>

      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">ما هو هدفك اليوم؟</label>
          <textarea 
            [(ngModel)]="userGoal" 
            rows="3" 
            placeholder="مثال: أريد التخطيط لحفلة عيد ميلاد صغيرة، أو لدي امتحان رياضيات غداً..."
            class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all resize-none"
            [disabled]="isLoading()"
          ></textarea>
        </div>

        <div class="flex justify-end">
          <button 
            (click)="generatePlan()" 
            [disabled]="!userGoal || isLoading()"
            class="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-medium transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            @if (isLoading()) {
              <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>جاري التفكير...</span>
            } @else {
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path>
              </svg>
              <span>إنشاء الخطة</span>
            }
          </button>
        </div>

        @if (error()) {
          <div class="p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-100 flex items-center gap-2">
            <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            {{ error() }}
          </div>
        }
      </div>

      @if (generatedTasks().length > 0) {
        <div class="mt-8 border-t border-blue-100 pt-6 animate-fade-in">
          <h3 class="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span class="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full">{{ generatedTasks().length }} مهام</span>
            الخطة المقترحة
          </h3>
          
          <div class="space-y-3">
            @for (task of generatedTasks(); track $index) {
              <div class="bg-white p-4 rounded-xl shadow-sm border border-indigo-50 flex items-start gap-3">
                <div class="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg mt-0.5">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                  </svg>
                </div>
                <div>
                  <h4 class="font-bold text-gray-900 text-sm">{{ task.title }}</h4>
                  <p class="text-xs text-gray-500 mt-1">{{ task.description }}</p>
                  <div class="flex items-center gap-3 mt-2">
                    <span class="text-xs text-gray-400 flex items-center gap-1">
                      <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                      </svg>
                      {{ task.estimatedMinutes }} دقيقة
                    </span>
                    <span 
                      class="text-[10px] px-1.5 py-0.5 rounded border"
                      [class.bg-red-50]="task.priority === 'عالية'"
                      [class.text-red-700]="task.priority === 'عالية'"
                      [class.border-red-100]="task.priority === 'عالية'"
                      [class.bg-yellow-50]="task.priority === 'متوسطة'"
                      [class.text-yellow-700]="task.priority === 'متوسطة'"
                      [class.border-yellow-100]="task.priority === 'متوسطة'"
                      [class.bg-green-50]="task.priority === 'منخفضة'"
                      [class.text-green-700]="task.priority === 'منخفضة'"
                      [class.border-green-100]="task.priority === 'منخفضة'"
                    >
                      {{ task.priority }}
                    </span>
                  </div>
                </div>
              </div>
            }
          </div>

          <div class="mt-6 flex justify-center">
            <button 
              (click)="acceptPlan()" 
              class="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-green-200 transition-all flex items-center justify-center gap-2"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
              </svg>
              إضافة المهام إلى قائمتي
            </button>
          </div>
        </div>
      }
    </div>
  `
})
export class SmartPlannerComponent {
  private geminiService = inject(GeminiService);
  private taskService = inject(TaskService);

  userGoal = '';
  isLoading = signal(false);
  error = signal<string | null>(null);
  generatedTasks = signal<any[]>([]);

  async generatePlan() {
    this.isLoading.set(true);
    this.error.set(null);
    this.generatedTasks.set([]);

    try {
      const tasks = await this.geminiService.generatePlan(this.userGoal);
      this.generatedTasks.set(tasks);
      if (tasks.length === 0) {
        this.error.set("لم أتمكن من إنشاء خطة. يرجى المحاولة مرة أخرى بتفاصيل أكثر.");
      }
    } catch (err) {
      this.error.set("حدث خطأ أثناء الاتصال بالخادم الذكي. تأكد من مفتاح API وحاول مرة أخرى.");
    } finally {
      this.isLoading.set(false);
    }
  }

  acceptPlan() {
    this.taskService.importTasks(this.generatedTasks());
    this.generatedTasks.set([]);
    this.userGoal = '';
    // Scroll to top or show success toast (simplified here)
    alert('تمت إضافة المهام بنجاح!');
  }
}