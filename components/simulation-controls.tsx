'use client'

import { Button } from '@/components/ui/button'

const REAL_TIME_ALGOS = ['RMS', 'EDF', 'LLF', 'DM', 'STATIC']
const GENERAL_OS_ALGOS = ['FCFS', 'RR']

interface SimulationControlsProps {
  tMax: number
  onTMaxChange: (value: number) => void
  selectedAlgorithms: string[]
  onAlgorithmsChange: (algos: string[]) => void
  onGenerateRandomTasks: (count: number) => void
  onRunSimulation: () => void
  isLoading: boolean
}

export default function SimulationControls({
  tMax,
  onTMaxChange,
  selectedAlgorithms,
  onAlgorithmsChange,
  onGenerateRandomTasks,
  onRunSimulation,
  isLoading,
}: SimulationControlsProps) {
  const handleAlgoToggle = (algo: string) => {
    if (selectedAlgorithms.includes(algo)) {
      onAlgorithmsChange(selectedAlgorithms.filter((a) => a !== algo))
    } else {
      onAlgorithmsChange([...selectedAlgorithms, algo])
    }
  }

  return (
    <div className="space-y-6">
      {/* tMax Input */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Simulation End Time (tMax)
        </label>
        <input
          type="number"
          value={tMax}
          onChange={(e) => onTMaxChange(Number(e.target.value))}
          min="10"
          step="10"
          className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      {/* Real-Time Algorithms */}
      <div>
        <h3 className="text-sm font-semibold text-accent mb-3 flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-accent"></div>
          Real-Time Schedulers
        </h3>
        <div className="space-y-2">
          {REAL_TIME_ALGOS.map((algo) => (
            <label
              key={algo}
              className="flex items-center gap-3 p-2 hover:bg-muted rounded cursor-pointer transition-colors"
            >
              <input
                type="checkbox"
                checked={selectedAlgorithms.includes(algo)}
                onChange={() => handleAlgoToggle(algo)}
                className="w-4 h-4 rounded border-border bg-input accent-accent"
              />
              <span className="text-sm text-foreground font-medium">
                {algo}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* General OS Algorithms */}
      <div>
        <h3 className="text-sm font-semibold text-secondary mb-3 flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-secondary"></div>
          General OS Schedulers
        </h3>
        <div className="space-y-2">
          {GENERAL_OS_ALGOS.map((algo) => (
            <label
              key={algo}
              className="flex items-center gap-3 p-2 hover:bg-muted rounded cursor-pointer transition-colors"
            >
              <input
                type="checkbox"
                checked={selectedAlgorithms.includes(algo)}
                onChange={() => handleAlgoToggle(algo)}
                className="w-4 h-4 rounded border-border bg-input accent-primary"
              />
              <span className="text-sm text-foreground font-medium">
                {algo}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Random Tasks Generator */}
      <div>
        <label className="block text-sm font-medium text-foreground mb-3">
          Generate Random Tasks
        </label>
        <div className="flex gap-2">
          {[3, 4, 5].map((count) => (
            <Button
              key={count}
              onClick={() => onGenerateRandomTasks(count)}
              variant="outline"
              className="flex-1 text-sm"
            >
              {count} Tasks
            </Button>
          ))}
        </div>
      </div>

      {/* Run Simulation Button */}
      <Button
        onClick={onRunSimulation}
        disabled={isLoading}
        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-12 font-semibold text-base"
      >
        {isLoading ? 'Running...' : 'Run Simulation'}
      </Button>
    </div>
  )
}
