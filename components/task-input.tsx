'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'

interface Task {
  name: string
  C: number
  T: number
  D: number
}

interface TaskInputProps {
  onAddTask: (task: Task) => void
}

export default function TaskInput({ onAddTask }: TaskInputProps) {
  const [formData, setFormData] = useState({
    name: '',
    C: 1,
    T: 10,
    D: 10,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'name' ? value : Number(value),
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      alert('Please enter a task name')
      return
    }
    if (formData.C <= 0 || formData.T <= 0 || formData.D <= 0) {
      alert('All values must be positive')
      return
    }
    if (formData.C > formData.T) {
      alert('Execution time (C) cannot exceed period (T)')
      return
    }

    onAddTask({ ...formData })
    setFormData({ name: '', C: 1, T: 10, D: 10 })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-foreground mb-1">
          Task Name
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="e.g., Task1"
          className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            C (Execution)
          </label>
          <input
            type="number"
            name="C"
            value={formData.C}
            onChange={handleChange}
            min="1"
            className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            T (Period)
          </label>
          <input
            type="number"
            name="T"
            value={formData.T}
            onChange={handleChange}
            min="1"
            className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-foreground mb-1">
            D (Deadline)
          </label>
          <input
            type="number"
            name="D"
            value={formData.D}
            onChange={handleChange}
            min="1"
            className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      <Button
        type="submit"
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
      >
        Add Task
      </Button>
    </form>
  )
}
