'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import GanttChart from './gantt-chart'
import ComparisonTable from './comparison-table'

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

interface ResultsPanelProps {
  results: SimulationResult[]
  tasks: Task[]
}

export default function ResultsPanel({ results, tasks }: ResultsPanelProps) {
  const taskColors = [
    '#5E6AC0',
    '#4FD0C0',
    '#3FA76D',
    '#F5992E',
    '#E5519E',
    '#7CB342',
    '#6A4D9F',
    '#5EB8AE',
  ]

  const getTaskColor = (taskName: string) => {
    const taskIndex = tasks.findIndex((t) => t.name === taskName)
    return taskColors[taskIndex % taskColors.length]
  }

  // ===== Schedulability Analysis (Feature 1 + 4) =====
  const n = tasks.length
  const totalUtilization =
    n === 0
      ? 0
      : tasks.reduce((sum, t) => sum + t.C / t.T, 0)

  const rmsBound =
    n > 0 ? n * (Math.pow(2, 1 / n) - 1) : 0

  const rmsFeasible =
    n > 0 && totalUtilization <= rmsBound

  const edfFeasible = totalUtilization <= 1
  const isOverloaded = totalUtilization > 1

  // ===== Job table toggle state (Feature 3) =====
  const [openJobTableAlgo, setOpenJobTableAlgo] = useState<string | null>(null)

  return (
    <div className="space-y-6">
      {/* Schedulability Analysis Card */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-foreground mb-3">
          Schedulability Analysis
        </h2>
        {n === 0 ? (
          <p className="text-sm text-muted-foreground">
            Add tasks to see utilization and schedulability results.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-stretch">
            <div className="p-3 bg-muted rounded flex flex-col justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  Total Utilization
                </p>
                <p className="text-2xl font-bold text-foreground">
                  {(totalUtilization * 100).toFixed(1)}%
                </p>
              </div>
              {isOverloaded && (
                <p className="mt-2 text-[11px] text-destructive font-medium">
                  U &gt; 100% → No algorithm can meet all deadlines (overload).
                </p>
              )}
            </div>

            <div className="p-3 bg-muted rounded flex flex-col justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  RMS Utilization Bound
                </p>
                <p className="text-lg font-bold text-foreground">
                  {rmsBound > 0
                    ? (rmsBound * 100).toFixed(1) + '%'
                    : '—'}
                </p>
              </div>
              <p
                className={`mt-2 text-[11px] font-medium ${
                  rmsFeasible ? 'text-accent' : 'text-destructive'
                }`}
              >
                {rmsBound === 0
                  ? 'Not enough tasks to evaluate.'
                  : rmsFeasible
                  ? 'Schedulable by RMS (utilization test).'
                  : 'Not guaranteed schedulable by RMS.'}
              </p>
            </div>

            <div className="p-3 bg-muted rounded flex flex-col justify-between">
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  EDF Utilization Test
                </p>
                <p className="text-lg font-bold text-foreground">
                  {edfFeasible ? 'U ≤ 100%' : 'U > 100%'}
                </p>
              </div>
              <p
                className={`mt-2 text-[11px] font-medium ${
                  edfFeasible ? 'text-accent' : 'text-destructive'
                }`}
              >
                {edfFeasible
                  ? 'Feasible under EDF (utilization ≤ 1).'
                  : 'EDF cannot guarantee deadlines (overload).'}
              </p>
            </div>

            <div className="p-3 bg-accent/10 border border-accent/40 rounded flex flex-col justify-between">
              <p className="text-xs text-muted-foreground mb-1">
                Interpretation
              </p>
              <p className="text-xs text-foreground">
                {isOverloaded ? (
                  <>
                    System is in <span className="font-semibold">overload mode</span>.
                    Use the comparison table below to see which scheduler fails
                    more gracefully (fewest missed deadlines and preemptions).
                  </>
                ) : (
                  <>
                    Under current utilization, real-time schedulers like RMS and EDF
                    can theoretically meet all deadlines. The simulation shows
                    their behaviour over time.
                  </>
                )}
              </p>
            </div>
          </div>
        )}
      </Card>

      {/* Comparison Table (existing) */}
      <ComparisonTable results={results} />

      {/* Individual Algorithm Results */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-4">
          Schedule Details
        </h2>
        <div className="grid grid-cols-1 gap-4">
          {results.map((result) => {
            const isRealTime = [
              'RMS',
              'EDF',
              'LLF',
              'DM',
              'STATIC',
            ].includes(result.algoName)

            // Idle / busy stats (Feature 2)
            const totalSlots = result.schedule.length || 1
            const idleSlots = result.schedule.filter(
              (s) => s.runningTask === 'IDLE'
            ).length
            const busySlots = totalSlots - idleSlots
            const idlePercent = (idleSlots / totalSlots) * 100
            const busyPercent = (busySlots / totalSlots) * 100

            const isJobTableOpen = openJobTableAlgo === result.algoName

            return (
              <Card key={result.algoName} className="p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <div
                        className="w-3 h-3 rounded"
                        style={{
                          backgroundColor: isRealTime
                            ? 'rgb(95, 106, 192)'
                            : 'rgb(112, 112, 112)',
                        }}
                      ></div>
                      <h3 className="text-lg font-semibold text-foreground">
                        {result.algoName}
                      </h3>
                      <span className="text-xs font-medium px-2 py-1 rounded bg-muted text-muted-foreground">
                        {isRealTime ? 'Real-Time' : 'General OS'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-3 bg-muted rounded">
                    <p className="text-xs text-muted-foreground mb-1">
                      Utilization
                    </p>
                    <p className="text-lg font-bold text-foreground">
                      {(result.utilization * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div className="p-3 bg-muted rounded">
                    <p className="text-xs text-muted-foreground mb-1">
                      CPU Busy / Idle
                    </p>
                    <p className="text-sm font-semibold text-foreground">
                      Busy: {busySlots} ({busyPercent.toFixed(1)}%)
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Idle: {idleSlots} ({idlePercent.toFixed(1)}%)
                    </p>
                  </div>
                  <div
                    className={`p-3 rounded ${
                      result.missedJobsCount === 0
                        ? 'bg-accent/10'
                        : 'bg-destructive/10'
                    }`}
                  >
                    <p className="text-xs text-muted-foreground mb-1">
                      Missed Deadlines
                    </p>
                    <p
                      className={`text-lg font-bold ${
                        result.missedJobsCount === 0
                          ? 'text-accent'
                          : 'text-destructive'
                      }`}
                    >
                      {result.missedJobsCount}
                    </p>
                  </div>
                  <div className="p-3 bg-muted rounded">
                    <p className="text-xs text-muted-foreground mb-1">
                      Preemptions
                    </p>
                    <p className="text-lg font-bold text-foreground">
                      {result.preemptions}
                    </p>
                  </div>
                </div>

                {/* Gantt Chart */}
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-3">
                    Execution Timeline
                  </p>
                  <GanttChart
                    schedule={result.schedule}
                    tasks={tasks}
                    getTaskColor={getTaskColor}
                  />
                </div>

                {/* Job Table (Feature 3) */}
                {result.jobs && result.jobs.length > 0 && (
                  <div className="space-y-2">
                    <button
                      onClick={() =>
                        setOpenJobTableAlgo(
                          isJobTableOpen ? null : result.algoName
                        )
                      }
                      className="text-xs font-medium text-accent hover:underline"
                    >
                      {isJobTableOpen
                        ? 'Hide job table'
                        : 'Show job table (per-job deadlines & status)'}
                    </button>

                    {isJobTableOpen && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs mt-1">
                          <thead>
                            <tr className="border-b border-border">
                              <th className="text-left py-2 px-2">#</th>
                              <th className="text-left py-2 px-2">Task</th>
                              <th className="text-left py-2 px-2">
                                Release Time
                              </th>
                              <th className="text-left py-2 px-2">
                                Deadline
                              </th>
                              <th className="text-left py-2 px-2">
                                Finished
                              </th>
                              <th className="text-left py-2 px-2">
                                Status
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {result.jobs.map((job, idx) => (
                              <tr
                                key={idx}
                                className="border-b border-border/60"
                              >
                                <td className="py-1 px-2">{idx + 1}</td>
                                <td className="py-1 px-2 font-medium">
                                  {job.taskName}
                                </td>
                                <td className="py-1 px-2">
                                  {job.releaseTime}
                                </td>
                                <td className="py-1 px-2">
                                  {job.absoluteDeadline}
                                </td>
                                <td className="py-1 px-2">
                                  {job.finished ? 'Yes' : 'No'}
                                </td>
                                <td
                                  className={`py-1 px-2 font-semibold ${
                                    job.missedDeadline
                                      ? 'text-destructive'
                                      : 'text-accent'
                                  }`}
                                >
                                  {job.missedDeadline ? 'Missed' : 'On time'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      </div>

      {/* Educational Note (same as before) */}
      <Card className="p-6 bg-accent/5 border-accent/20">
        <h3 className="font-semibold text-foreground mb-2">
          Real-Time vs General OS Schedulers
        </h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>
            <strong className="text-foreground">Real-Time Algorithms</strong>{' '}
            (RMS, EDF, LLF, DM, STATIC) are deadline-aware and optimized for
            meeting hard timing constraints.
          </li>
          <li>
            <strong className="text-foreground">General OS Algorithms</strong>{' '}
            (FCFS, RR) prioritize fairness and throughput over deadline
            guarantees.
          </li>
          <li>
            When utilization exceeds 100%, no scheduler can meet all deadlines;
            the differences you see are how gracefully each algorithm fails.
          </li>
        </ul>
      </Card>
    </div>
  )
}
