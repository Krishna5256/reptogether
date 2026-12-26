
"use client";

import { useState } from "react";
import {
  Sparkles,
  Clock,
  Heart,
  Loader2,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export type Mission = {
  title: string;
  message: string;
  exercises: {
    name: string;
    minutes: number;
  }[];
  source: "gemini" | "fallback";
};

type Props = {
  goal: string;
  duration: number;
  weeklyCount: number;
  completedToday: boolean;
  onStart: (mission: Mission) => void;
  onRegular: () => void;
};

export default function Coach({
  goal,
  duration,
  weeklyCount,
  completedToday,
  onStart,
  onRegular,
}: Props) {
  const [energy, setEnergy] = useState("Low");
  const [minutes, setMinutes] = useState(duration);
  const [mission, setMission] = useState<Mission | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generateMission() {
    setLoading(true);
    setError("");
    setMission(null);

    try {
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          goal,
          energy,
          duration: minutes,
          weeklyCount,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to generate mission.");
      }

      const data: Mission = await response.json();

      setMission(data);
    } catch {
      setError(
        "Unable to generate a mission. Please try again or return to your regular workout."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold text-[#B7FF00]">
          YOUR PERSONAL FITNESS COMPANION
        </p>

        <h2 className="mt-2 text-3xl font-extrabold">
          Comeback Coach
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#A4AEA5]">
          Every restart counts. Find a mission that matches
          how you feel today.
        </p>
      </div>

      <div className="fitness-card">
        <Heart
          size={28}
          className="mb-3 text-[#B7FF00]"
        />

        <h3 className="text-lg font-bold">
          How is your energy today?
        </h3>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {["Low", "Medium", "High"].map((level) => (
            <button
              key={level}
              disabled={loading}
              onClick={() => {
                setEnergy(level);
                setMission(null);
              }}
              className={`rounded-xl border p-3 text-sm font-semibold transition ${
                energy === level
                  ? "border-[#B7FF00] bg-[#B7FF00]/10 text-[#B7FF00]"
                  : "border-white/10 text-[#A4AEA5]"
              }`}
            >
              <span className="mb-2 block text-2xl">
                {level === "Low"
                  ? "😴"
                  : level === "Medium"
                  ? "🙂"
                  : "⚡"}
              </span>

              {level}
            </button>
          ))}
        </div>
      </div>

      <div className="fitness-card">
        <Clock
          size={28}
          className="mb-3 text-[#B7FF00]"
        />

        <h3 className="text-lg font-bold">
          How much time do you have?
        </h3>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {[5, 10, 15].map((time) => (
            <button
              key={time}
              disabled={loading}
              onClick={() => {
                setMinutes(time);
                setMission(null);
              }}
              className={`rounded-xl border p-3 text-sm font-semibold ${
                minutes === time
                  ? "border-[#B7FF00] bg-[#B7FF00]/10 text-[#B7FF00]"
                  : "border-white/10 text-[#A4AEA5]"
              }`}
            >
              {time} min
            </button>
          ))}
        </div>
      </div>

      <button
        disabled={loading || completedToday}
        onClick={generateMission}
        className="primary-button flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2
              size={20}
              className="animate-spin"
            />
            Creating your mission...
          </>
        ) : (
          <>
            <Sparkles size={20} />
            Generate My Mission
          </>
        )}
      </button>

      {completedToday && (
        <p className="text-center text-sm text-[#B7FF00]">
          You have already completed today's mission.
          Great work!
        </p>
      )}

      {error && (
        <p className="rounded-xl bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </p>
      )}

      {mission && (
        <div className="fitness-card border border-[#B7FF00]/30">
          <div className="mb-4 flex items-center gap-2 text-sm text-[#B7FF00]">
            <Sparkles size={18} />

            {mission.source === "gemini"
              ? "AI Personalized Mission"
              : "Beginner-Friendly Backup Mission"}
          </div>

          <h3 className="text-2xl font-extrabold">
            {mission.title}
          </h3>

          <p className="mt-3 text-sm leading-6 text-[#A4AEA5]">
            {mission.message}
          </p>

          <div className="mt-5 space-y-3">
            {mission.exercises.map((exercise, index) => (
              <div
                key={index}
                className="flex items-center justify-between rounded-xl bg-black/20 p-3"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2
                    size={20}
                    className="text-[#B7FF00]"
                  />

                  <span className="text-sm font-medium">
                    {exercise.name}
                  </span>
                </div>

                <span className="text-sm text-[#A4AEA5]">
                  {exercise.minutes} min
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-between text-sm">
            <span className="text-[#A4AEA5]">
              Total duration
            </span>

            <span className="font-bold text-[#B7FF00]">
              {mission.exercises.reduce(
                (total, exercise) =>
                  total + exercise.minutes,
                0
              )}{" "}
              minutes
            </span>
          </div>

          <button
            disabled={completedToday}
            onClick={() => onStart(mission)}
            className="primary-button mt-5 flex items-center justify-center gap-2"
          >
            Start This Mission
            <ArrowRight size={18} />
          </button>
        </div>
      )}

      <button
        disabled={completedToday || loading}
        onClick={onRegular}
        className="secondary-button"
      >
        Return to Regular Mission
      </button>

      <p className="text-center text-xs leading-5 text-[#A4AEA5]">
        Move at your own pace. Stop if you experience
        pain, dizziness or discomfort. This coach does
        not provide medical advice.
      </p>
    </div>
  );
}
