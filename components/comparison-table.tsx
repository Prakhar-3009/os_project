interface SimulationResult {
  algoName: string
  schedule: Array<{ time: number; runningTask: string }>
  utilization: number
  missedJobsCount: number
  preemptions: number
  jobs: Array<{
    taskName: string
    releaseTime: number
    remainingTime: number
    absoluteDeadline: number
    finished: boolean
    missedDeadline: boolean
  }>
}

interface ComparisonTableProps {
  results: SimulationResult[]
}

export default function ComparisonTable({ results }: ComparisonTableProps) {
  const isRealTime = (algo: string) =>
    ['RMS', 'EDF', 'LLF', 'DM', 'STATIC'].includes(algo)

  const bestMissed =
    results.length > 0
      ? Math.min(...results.map((r) => r.missedJobsCount))
      : 0
  const worstMissed =
    results.length > 0
      ? Math.max(...results.map((r) => r.missedJobsCount))
      : 0

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left py-3 px-4 font-semibold text-foreground">
              Algorithm
            </th>
            <th className="text-left py-3 px-4 font-semibold text-foreground">
              Type
            </th>
            <th className="text-center py-3 px-4 font-semibold text-foreground">
              Utilization
            </th>
            <th className="text-center py-3 px-4 font-semibold text-foreground">
              Missed Deadlines
            </th>
            <th className="text-center py-3 px-4 font-semibold text-foreground">
              Preemptions
            </th>
          </tr>
        </thead>
        <tbody>
          {results.map((result) => {
            const isRT = isRealTime(result.algoName)
            const isBestMissed = result.missedJobsCount === bestMissed
            const isWorstMissed =
              result.missedJobsCount === worstMissed &&
              worstMissed > bestMissed

            return (
              <tr
                key={result.algoName}
                className="border-b border-border hover:bg-muted transition-colors"
              >
                <td className="py-3 px-4 font-medium text-foreground">
                  {result.algoName}
                </td>
                <td className="py-3 px-4">
                  <span
                    className={`text-xs font-medium px-2 py-1 rounded ${
                      isRT
                        ? 'bg-accent/10 text-accent'
                        : 'bg-secondary/10 text-secondary'
                    }`}
                  >
                    {isRT ? 'Real-Time' : 'General OS'}
                  </span>
                </td>
                <td className="py-3 px-4 text-center">
                  {(result.utilization * 100).toFixed(1)}%
                </td>
                <td
                  className={`py-3 px-4 text-center font-medium ${
                    isBestMissed
                      ? 'text-accent'
                      : isWorstMissed
                        ? 'text-destructive'
                        : 'text-foreground'
                  }`}
                >
                  {result.missedJobsCount}
                  {isBestMissed && (
                    <span className="text-xs ml-1 inline-block">✓ Best</span>
                  )}
                  {isWorstMissed && (
                    <span className="text-xs ml-1 inline-block">✗ Worst</span>
                  )}
                </td>
                <td className="py-3 px-4 text-center">
                  {result.preemptions}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
