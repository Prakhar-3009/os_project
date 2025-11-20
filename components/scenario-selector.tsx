'use client'

import { Button } from '@/components/ui/button'

interface Task {
  name: string
  C: number
  T: number
  D: number
}

interface Scenario {
  id: string
  name: string
  description: string
  tasks: Task[]
  tMax: number
}

interface ScenarioSelectorProps {
  scenarios: Scenario[]
  onSelectScenario: (scenario: Scenario) => void
}

export default function ScenarioSelector({
  scenarios,
  onSelectScenario,
}: ScenarioSelectorProps) {
  return (
    <div className="space-y-2">
      {scenarios.map((scenario) => (
        <div
          key={scenario.id}
          className="p-3 border border-border rounded-md hover:bg-muted transition-colors"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <p className="font-medium text-foreground">{scenario.name}</p>
              <p className="text-sm text-muted-foreground">
                {scenario.description}
              </p>
            </div>
            <Button
              onClick={() => onSelectScenario(scenario)}
              size="sm"
              className="bg-accent hover:bg-accent/90 text-accent-foreground"
            >
              Load
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}
