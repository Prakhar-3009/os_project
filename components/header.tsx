export default function Header() {
  return (
    <header className="border-b border-border bg-card">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              OS Scheduler Simulator
            </h1>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-accent"></div>
              <span>Real-Time</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-secondary"></div>
              <span>General OS</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
