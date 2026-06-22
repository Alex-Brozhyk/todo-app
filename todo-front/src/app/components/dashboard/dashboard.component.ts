import { ChangeDetectorRef, Component, HostListener, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { TaskService } from '../../services/task.service';
import { CategoryService } from '../../services/category.service';
import { TaskItem, TaskUpsertDto } from '../../models/task.model';
import { Category } from '../../models/category.model';

interface CalendarDay {
  day: number | null;
  date: Date | null;
  tasks: TaskItem[];
  isToday: boolean;
}

// Requires backend fix: add `public bool IsDone { get; set; }` to TaskUpsertDto.cs
// and change `IsDone = existingTask.IsDone` -> `IsDone = dto.IsDone` in TasksController.
interface ExtendedTaskDto extends TaskUpsertDto { isDone?: boolean; }

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private taskService     = inject(TaskService);
  private categoryService = inject(CategoryService);
  private authService     = inject(AuthService);
  private router          = inject(Router);
  private cdr             = inject(ChangeDetectorRef);

  // ── Data ──────────────────────────────────────────
  tasks: TaskItem[]         = [];
  calendarTasks: TaskItem[] = [];
  categories: Category[]    = [];
  totalCount   = 0;
  totalPages   = 0;
  currentPage  = 1;
  readonly PAGE_SIZE = 20;
  currentUserLogin = '';
  isLoading = false;
  isSaving  = false;

  // ── Filters ───────────────────────────────────────
  activeBuiltInFilter: 'all' | 'favorites' = 'all';
  selectedCategoryIds = new Set<number>();
  searchQuery = '';

  // ── Menus ─────────────────────────────────────────
  openCategoryMenuId: number | null = null;
  catMenuPos = { top: 0, left: 0 };
  openTaskMenuId: number | null = null;
  showUserMenu = false;

  // ── Calendar ──────────────────────────────────────
  calYear  = new Date().getFullYear();
  calMonth = new Date().getMonth();
  calendarDays: CalendarDay[] = [];
  readonly MONTHS     = ['January','February','March','April','May','June',
                         'July','August','September','October','November','December'];
  readonly DAY_LABELS = ['Su','Mo','Tu','We','Th','Fr','Sa'];

  // ── Category modal ────────────────────────────────
  catModal = {
    open: false, mode: 'create' as 'create'|'edit',
    id: null as number|null, name: '', color: '#6366f1'
  };

  // ── Task modal ────────────────────────────────────
  taskModal = {
    open: false, mode: 'create' as 'create'|'edit',
    id: null as number|null,
    title: '', description: '',
    dueDate: '', dueTime: '',
    isFavorite: false, isDone: false,
    categoryIds: [] as number[]
  };

  // ── Confirm modal ─────────────────────────────────
  confirmModal = {
    open: false, type: 'task' as 'category'|'task',
    targetId: null as number|null
  };

  // ══════════════════════════════════════════════════
  // Lifecycle
  // ══════════════════════════════════════════════════

  ngOnInit(): void {
    this.currentUserLogin = this.decodeLogin();
    this.buildCalendar();
    this.loadCategories();
    this.loadTasks();
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.openCategoryMenuId = null;
    this.openTaskMenuId     = null;
    this.showUserMenu       = false;
  }

  // ══════════════════════════════════════════════════
  // User
  // ══════════════════════════════════════════════════

  private decodeLogin(): string {
    const token = this.authService.getToken();
    if (!token) return '';
    try {
      const p = JSON.parse(atob(token.split('.')[1]));
      return p['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ?? '';
    } catch { return ''; }
  }

  toggleUserMenu(e: Event): void { e.stopPropagation(); this.showUserMenu = !this.showUserMenu; }
  logout(): void { this.authService.logout(); this.router.navigate(['/login']); }

  // ══════════════════════════════════════════════════
  // Categories – sidebar
  // ══════════════════════════════════════════════════

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: cats => { this.categories = [...cats]; this.cdr.detectChanges(); }
    });
  }

  setBuiltInFilter(f: 'all'|'favorites'): void {
    this.activeBuiltInFilter = f;
    this.selectedCategoryIds.clear();
    this.currentPage = 1;
    this.loadTasks();
  }

  isBuiltInActive(f: 'all'|'favorites'): boolean {
    return this.activeBuiltInFilter === f && this.selectedCategoryIds.size === 0;
  }

  toggleCategoryFilter(id: number): void {
    this.selectedCategoryIds.has(id)
      ? this.selectedCategoryIds.delete(id) : this.selectedCategoryIds.add(id);
    this.activeBuiltInFilter = 'all';
    this.currentPage = 1;
    this.loadTasks();
  }

  isCategorySelected(id: number): boolean { return this.selectedCategoryIds.has(id); }

  getCategoryById(id: number): Category | undefined {
    return this.categories.find(c => c.id === id);
  }

  toggleCategoryMenu(e: Event, id: number): void {
    e.stopPropagation();
    if (this.openCategoryMenuId === id) { this.openCategoryMenuId = null; return; }
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.catMenuPos = { top: rect.bottom + 6, left: rect.right - 124 };
    this.openCategoryMenuId = id;
  }

  // ── Category modal ────────────────────────────────

  openCreateCategoryModal(): void {
    this.catModal = { open: true, mode: 'create', id: null, name: '', color: '#6366f1' };
  }

  openEditCategoryModal(cat: Category | undefined, e: Event): void {
    if (!cat) return;
    e.stopPropagation();
    this.openCategoryMenuId = null;
    this.catModal = { open: true, mode: 'edit', id: cat.id, name: cat.name, color: cat.color };
  }

  saveCategoryModal(): void {
    if (!this.catModal.name.trim() || this.isSaving) return;
    this.isSaving = true;

    if (this.catModal.mode === 'create') {
      this.categoryService
        .createCategory({ name: this.catModal.name.trim(), color: this.catModal.color })
        .subscribe({
          next: () => { this.isSaving = false; this.closeCategoryModal(); this.loadCategories(); this.cdr.detectChanges(); },
          error: () => { this.isSaving = false; }
        });
    } else {
      // FIX: call PUT /api/categories/{id} instead of silently ignoring
      this.categoryService
        .updateCategory(this.catModal.id!, { name: this.catModal.name.trim(), color: this.catModal.color })
        .subscribe({
          next: () => { this.isSaving = false; this.closeCategoryModal(); this.loadCategories(); this.cdr.detectChanges(); },
          error: () => { this.isSaving = false; }
        });
    }
  }

  closeCategoryModal(): void { this.catModal.open = false; this.isSaving = false; }

  onCategoryModalSecondaryBtn(): void {
    if (this.catModal.mode === 'create') { this.closeCategoryModal(); }
    else { const id = this.catModal.id!; this.closeCategoryModal(); this.confirmModal = { open: true, type: 'category', targetId: id }; }
  }

  requestDeleteCategory(id: number, e: Event): void {
    e.stopPropagation();
    this.openCategoryMenuId = null;
    this.confirmModal = { open: true, type: 'category', targetId: id };
  }

  // ══════════════════════════════════════════════════
  // Tasks
  // ══════════════════════════════════════════════════

  loadTasks(): void {
    this.isLoading = true;
    const isFavorite = this.activeBuiltInFilter === 'favorites' ? true : undefined;
    const categoryId = this.selectedCategoryIds.size > 0 ? [...this.selectedCategoryIds][0] : undefined;
    const search     = this.searchQuery.trim() || undefined;

    this.taskService.getTasks(search, undefined, isFavorite, categoryId, this.currentPage, this.PAGE_SIZE)
      .subscribe({
        next: r => {
          this.tasks      = [...r.items];
          this.totalCount = r.totalCount;
          this.totalPages = Math.ceil(r.totalCount / this.PAGE_SIZE);
          this.isLoading  = false;
          this.cdr.detectChanges();
          this.loadCalendarTasks();
        },
        error: () => { this.isLoading = false; this.cdr.detectChanges(); }
      });
  }

  onSearch(): void { this.currentPage = 1; this.loadTasks(); }
  prevPage(): void { if (this.currentPage > 1) { this.currentPage--; this.loadTasks(); } }
  nextPage(): void { if (this.currentPage < this.totalPages) { this.currentPage++; this.loadTasks(); } }
  get paginationLabel(): string { return `${this.currentPage} / ${this.totalPages || 1}`; }

  toggleTaskMenu(e: Event, id: number): void {
    e.stopPropagation();
    this.openTaskMenuId = this.openTaskMenuId === id ? null : id;
  }

  toggleDone(task: TaskItem, e: Event): void {
    e.stopPropagation();
    task.isDone = !task.isDone;
    const dto: ExtendedTaskDto = {
      title: task.title, description: task.description, dueDate: task.dueDate,
      isFavorite: task.isFavorite, categoryIds: task.categories.map(c => c.id), isDone: task.isDone
    };
    this.taskService.updateTask(task.id, dto as TaskUpsertDto).subscribe({
      next: () => { this.cdr.detectChanges(); this.loadCalendarTasks(); },
      error: () => { task.isDone = !task.isDone; this.cdr.detectChanges(); }
    });
  }

  toggleFavorite(task: TaskItem, e: Event): void {
    e.stopPropagation();
    task.isFavorite = !task.isFavorite;
    const dto: TaskUpsertDto = {
      title: task.title, description: task.description, dueDate: task.dueDate,
      isFavorite: task.isFavorite, categoryIds: task.categories.map(c => c.id)
    };
    this.taskService.updateTask(task.id, dto).subscribe({
      next: () => { this.cdr.detectChanges(); },
      error: () => { task.isFavorite = !task.isFavorite; this.cdr.detectChanges(); }
    });
  }

  // ── Task modal ────────────────────────────────────

  openCreateTaskModal(): void {
    this.taskModal = {
      open: true, mode: 'create', id: null,
      title: '', description: '', dueDate: '', dueTime: '',
      isFavorite: false, isDone: false, categoryIds: []
    };
  }

  openEditTaskModal(task: TaskItem, e: Event): void {
    e.stopPropagation();
    this.openTaskMenuId = null;
    const { date, time } = this.parseDueDate(task.dueDate);
    this.taskModal = {
      open: true, mode: 'edit', id: task.id,
      title: task.title, description: task.description ?? '',
      dueDate: date, dueTime: time,
      isFavorite: task.isFavorite, isDone: task.isDone,
      categoryIds: task.categories.map(c => c.id)
    };
  }

  private parseDueDate(dueDate: string | Date | undefined): { date: string; time: string } {
    if (!dueDate) return { date: '', time: '' };
    const d = new Date(dueDate);
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
      time: `${pad(d.getHours())}:${pad(d.getMinutes())}`
    };
  }

  private buildDueDate(): string | undefined {
    if (!this.taskModal.dueDate) return undefined;
    return `${this.taskModal.dueDate}T${this.taskModal.dueTime || '12:00'}:00`;
  }

  saveTaskModal(): void {
    if (!this.taskModal.title.trim() || this.isSaving) return;
    this.isSaving = true;
    const dto: ExtendedTaskDto = {
      title: this.taskModal.title.trim(),
      description: this.taskModal.description || undefined,
      dueDate: this.buildDueDate(),
      isFavorite: this.taskModal.isFavorite,
      categoryIds: this.taskModal.categoryIds,
      isDone: this.taskModal.isDone
    };
    const onSuccess = () => { this.isSaving = false; this.closeTaskModal(); this.loadTasks(); this.cdr.detectChanges(); };
    const onError   = () => { this.isSaving = false; };
    if (this.taskModal.mode === 'create') {
      this.taskService.createTask(dto as TaskUpsertDto).subscribe({ next: onSuccess, error: onError });
    } else {
      this.taskService.updateTask(this.taskModal.id!, dto as TaskUpsertDto).subscribe({ next: onSuccess, error: onError });
    }
  }

  closeTaskModal(): void { this.taskModal.open = false; this.isSaving = false; }

  onTaskModalSecondaryBtn(): void {
    if (this.taskModal.mode === 'create') { this.closeTaskModal(); }
    else { const id = this.taskModal.id!; this.closeTaskModal(); this.confirmModal = { open: true, type: 'task', targetId: id }; }
  }

  requestDeleteTask(id: number, e: Event): void {
    e.stopPropagation();
    this.openTaskMenuId = null;
    this.confirmModal = { open: true, type: 'task', targetId: id };
  }

  toggleTaskCategory(id: number): void {
    const idx = this.taskModal.categoryIds.indexOf(id);
    idx === -1 ? this.taskModal.categoryIds.push(id) : this.taskModal.categoryIds.splice(idx, 1);
  }

  isTaskCategorySelected(id: number): boolean { return this.taskModal.categoryIds.includes(id); }

  formatDueDate(d: string | Date | undefined): string {
    if (!d) return '';
    const date = new Date(d);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      + ' ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }

  // ══════════════════════════════════════════════════
  // Confirm modal
  // ══════════════════════════════════════════════════

  confirmDelete(): void {
    if (this.confirmModal.targetId === null || this.isSaving) return;
    this.isSaving = true;
    const onError = () => { this.isSaving = false; };

    if (this.confirmModal.type === 'category') {
      this.categoryService.deleteCategory(this.confirmModal.targetId).subscribe({
        next: () => { this.isSaving = false; this.closeConfirmModal(); this.loadCategories(); this.loadTasks(); this.cdr.detectChanges(); },
        error: onError
      });
    } else {
      this.taskService.deleteTask(this.confirmModal.targetId).subscribe({
        next: () => { this.isSaving = false; this.closeConfirmModal(); this.loadTasks(); this.cdr.detectChanges(); },
        error: onError
      });
    }
  }

  closeConfirmModal(): void { this.confirmModal = { open: false, type: 'task', targetId: null }; this.isSaving = false; }

  // ══════════════════════════════════════════════════
  // Calendar
  // ══════════════════════════════════════════════════

  loadCalendarTasks(): void {
    this.taskService.getTasks(undefined, undefined, undefined, undefined, 1, 500).subscribe({
      next: r => { this.calendarTasks = [...r.items]; this.buildCalendar(); }
    });
  }

  buildCalendar(): void {
    const days: CalendarDay[] = [];
    const firstDay = new Date(this.calYear, this.calMonth, 1);
    const lastDate = new Date(this.calYear, this.calMonth + 1, 0).getDate();
    const todayStr = new Date().toDateString();
    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push({ day: null, date: null, tasks: [], isToday: false });
    }
    for (let d = 1; d <= lastDate; d++) {
      const date     = new Date(this.calYear, this.calMonth, d);
      const dayTasks = this.calendarTasks.filter(t => {
        if (!t.dueDate) return false;
        const td = new Date(t.dueDate);
        return td.getFullYear() === this.calYear && td.getMonth() === this.calMonth && td.getDate() === d;
      });
      days.push({ day: d, date, tasks: dayTasks, isToday: date.toDateString() === todayStr });
    }
    this.calendarDays = [...days];
    this.cdr.detectChanges();
  }

  prevCalMonth(): void { this.calMonth === 0 ? (this.calMonth = 11, this.calYear--) : this.calMonth--; this.buildCalendar(); }
  nextCalMonth(): void { this.calMonth === 11 ? (this.calMonth = 0, this.calYear++) : this.calMonth++; this.buildCalendar(); }
  prevCalYear(): void { this.calYear--; this.buildCalendar(); }
  nextCalYear(): void { this.calYear++; this.buildCalendar(); }

  getDayIndicator(day: CalendarDay): 'overdue'|'future'|'split'|'done'|null {
    if (!day.tasks.length || !day.date) return null;
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    const dayStart   = new Date(day.date); dayStart.setHours(0, 0, 0, 0);
    const hasOverdue = day.tasks.some(t => !t.isDone && dayStart < todayStart);
    const hasFuture  = day.tasks.some(t => !t.isDone && dayStart >= todayStart);
    if (hasOverdue && hasFuture) return 'split';
    if (hasOverdue) return 'overdue';
    if (hasFuture)  return 'future';
    return 'done';
  }

  getDayTooltip(day: CalendarDay): string {
    return day.tasks.map(t => {
      const time = t.dueDate ? new Date(t.dueDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '';
      return `${t.title}${time ? ' – ' + time : ''}`;
    }).join('\n');
  }
}
