'use client'

import { useState, useEffect } from 'react'
import Header from '@/components/header'
import TaskInput from '@/components/task-input'
import TaskList from '@/components/task-list'
import ScenarioSelector from '@/components/scenario-selector'
import SimulationControls from '@/components/simulation-controls'
import ResultsPanel from '@/components/results-panel'
import { Card } from '@/components/ui/card'
import TraceUploadVisualizer from '@/components/trace-upload-visualizer'


interface Task {
  name: string
  C: number
  T: number
  D: number
}

interface Job {
  taskName: string
  releaseTime: number
  remainingTime: number
  absoluteDeadline: number
  finished: boolean
  missedDeadline: boolean
}

interface SimulationResult {
  algoName: string
  schedule: Array<{ time: number; runningTask: string }>
  utilization: number
  missedJobsCount: number
  preemptions: number
  jobs: Job[]
}

interface Scenario {
  id: string
  name: string
  description: string
  tasks: Task[]
  tMax: number
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [tMax, setTMax] = useState(100)
  const [scenarios, setScenarios] = useState<Scenario[]>([])
  const [results, setResults] = useState<SimulationResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedAlgorithms, setSelectedAlgorithms] = useState<string[]>([
    'RMS',
    'EDF',
    'FCFS',
    'RR',
  ])

  // Fetch scenarios on mount
  useEffect(() => {
    const fetchScenarios = async () => {
      try {
        const response = await fetch('/api/scenarios')
        const data = await response.json()
        setScenarios(data.scenarios || [])
      } catch (error) {
        console.error('Failed to fetch scenarios:', error)
      }
    }
    fetchScenarios()
  }, [])

  const handleAddTask = (task: Task) => {
    setTasks([...tasks, task])
  }

  const handleDeleteTask = (index: number) => {
    setTasks(tasks.filter((_, i) => i !== index))
  }

  const handleClearTasks = () => {
    setTasks([])
  }

  const handleLoadScenario = (scenario: Scenario) => {
    setTasks(scenario.tasks)
    setTMax(scenario.tMax)
    setResults([])
  }

  const handleGenerateRandomTasks = (count: number) => {
    const periods = [5, 10, 15, 20]
    const newTasks: Task[] = []
    for (let i = 0; i < count; i++) {
      const T = periods[Math.floor(Math.random() * periods.length)]
      const C = Math.floor(Math.random() * (T - 1)) + 1
      newTasks.push({
        name: `Task${i + 1}`,
        C,
        T,
        D: T,
      })
    }
    setTasks(newTasks)
  }

  const handleRunSimulation = async () => {
    if (tasks.length === 0) {
      alert('Please add at least one task')
      return
    }

    setIsLoading(true)
    try {
      const response = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tasks,
          tMax,
          algorithms: selectedAlgorithms,
        }),
      })
      const data = await response.json()
      setResults(data.results || [])
    } catch (error) {
      console.error('Simulation failed:', error)
      alert('Simulation failed. Please check your input.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Controls */}
          <div className="lg:col-span-1 space-y-6">
            {/* Task Input Section */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4 text-foreground">
                Add Task
              </h2>
              <TaskInput onAddTask={handleAddTask} />
            </Card>

            {/* Task List */}
            {tasks.length > 0 && (
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-foreground">
                    Tasks ({tasks.length})
                  </h2>
                  <button
                    onClick={handleClearTasks}
                    className="text-sm text-destructive hover:text-destructive/80 font-medium"
                  >
                    Clear All
                  </button>
                </div>
                <TaskList
                  tasks={tasks}
                  onDeleteTask={handleDeleteTask}
                />
              </Card>
            )}

            {/* Scenario Selector */}
            {scenarios.length > 0 && (
              <Card className="p-6">
                <h2 className="text-lg font-semibold mb-4 text-foreground">
                  Load Scenario
                </h2>
                <ScenarioSelector
                  scenarios={scenarios}
                  onSelectScenario={handleLoadScenario}
                />
              </Card>
            )}

            {/* Simulation Controls */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4 text-foreground">
                Simulation Setup
              </h2>
              <SimulationControls
                tMax={tMax}
                onTMaxChange={setTMax}
                selectedAlgorithms={selectedAlgorithms}
                onAlgorithmsChange={setSelectedAlgorithms}
                onGenerateRandomTasks={handleGenerateRandomTasks}
                onRunSimulation={handleRunSimulation}
                isLoading={isLoading}
              />
            </Card>
          </div>

          {/* Right Column: Results + Trace Upload */}
          <div className="lg:col-span-2 space-y-6">
            {results.length > 0 ? (
              <ResultsPanel results={results} tasks={tasks} />
            ) : (
              <Card className="p-12 text-center min-h-96 flex items-center justify-center">
                <div>
                  <p className="text-muted-foreground mb-2">
                    Run a simulation to see results
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Add tasks and click "Run Simulation" to compare algorithms
                  </p>
                </div>
              </Card>
            )}

            {/* New: real OS trace visualizer */}
            <TraceUploadVisualizer />
          </div>
        </div>
      </main>
    </div>
  )
}
