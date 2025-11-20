import { NextRequest, NextResponse } from "next/server";
import {
  AlgorithmName,
  SimulateRequest,
  SimulationResult,
  simulateRMS,
  simulateEDF,
  simulateLLF,
  simulateDM,
  simulateStaticPriority,
  simulateFCFS,
  simulateRR,
} from "@/lib/scheduler";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as SimulateRequest;
    const { tasks, tMax, algorithms } = body;

    if (!Array.isArray(tasks) || tasks.length === 0) {
      return NextResponse.json(
        { error: "No tasks provided" },
        { status: 400 }
      );
    }

    if (!tMax || tMax <= 0) {
      return NextResponse.json(
        { error: "Invalid tMax" },
        { status: 400 }
      );
    }

    const algos: AlgorithmName[] =
      algorithms && algorithms.length ? algorithms : ["RMS", "EDF"];

    const results: SimulationResult[] = [];

    for (const algo of algos) {
      switch (algo) {
        case "RMS":
          results.push(simulateRMS(tasks, tMax));
          break;
        case "EDF":
          results.push(simulateEDF(tasks, tMax));
          break;
        case "LLF":
          results.push(simulateLLF(tasks, tMax));
          break;
        case "DM":
          results.push(simulateDM(tasks, tMax));
          break;
        case "STATIC":
          results.push(simulateStaticPriority(tasks, tMax));
          break;
        case "FCFS":
          results.push(simulateFCFS(tasks, tMax));
          break;
        case "RR":
          results.push(simulateRR(tasks, tMax));
          break;
      }
    }

    return NextResponse.json({ results });
  } catch (err) {
    console.error("Simulation error:", err);
    return NextResponse.json(
      { error: "Invalid request or server error" },
      { status: 500 }
    );
  }
}
