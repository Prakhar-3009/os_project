interface Task {
  name: string
  C: number
  T: number
  D: number
}

interface ScheduleEntry {
  time: number
  runningTask: string
}

interface GanttChartProps {
  schedule: ScheduleEntry[]
  tasks: Task[]
  getTaskColor: (taskName: string) => string
}

export default function GanttChart({
  schedule,
  tasks,
  getTaskColor,
}: GanttChartProps) {
  if (schedule.length === 0) return null

  const maxTime = Math.max(...schedule.map((s) => s.time)) + 1

  // Width of each time unit (clamped so it doesn't become too tiny or too huge)
  const unitWidth = Math.max(6, Math.min(24, 600 / maxTime))

  // Map time -> running task (for quick lookup)
  const timeToTask = new Map<number, string>()
  schedule.forEach((slot) => {
    timeToTask.set(slot.time, slot.runningTask)
  })

  // Only show tasks that actually appear in the schedule
  const taskNamesInSchedule = new Set(schedule.map((s) => s.runningTask))
  const visibleTasks = tasks
    .map((t) => t.name)
    .filter((name) => taskNamesInSchedule.has(name))

  // If somehow no task is visible (shouldn't happen), just bail
  if (visibleTasks.length === 0) return null

  // Build ticks for time axis (every ~10% of range)
  const tickStep = Math.max(1, Math.floor(maxTime / 10))
  const ticks = []
  for (let t = 0; t < maxTime; t += tickStep) {
    ticks.push(t)
  }

  return (
    <div className="space-y-4">
      {/* Multi-lane Gantt: one row per task */}
      <div className="overflow-x-auto pb-2">
        <div className="space-y-1 min-w-max">
          {visibleTasks.map((taskName) => (
            <div
              key={taskName}
              className="flex items-center gap-2 text-xs"
            >
              {/* Task label */}
              <div className="w-16 text-right pr-1 text-muted-foreground">
                {taskName}
              </div>

              {/* Timeline for this task */}
              <div className="flex gap-px">
                {Array.from({ length: maxTime }).map((_, t) => {
                  const runningHere = timeToTask.get(t) === taskName
                  return (
                    <div
                      key={t}
                      style={{ width: `${unitWidth}px` }}
                      className={`h-4 rounded-sm border border-border ${
                        runningHere
                          ? ''
                          : 'bg-muted/70'
                      }`}
                    >
                      {runningHere && (
                        <div
                          className="h-full w-full rounded-sm"
                          style={{
                            backgroundColor: getTaskColor(taskName),
                          }}
                        />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Time Axis */}
      <div className="relative">
        <div className="h-px bg-border w-full" />
        <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
          {ticks.map((t) => (
            <span key={t} style={{ minWidth: `${unitWidth * tickStep}px` }}>
              t={t}
            </span>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs">
        {visibleTasks.map((taskName) => (
          <div key={taskName} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded"
              style={{ backgroundColor: getTaskColor(taskName) }}
            />
            <span className="text-foreground font-medium">{taskName}</span>
          </div>
        ))}
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-muted" />
          <span className="text-muted-foreground">Not running</span>
        </div>
      </div>
    </div>
  )
}
