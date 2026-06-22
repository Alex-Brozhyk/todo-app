import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TaskItem, TaskUpsertDto, PagedTasksResponse } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:5055/api/tasks';

  getTasks(
    search?: string,
    isDone?: boolean,
    isFavorite?: boolean,
    categoryId?: number,
    page: number = 1,
    pageSize: number = 10
  ): Observable<PagedTasksResponse> {
    let params = new HttpParams();

    const rawParams: Record<string, string | number | boolean | undefined | null> = {
      search,
      isDone,
      isFavorite,
      categoryId,
      page,
      pageSize
    };

    for (const [key, value] of Object.entries(rawParams)) {
      if (value !== null && value !== undefined) {
        params = params.set(key, value);
      }
    }

    return this.http.get<PagedTasksResponse>(this.baseUrl, { params });
  }

  createTask(dto: TaskUpsertDto): Observable<TaskItem> {
    return this.http.post<TaskItem>(this.baseUrl, dto);
  }

  updateTask(id: number, dto: TaskUpsertDto): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/${id}`, dto);
  }

  deleteTask(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${id}`);
  }
}
