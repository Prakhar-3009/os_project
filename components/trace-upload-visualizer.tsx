// components/trace-upload-visualizer.tsx
'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import GanttChart from './gantt-chart'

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

function parseTraceCsv(text: string): ScheduleEntry[] {
  // Expect CSV like:
  // time,task
  // 0,chrome.exe
  // 1,chrome.exe
  // 2,code.exe
  // or without header: "0,chrome.exe"
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)

  if (lines.length === 0) return []

  let dataLines = lines
  const first = lines[0].toLowerCase()
  if (first.includes('time') && (first.includes('task') || first.includes('running'))) {
    dataLines = lines.slice(1)
  }

  const rawEntries: ScheduleEntry[] = []

  for (const line of dataLines) {
    const [tStr, taskRaw] = line.split(',').map((x) => x.trim())
    if (!tStr) continue
    const time = Number(tStr)
    if (Number.isNaN(time)) continue
    const runningTask =
      taskRaw && taskRaw.length > 0 ? taskRaw : 'IDLE'
    rawEntries.push({ time, runningTask })
  }

  if (rawEntries.length === 0) return []

  rawEntries.sort((a, b) => a.time - b.time)

  // Fill gaps with IDLE so we have continuous time steps
  const filled: ScheduleEntry[] = []
  const start = rawEntries[0].time
  const end = rawEntries[rawEntries.length - 1].time
  const map = new Map<number, string>()
  rawEntries.forEach((e) => map.set(e.time, e.runningTask))

  for (let t = start; t <= end; t++) {
    const runningTask = map.get(t) ?? 'IDLE'
    filled.push({ time: t, runningTask })
  }

  return filled
}

export default function TraceUploadVisualizer() {
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [error, setError] = useState<string | null>(null)
  const [meta, setMeta] = useState<{
    start?: number
    end?: number
    distinctTasks?: number
  }>({})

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
    const idx = tasks.findIndex((t) => t.name === taskName)
    return taskColors[idx % taskColors.length]
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      try {
        const text = String(reader.result ?? '')
        const parsedSchedule = parseTraceCsv(text)
        if (parsedSchedule.length === 0) {
          setError('Could not parse any rows from the file.')
          setSchedule([])
          setTasks([])
          setMeta({})
          return
        }

        const taskNames = Array.from(
          new Set(parsedSchedule.map((s) => s.runningTask))
        ).filter((n) => n !== 'IDLE')

        const derivedTasks: Task[] = taskNames.map((name) => ({
          name,
          C: 1,
          T: 1,
          D: 1,
        }))

        const start = parsedSchedule[0].time
        const end = parsedSchedule[parsedSchedule.length - 1].time

        setSchedule(parsedSchedule)
        setTasks(derivedTasks)
        setMeta({
          start,
          end,
          distinctTasks: taskNames.length,
        })
        setError(null)
      } catch (err) {
        console.error(err)
        setError('Failed to parse file. Please check the format.')
        setSchedule([])
        setTasks([])
        setMeta({})
      }
    }
    reader.readAsText(file)
  }

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Real OS Trace Visualization
          </h2>
          <p className="text-xs text-muted-foreground mt-1 max-w-xl">
            Upload a simple CSV trace (time,task) exported from tools like
            perf, ftrace, or a custom script. We will visualize which process
            was running at each time step using the same Gantt chart engine.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileChange}
            className="text-sm"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setSchedule([])
              setTasks([])
              setMeta({})
              setError(null)
            }}
          >
            Clear Trace
          </Button>
        </div>

        <p className="text-[11px] text-muted-foreground">
          Expected format (CSV):
          <br />
          <code className="bg-muted px-2 py-1 rounded inline-block mt-1">
            time,task
            <br />
            0,chrome.exe
            <br />
            1,chrome.exe
            <br />
            2,code.exe
            <br />
            3,IDLE
          </code>
        </p>

        {error && (
          <p className="text-xs text-destructive font-medium">{error}</p>
        )}

        {schedule.length > 0 && tasks.length > 0 && (
          <div className="space-y-3">
            <div className="text-xs text-muted-foreground flex flex-wrap gap-4">
              <span>
                Time range:{' '}
                <span className="font-semibold">
                  t={meta.start} to t={meta.end}
                </span>
              </span>
              <span>
                Distinct tasks:{' '}
                <span className="font-semibold">
                  {meta.distinctTasks}
                </span>
              </span>
            </div>

            <GanttChart
              schedule={schedule}
              tasks={tasks}
              getTaskColor={getTaskColor}
            />
          </div>
        )}

        {schedule.length === 0 && !error && (
          <p className="text-xs text-muted-foreground">
            No trace loaded yet. Upload a CSV file to see a real OS
            schedule visualization.
          </p>
        )}
      </div>
    </Card>
  )
}
