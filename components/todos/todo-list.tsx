'use client'

import { useState } from 'react'
import { useTodos, useCreateTodo, useToggleTodo, useDeleteTodo, useCategories } from '@/lib/reactquery/queries'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'

export function TodoList() {
  const [newTodoTitle, setNewTodoTitle] = useState('')
  
  // Queries
  const { data: todos = [], isLoading, error } = useTodos()
  const { data: categories = [] } = useCategories()
  
  // Mutations
  const createTodo = useCreateTodo()
  const toggleTodo = useToggleTodo()
  const deleteTodo = useDeleteTodo()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTodoTitle.trim()) return

    try {
      await createTodo.mutateAsync({
        title: newTodoTitle.trim(),
        priority: 2,
      })
      setNewTodoTitle('')
    } catch (error) {
      console.error('Error creating todo:', error)
    }
  }

  const handleToggle = async (todo: any) => {
    try {
      await toggleTodo.mutateAsync(todo)
    } catch (error) {
      console.error('Error toggling todo:', error)
    }
  }

  const handleDelete = async (todoId: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta tarea?')) return

    try {
      await deleteTodo.mutateAsync(todoId)
    } catch (error) {
      console.error('Error deleting todo:', error)
    }
  }

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 1: return 'bg-green-100 text-green-800'
      case 2: return 'bg-blue-100 text-blue-800'
      case 3: return 'bg-yellow-100 text-yellow-800'
      case 4: return 'bg-orange-100 text-orange-800'
      case 5: return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Cargando tareas...</CardTitle>
        </CardHeader>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-destructive">Error</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Error al cargar las tareas: {error.message}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Lista de Tareas</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Formulario para nueva tarea */}
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={newTodoTitle}
              onChange={(e) => setNewTodoTitle(e.target.value)}
              placeholder="Nueva tarea..."
              className="flex-1"
            />
            <Button 
              type="submit" 
              disabled={createTodo.isPending || !newTodoTitle.trim()}
            >
              {createTodo.isPending ? 'Creando...' : 'Agregar'}
            </Button>
          </form>

          {/* Lista de tareas */}
          <div className="space-y-2">
            {todos.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No hay tareas aún. ¡Crea tu primera tarea!
              </p>
            ) : (
              todos.map((todo) => (
                <div
                  key={todo.id}
                  className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50"
                >
                  <Checkbox
                    checked={todo.completed}
                    onCheckedChange={() => handleToggle(todo)}
                    disabled={toggleTodo.isPending}
                  />
                  
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`${
                          todo.completed 
                            ? 'line-through text-muted-foreground' 
                            : ''
                        }`}
                      >
                        {todo.title}
                      </span>
                      <Badge className={getPriorityColor(todo.priority)}>
                        Prioridad {todo.priority}
                      </Badge>
                      {todo.category && (
                        <Badge 
                          variant="outline"
                          style={{ 
                            borderColor: todo.category.color,
                            color: todo.category.color 
                          }}
                        >
                          {todo.category.name}
                        </Badge>
                      )}
                    </div>
                    
                    {todo.description && (
                      <p className="text-sm text-muted-foreground">
                        {todo.description}
                      </p>
                    )}
                  </div>

                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(todo.id)}
                    disabled={deleteTodo.isPending}
                  >
                    {deleteTodo.isPending ? '...' : 'Eliminar'}
                  </Button>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Mostrar información de debug */}
      {process.env.NODE_ENV === 'development' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Debug Info</CardTitle>
          </CardHeader>
          <CardContent className="text-xs space-y-2">
            <p>Tareas: {todos.length}</p>
            <p>Categorías: {categories.length}</p>
            <p>Mutations pendientes: {
              [createTodo, toggleTodo, deleteTodo]
                .filter(m => m.isPending)
                .length
            }</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}