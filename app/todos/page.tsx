import { TodoList } from '@/components/todos/todo-list'
import { LogoutButton } from '@/components/logout-button'

export default function TodosPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">Gestión de Tareas</h1>
            <p className="text-muted-foreground">
              Ejemplo de implementación con React Query + Supabase
            </p>
          </div>
          <LogoutButton />
        </div>
        
        <TodoList />
      </div>
    </div>
  )
}