export interface Profile {
  id: string
  full_name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface Todo {
  id: string
  user_id: string
  title: string
  description: string | null
  completed: boolean
  priority: number
  due_date: string | null
  category_id: string | null
  created_at: string
  updated_at: string
  category?: Category
}

export interface Category {
  id: string
  user_id: string
  name: string
  color: string
  created_at: string
  updated_at: string
}

export interface CreateTodoInput {
  title: string
  description?: string
  priority?: number
  due_date?: string
  category_id?: string
}

export interface UpdateTodoInput {
  id: string
  title?: string
  description?: string
  completed?: boolean
  priority?: number
  due_date?: string
  category_id?: string
}

export interface CreateCategoryInput {
  name: string
  color?: string
}

export interface UpdateCategoryInput {
  id: string
  name?: string
  color?: string
}