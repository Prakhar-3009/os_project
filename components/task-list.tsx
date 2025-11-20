import { Button } from '@/components/ui/button'

interface Task {
  name: string
  C: number
  T: number
  D: number
}

interface TaskListProps {
  tasks: Task[]
  onDeleteTask: (index: number) => void
}

export default function TaskList({ tasks, onDeleteTask }: TaskListProps) {
  return (
    <div className="space-y-2">
      {tasks.map((task, index) => (
        <div
          key={index}
          className="flex items-center justify-between p-3 bg-muted rounded-md"
        >
          <div>
            <p className="font-medium text-foreground">{task.name}</p>
            <p className="text-sm text-muted-foreground">
              C={task.C}, T={task.T}, D={task.D}
            </p>
          </div>
          <button
            onClick={() => onDeleteTask(index)}
            className="text-destructive hover:text-destructive/80 font-medium text-sm"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}
