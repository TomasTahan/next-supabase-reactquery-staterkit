import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import type { Todo, CreateTodoInput, UpdateTodoInput } from '../types'

const supabase = createClient()

// Query Keys
export const todoKeys = {
  all: ['todos'] as const,
  lists: () => [...todoKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...todoKeys.lists(), filters] as const,
  details: () => [...todoKeys.all, 'detail'] as const,
  detail: (id: string) => [...todoKeys.details(), id] as const,
}

// Fetch functions
async function fetchTodos(): Promise<Todo[]> {
  const { data, error } = await supabase
    .from('todos')
    .select(`
      *,
      category:categories(*)
    `)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data || []
}

async function fetchTodo(id: string): Promise<Todo> {
  const { data, error } = await supabase
    .from('todos')
    .select(`
      *,
      category:categories(*)
    `)
    .eq('id', id)
    .single()

  if (error) throw error
  return data
}

async function createTodo(input: CreateTodoInput): Promise<Todo> {
  const { data, error } = await supabase
    .from('todos')
    .insert([input])
    .select(`
      *,
      category:categories(*)
    `)
    .single()

  if (error) throw error
  return data
}

async function updateTodo({ id, ...updates }: UpdateTodoInput): Promise<Todo> {
  const { data, error } = await supabase
    .from('todos')
    .update(updates)
    .eq('id', id)
    .select(`
      *,
      category:categories(*)
    `)
    .single()

  if (error) throw error
  return data
}

async function deleteTodo(id: string): Promise<void> {
  const { error } = await supabase
    .from('todos')
    .delete()
    .eq('id', id)

  if (error) throw error
}

// Hooks
export function useTodos() {
  return useQuery({
    queryKey: todoKeys.lists(),
    queryFn: fetchTodos,
  })
}

export function useTodo(id: string) {
  return useQuery({
    queryKey: todoKeys.detail(id),
    queryFn: () => fetchTodo(id),
    enabled: !!id,
  })
}

export function useCreateTodo() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: createTodo,
    onSuccess: (newTodo) => {
      // Invalidar lista de todos
      queryClient.invalidateQueries({ queryKey: todoKeys.lists() })
      
      // Agregar el nuevo todo al cache
      queryClient.setQueryData(todoKeys.detail(newTodo.id), newTodo)
    },
  })
}

export function useUpdateTodo() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: updateTodo,
    onSuccess: (updatedTodo) => {
      // Actualizar cache del todo específico
      queryClient.setQueryData(todoKeys.detail(updatedTodo.id), updatedTodo)
      
      // Invalidar lista para reflejar cambios
      queryClient.invalidateQueries({ queryKey: todoKeys.lists() })
    },
  })
}

export function useDeleteTodo() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: deleteTodo,
    onSuccess: (_, deletedId) => {
      // Remover del cache
      queryClient.removeQueries({ queryKey: todoKeys.detail(deletedId) })
      
      // Invalidar lista
      queryClient.invalidateQueries({ queryKey: todoKeys.lists() })
    },
  })
}

export function useToggleTodo() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (todo: Todo) => {
      return updateTodo({
        id: todo.id,
        completed: !todo.completed,
      })
    },
    onMutate: async (todo) => {
      // Cancelar queries salientes
      await queryClient.cancelQueries({ queryKey: todoKeys.detail(todo.id) })
      
      // Snapshot del valor anterior
      const previousTodo = queryClient.getQueryData(todoKeys.detail(todo.id))
      
      // Actualización optimista
      queryClient.setQueryData(todoKeys.detail(todo.id), {
        ...todo,
        completed: !todo.completed,
      })
      
      // Retornar contexto con valores anteriores
      return { previousTodo, todo }
    },
    onError: (_, todo, context) => {
      // Revertir en caso de error
      if (context?.previousTodo) {
        queryClient.setQueryData(todoKeys.detail(todo.id), context.previousTodo)
      }
    },
    onSettled: (_, __, todo) => {
      // Refrescar queries relacionadas
      queryClient.invalidateQueries({ queryKey: todoKeys.detail(todo.id) })
      queryClient.invalidateQueries({ queryKey: todoKeys.lists() })
    },
  })
}