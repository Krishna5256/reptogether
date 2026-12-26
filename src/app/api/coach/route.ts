
import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const rateLimitMap = new Map<
  string,
  { count: number; resetAt: number }
>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();

  for (const [key, value] of rateLimitMap) {
    if (now >= value.resetAt) {
      rateLimitMap.delete(key);
    }
  }

  const record = rateLimitMap.get(ip);

  if (!record) {
    rateLimitMap.set(ip, {
      count: 1,
      resetAt: now + 60_000,
    });

    return false;
  }

  if (record.count >= 5) {
    return true;
  }

  record.count += 1;

  return false;
}

const allowedExercises = [
  "Gentle walking",
  "Relaxed stretching",
  "Slow breathing",
  "Comfortable walking",
  "Supported chair squats",
  "Wall push-ups",
];

const allowedGoals = [
  "Build a fitness habit",
  "Become more active",
  "Improve my strength",
  "Stay consistent with friends",
];

type Exercise = {
  name: string;
  minutes: number;
};

type Mission = {
  title: string;
  message: string;
  exercises: Exercise[];
};

function fallbackMission(
  duration: number
): Mission {
  return {
    title: "Gentle Comeback",
    message:
      "Every restart counts. Move at your own pace and celebrate showing up today.",
    exercises: [
      {
        name: "Gentle walking",
        minutes: duration - 3,
      },
      {
        name: "Relaxed stretching",
        minutes: 2,
      },
      {
        name: "Slow breathing",
        minutes: 1,
      },
    ],
  };
}

export async function POST(request: Request) {
    const ip =
    request.headers.get("x-forwarded-for")
      ?.split(",")[0]
      ?.trim() || "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        error: "Too many requests. Please try again in one minute.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": "60",
        },
      }
    );
  }
  let duration = 5;

  try {
    const body = await request.json();

    const goal = body.goal;
    const energy = body.energy;
    const weeklyCount = body.weeklyCount;

    if (
      !allowedGoals.includes(goal) ||
      !["Low", "Medium", "High"].includes(energy) ||
      ![5, 10, 15].includes(body.duration) ||
      !Number.isInteger(weeklyCount) ||
      weeklyCount < 0 ||
      weeklyCount > 7
    ) {
      return NextResponse.json(
        { error: "Invalid input." },
        { status: 400 }
      );
    }

    duration = body.duration;

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error("Gemini API key missing.");
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
You are RepTogether's supportive fitness coach.

Create a gentle beginner-friendly movement mission.

User information:
Fitness goal: ${goal}
Energy level: ${energy}
Available time: ${duration} minutes
Completed sessions in the last 7 days: ${weeklyCount}

Rules:
- Be encouraging and supportive.
- Never shame the user for missed workouts.
- Do not give medical advice.
- Avoid intense exercises.
- If energy is Low, use gentle walking,
  relaxed stretching and slow breathing only.
- Choose exactly 3 exercises.
- Only use these exercise names:
  ${allowedExercises.join(", ")}
- Each exercise must have positive whole-number minutes.
- Total minutes must equal ${duration}.
- Keep the motivational message under 40 words.

Return only valid JSON in this format:

{
  "title": "Mission title",
  "message": "Supportive message",
  "exercises": [
    { "name": "Exercise name", "minutes": 2 },
    { "name": "Exercise name", "minutes": 2 },
    { "name": "Exercise name", "minutes": 1 }
  ]
}
`;

    const response = await ai.models.generateContent({
      model:
        process.env.GEMINI_MODEL ||
        "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.5,
      },
    });

    const mission = JSON.parse(
      response.text || "{}"
    ) as Mission;

    const valid =
      typeof mission.title === "string" &&
      mission.title.length > 0 &&
      mission.title.length <= 80 &&
      typeof mission.message === "string" &&
      mission.message.length > 0 &&
      mission.message.length <= 300 &&
      Array.isArray(mission.exercises) &&
      mission.exercises.length === 3 &&
      mission.exercises.every(
        (exercise) =>
          allowedExercises.includes(exercise.name) &&
          Number.isInteger(exercise.minutes) &&
          exercise.minutes > 0 &&
          (energy !== "Low" ||
            [
              "Gentle walking",
              "Relaxed stretching",
              "Slow breathing",
            ].includes(exercise.name))
      ) &&
      mission.exercises.reduce(
        (sum, exercise) => sum + exercise.minutes,
        0
      ) === duration;

    if (!valid) {
      throw new Error("Invalid AI mission.");
    }

    return NextResponse.json({
      ...mission,
      source: "gemini",
    });
  } catch (error) {
    console.error(
      "Coach API failed:",
      error instanceof Error
        ? error.message
        : "Unknown error"
    );

    return NextResponse.json({
      ...fallbackMission(duration),
      source: "fallback",
    });
  }
}
