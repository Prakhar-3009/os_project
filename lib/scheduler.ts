// lib/scheduler.ts

export type AlgorithmName =
  | "RMS"
  | "EDF"
  | "LLF"
  | "DM"
  | "STATIC"
  | "FCFS"
  | "RR";

export type Task = {
  name: string; // e.g. "T1"
  C: number; // execution time
  T: number; // period
  D: number; // deadline (usually = T)
};

export type Job = {
  taskName: string;
  releaseTime: number;
  remainingTime: number;
  absoluteDeadline: number;
  finished: boolean;
  missedDeadline: boolean;
};

export type ScheduleEntry = {
  time: number;
  runningTask: string; // "T1" or "IDLE"
};

export type SimulationResult = {
  algoName: AlgorithmName;
  schedule: ScheduleEntry[];
  jobs: Job[];
  utilization: number;
  missedJobsCount: number;
  preemptions: number;
};

export type SimulateRequest = {
  tasks: Task[];
  tMax: number;
  algorithms: AlgorithmName[];
};

// ---------- Helpers ----------

function generateJobs(tasks: Task[], tMax: number): Job[] {
  const jobs: Job[] = [];
  for (let t = 0; t <= tMax; t++) {
    for (const task of tasks) {
      if (t % task.T === 0) {
        jobs.push({
          taskName: task.name,
          releaseTime: t,
          remainingTime: task.C,
          absoluteDeadline: t + task.D,
          finished: false,
          missedDeadline: false,
        });
      }
    }
  }
  return jobs;
}

function computeUtilization(tasks: Task[]): number {
  return tasks.reduce((sum, task) => sum + task.C / task.T, 0);
}

function buildResult(
  algoName: AlgorithmName,
  tasks: Task[],
  jobs: Job[],
  schedule: ScheduleEntry[],
  preemptions: number
): SimulationResult {
  const utilization = computeUtilization(tasks);
  const missedJobsCount = jobs.filter((j) => j.missedDeadline).length;
  return {
    algoName,
    schedule,
    jobs,
    utilization,
    missedJobsCount,
    preemptions,
  };
}

// mark missed deadlines at or before time t
function markMissedDeadlines(jobs: Job[], t: number) {
  for (const job of jobs) {
    if (!job.finished && !job.missedDeadline && t > job.absoluteDeadline) {
      job.missedDeadline = true;
    }
  }
}

// ---------- RMS (Rate Monotonic) ----------

export function simulateRMS(tasks: Task[], tMax: number): SimulationResult {
  const jobs = generateJobs(tasks, tMax);
  const schedule: ScheduleEntry[] = [];
  const taskMap = new Map<string, Task>();
  tasks.forEach((t) => taskMap.set(t.name, t));

  let preemptions = 0;
  let lastTask: string | null = null;

  for (let t = 0; t < tMax; t++) {
    markMissedDeadlines(jobs, t);

    let ready = jobs.filter(
      (job) => job.releaseTime <= t && !job.finished && !job.missedDeadline
    );

    if (ready.length === 0) {
      schedule.push({ time: t, runningTask: "IDLE" });
      lastTask = "IDLE";
      continue;
    }

    const current = ready.reduce((best, job) => {
      const bestTask = taskMap.get(best.taskName)!;
      const curTask = taskMap.get(job.taskName)!;
      return curTask.T < bestTask.T ? job : best;
    });

    if (lastTask && lastTask !== "IDLE" && lastTask !== current.taskName) {
      preemptions++;
    }

    current.remainingTime -= 1;
    schedule.push({ time: t, runningTask: current.taskName });
    lastTask = current.taskName;

    if (current.remainingTime === 0) {
      current.finished = true;
      if (t + 1 > current.absoluteDeadline) {
        current.missedDeadline = true;
      }
    }
  }

  return buildResult("RMS", tasks, jobs, schedule, preemptions);
}

// ---------- EDF (Earliest Deadline First) ----------

export function simulateEDF(tasks: Task[], tMax: number): SimulationResult {
  const jobs = generateJobs(tasks, tMax);
  const schedule: ScheduleEntry[] = [];

  let preemptions = 0;
  let lastTask: string | null = null;

  for (let t = 0; t < tMax; t++) {
    markMissedDeadlines(jobs, t);

    let ready = jobs.filter(
      (job) => job.releaseTime <= t && !job.finished && !job.missedDeadline
    );

    if (ready.length === 0) {
      schedule.push({ time: t, runningTask: "IDLE" });
      lastTask = "IDLE";
      continue;
    }

    const current = ready.reduce((best, job) =>
      job.absoluteDeadline < best.absoluteDeadline ? job : best
    );

    if (lastTask && lastTask !== "IDLE" && lastTask !== current.taskName) {
      preemptions++;
    }

    current.remainingTime -= 1;
    schedule.push({ time: t, runningTask: current.taskName });
    lastTask = current.taskName;

    if (current.remainingTime === 0) {
      current.finished = true;
      if (t + 1 > current.absoluteDeadline) {
        current.missedDeadline = true;
      }
    }
  }

  return buildResult("EDF", tasks, jobs, schedule, preemptions);
}

// ---------- LLF (Least Laxity First) ----------

export function simulateLLF(tasks: Task[], tMax: number): SimulationResult {
  const jobs = generateJobs(tasks, tMax);
  const schedule: ScheduleEntry[] = [];

  let preemptions = 0;
  let lastTask: string | null = null;

  for (let t = 0; t < tMax; t++) {
    markMissedDeadlines(jobs, t);

    let ready = jobs.filter(
      (job) => job.releaseTime <= t && !job.finished && !job.missedDeadline
    );

    if (ready.length === 0) {
      schedule.push({ time: t, runningTask: "IDLE" });
      lastTask = "IDLE";
      continue;
    }

    const current = ready.reduce((best, job) => {
      const laxBest =
        best.absoluteDeadline - t - best.remainingTime;
      const laxCur =
        job.absoluteDeadline - t - job.remainingTime;
      return laxCur < laxBest ? job : best;
    });

    if (lastTask && lastTask !== "IDLE" && lastTask !== current.taskName) {
      preemptions++;
    }

    current.remainingTime -= 1;
    schedule.push({ time: t, runningTask: current.taskName });
    lastTask = current.taskName;

    if (current.remainingTime === 0) {
      current.finished = true;
      if (t + 1 > current.absoluteDeadline) {
        current.missedDeadline = true;
      }
    }
  }

  return buildResult("LLF", tasks, jobs, schedule, preemptions);
}

// ---------- DM (Deadline Monotonic) ----------

export function simulateDM(tasks: Task[], tMax: number): SimulationResult {
  const jobs = generateJobs(tasks, tMax);
  const schedule: ScheduleEntry[] = [];
  const taskMap = new Map<string, Task>();
  tasks.forEach((t) => taskMap.set(t.name, t));

  let preemptions = 0;
  let lastTask: string | null = null;

  for (let t = 0; t < tMax; t++) {
    markMissedDeadlines(jobs, t);

    let ready = jobs.filter(
      (job) => job.releaseTime <= t && !job.finished && !job.missedDeadline
    );

    if (ready.length === 0) {
      schedule.push({ time: t, runningTask: "IDLE" });
      lastTask = "IDLE";
      continue;
    }

    const current = ready.reduce((best, job) => {
      const bestTask = taskMap.get(best.taskName)!;
      const curTask = taskMap.get(job.taskName)!;
      return curTask.D < bestTask.D ? job : best;
    });

    if (lastTask && lastTask !== "IDLE" && lastTask !== current.taskName) {
      preemptions++;
    }

    current.remainingTime -= 1;
    schedule.push({ time: t, runningTask: current.taskName });
    lastTask = current.taskName;

    if (current.remainingTime === 0) {
      current.finished = true;
      if (t + 1 > current.absoluteDeadline) {
        current.missedDeadline = true;
      }
    }
  }

  return buildResult("DM", tasks, jobs, schedule, preemptions);
}

// ---------- STATIC Priority (order-based) ----------
// highest priority = earlier in tasks array

export function simulateStaticPriority(
  tasks: Task[],
  tMax: number
): SimulationResult {
  const jobs = generateJobs(tasks, tMax);
  const schedule: ScheduleEntry[] = [];

  const order = tasks.map((t) => t.name); // index = priority

  let preemptions = 0;
  let lastTask: string | null = null;

  for (let t = 0; t < tMax; t++) {
    markMissedDeadlines(jobs, t);

    let ready = jobs.filter(
      (job) => job.releaseTime <= t && !job.finished && !job.missedDeadline
    );

    if (ready.length === 0) {
      schedule.push({ time: t, runningTask: "IDLE" });
      lastTask = "IDLE";
      continue;
    }

    const current = ready.reduce((best, job) => {
      const idxBest = order.indexOf(best.taskName);
      const idxCur = order.indexOf(job.taskName);
      return idxCur < idxBest ? job : best;
    });

    if (lastTask && lastTask !== "IDLE" && lastTask !== current.taskName) {
      preemptions++;
    }

    current.remainingTime -= 1;
    schedule.push({ time: t, runningTask: current.taskName });
    lastTask = current.taskName;

    if (current.remainingTime === 0) {
      current.finished = true;
      if (t + 1 > current.absoluteDeadline) {
        current.missedDeadline = true;
      }
    }
  }

  return buildResult("STATIC", tasks, jobs, schedule, preemptions);
}

// ---------- FCFS (non-preemptive) ----------

export function simulateFCFS(tasks: Task[], tMax: number): SimulationResult {
  const jobs = generateJobs(tasks, tMax);
  const schedule: ScheduleEntry[] = [];

  let preemptions = 0;
  let lastTask: string | null = null;
  let current: Job | null = null;

  for (let t = 0; t < tMax; t++) {
    markMissedDeadlines(jobs, t);

    if (!current || current.finished || current.missedDeadline) {
      const ready = jobs
        .filter(
          (job) =>
            job.releaseTime <= t &&
            !job.finished &&
            !job.missedDeadline
        )
        .sort((a, b) => a.releaseTime - b.releaseTime);

      current = ready[0] ?? null;

      if (
        current &&
        lastTask &&
        lastTask !== "IDLE" &&
        lastTask !== current.taskName
      ) {
        preemptions++;
      }
    }

    if (!current) {
      schedule.push({ time: t, runningTask: "IDLE" });
      lastTask = "IDLE";
      continue;
    }

    current.remainingTime -= 1;
    schedule.push({ time: t, runningTask: current.taskName });
    lastTask = current.taskName;

    if (current.remainingTime === 0) {
      current.finished = true;
      if (t + 1 > current.absoluteDeadline) {
        current.missedDeadline = true;
      }
    }
  }

  return buildResult("FCFS", tasks, jobs, schedule, preemptions);
}

// ---------- Round Robin (RR) ----------

export function simulateRR(
  tasks: Task[],
  tMax: number,
  quantum: number = 2
): SimulationResult {
  const jobs = generateJobs(tasks, tMax);
  const schedule: ScheduleEntry[] = [];

  let preemptions = 0;
  let lastTask: string | null = null;

  let current: Job | null = null;
  let timeSliceUsed = 0;
  const queue: Job[] = [];

  for (let t = 0; t < tMax; t++) {
    markMissedDeadlines(jobs, t);

    const newlyReady = jobs.filter(
      (job) =>
        job.releaseTime === t &&
        !job.finished &&
        !job.missedDeadline
    );
    for (const job of newlyReady) {
      if (!queue.includes(job)) {
        queue.push(job);
      }
    }

    if (
      !current ||
      current.finished ||
      current.missedDeadline ||
      timeSliceUsed >= quantum
    ) {
      if (
        current &&
        !current.finished &&
        !current.missedDeadline &&
        !queue.includes(current)
      ) {
        queue.push(current);
      }

      current = null;
      timeSliceUsed = 0;

      while (queue.length > 0) {
        const candidate = queue.shift()!;
        if (!candidate.finished && !candidate.missedDeadline) {
          current = candidate;
          if (
            lastTask &&
            lastTask !== "IDLE" &&
            lastTask !== current.taskName
          ) {
            preemptions++;
          }
          break;
        }
      }
    }

    if (!current) {
      schedule.push({ time: t, runningTask: "IDLE" });
      lastTask = "IDLE";
      continue;
    }

    current.remainingTime -= 1;
    timeSliceUsed++;
    schedule.push({ time: t, runningTask: current.taskName });
    lastTask = current.taskName;

    if (current.remainingTime === 0) {
      current.finished = true;
      if (t + 1 > current.absoluteDeadline) {
        current.missedDeadline = true;
      }
      current = null;
      timeSliceUsed = 0;
    }
  }

  return buildResult("RR", tasks, jobs, schedule, preemptions);
}
