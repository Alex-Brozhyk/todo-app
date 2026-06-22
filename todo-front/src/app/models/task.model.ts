import { Category } from './category.model';

export interface TaskItem {
  id: number;
  title: string;
  description?: string;
  dueDate?: string | Date;
  isFavorite: boolean;
  isDone: boolean;
  categories: Category[];
}

export interface TaskUpsertDto {
  title: string;
  description?: string;
  dueDate?: string | Date;
  isFavorite: boolean;
  categoryIds: number[];
}

export interface PagedTasksResponse {
  items: TaskItem[];
  totalCount: number;
  page: number;
  pageSize: number;
}
