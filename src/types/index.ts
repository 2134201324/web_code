export interface Category {
  id: number;
  name: string;
  icon: string;
  color: string;
}

export interface Log {
  id: number;
  title: string;
  content: string;
  mood: string | null;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  categoryId: number | null;
  category: Category | null;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
}
