
"use client";

import Squad from "@/components/Squad";
import Coach, { type Mission } from "@/components/Coach";
import { useState, useEffect } from "react";
import {
  Dumbbell,
  Home,
  Users,
  Sparkles,
  BarChart3,
  Flame,
  Target,
  Clock,
  CheckCircle2,
  Circle,
  ArrowRight,
  Settings,
  Heart,
  ChevronRight,
} from "lucide-react";

type Props = {
  name: string;
  goal: string;
  duration: number;
  onEdit: () => void;
};

type Tab = "home" | "workout" | "squad" | "coach" | "progress";

type WorkoutRecord = {
  date: string;
  minutes: number;
};

function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;
}

export default function Dashboard({
  name,
  goal,
  duration,
  onEdit,
}: Props) {
  const [tab, setTab] = useState<Tab>("home");
  const [checked, setChecked] = useState<number[]>([]);
  const [history, setHistory] = useState<WorkoutRecord[]>([]);
  const [ready, setReady] = useState(false);
  const [comeback, setComeback] = useState(false);
  const [customMission, setCustomMission] =
    useState<Mission | null>(null);

  const today = dateKey();

  const missionTitle = customMission?.title ??
  (comeback
    ? "Gentle Comeback"
    : goal === "Improve my strength"
    ? "Strength Starter"
    : "Daily Movement");

  const exercises = customMission
    ? customMission.exercises
    : comeback
    ? [
        { name: "Gentle walking", minutes: 2 },
        { name: "Relaxed stretching", minutes: 2 },
        { name: "Slow breathing", minutes: 1 },
      ]
    : [
        { name: "Warm-up walk", minutes: 2 },
        {
          name:
            goal === "Improve my strength"
              ? "Supported chair squats and wall push-ups"
              : "Comfortable walking",
          minutes: duration - 3,
        },
        { name: "Gentle cool-down", minutes: 1 },
      ];

  const missionMinutes = customMission
    ? customMission.exercises.reduce(
        (total, exercise) => total + exercise.minutes,
        0
      )
    : comeback
    ? 5
    : duration;

  useEffect(() => {
    try {
      const saved = localStorage.getItem("rep-history");

      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch {
      setHistory([]);
    }

    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      localStorage.setItem(
        "rep-history",
        JSON.stringify(history)
      );
    }
  }, [history, ready]);

  const completedToday = history.some(
    (item) => item.date === today
  );

  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();

    date.setDate(date.getDate() - (6 - i));

    return {
      key: dateKey(date),
      label: date.toLocaleDateString("en", {
        weekday: "short",
      }),
    };
  });

  const weeklyCount = week.filter((day) =>
    history.some((item) => item.date === day.key)
  ).length;

  const totalMinutes = history.reduce(
    (sum, item) => sum + item.minutes,
    0
  );

  const progress = Math.round(
    (checked.length / exercises.length) * 100
  );

  function toggleExercise(index: number) {
    setChecked((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index]
    );
  }

  function completeWorkout() {
    if (
      !ready ||
      completedToday ||
      checked.length !== exercises.length
    ) {
      return;
    }

    setHistory((previous) =>
      previous.some((item) => item.date === today)
        ? previous
        : [
            ...previous,
            {
              date: today,
              minutes: missionMinutes,
            },
          ]
    );

    setTab("progress");
  }

  const navigation = [
    { id: "home", label: "Home", icon: Home },
    { id: "workout", label: "Workout", icon: Dumbbell },
    { id: "squad", label: "Squad", icon: Users },
    { id: "coach", label: "Coach", icon: Sparkles },
    { id: "progress", label: "Progress", icon: BarChart3 },
  ] as const;

  function weeklyActivity() {
    return (
      <div className="fitness-card">
        <h3 className="mb-5 font-bold">
          Your weekly activity
        </h3>

        <div className="grid grid-cols-7 gap-1">
          {week.map((day) => {
            const active = history.some(
              (item) => item.date === day.key
            );

            return (
              <div
                key={day.key}
                className="flex flex-col items-center gap-2"
              >
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full ${
                    active
                      ? "bg-[#B7FF00] text-[#101800]"
                      : "bg-[#263126] text-[#A4AEA5]"
                  }`}
                >
                  {active ? (
                    <CheckCircle2 size={17} />
                  ) : (
                    <Circle size={10} />
                  )}
                </div>

                <span className="text-[10px] text-[#A4AEA5]">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-xs text-[#A4AEA5]">
          Every active day is a win.
        </p>
      </div>
    );
  }

  return (
    <div className="pb-24">

      {/* Header */}
      <header className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Dumbbell
            size={27}
            className="text-[#B7FF00]"
          />

          <h1 className="text-lg font-extrabold">
            RepTogether
          </h1>
        </div>

        <button
          onClick={onEdit}
          aria-label="Edit preferences"
          className="rounded-full bg-[#151F16] p-3"
        >
          <Settings size={20} />
        </button>
      </header>

      {/* Home */}
      {tab === "home" && (
        <div className="space-y-5">

          <div>
            <p className="text-xs font-bold tracking-widest text-[#B7FF00]">
              YOUR DAILY MOVEMENT
            </p>

            <h2 className="mt-2 text-3xl font-extrabold">
              Hey, {name}!
            </h2>

            <p className="mt-2 text-sm text-[#A4AEA5]">
              A little progress is still progress.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="fitness-card">
              <Flame className="text-[#B7FF00]" />

              <h3 className="mt-3 text-3xl font-extrabold">
                {history.length}
              </h3>

              <p className="text-xs text-[#A4AEA5]">
                Active days
              </p>
            </div>

            <div className="fitness-card">
              <Target className="text-[#B7FF00]" />

              <h3 className="mt-3 text-3xl font-extrabold">
                {weeklyCount}/7
              </h3>

              <p className="text-xs text-[#A4AEA5]">
                Weekly missions
              </p>
            </div>
          </div>

          <div className="fitness-card">
            <p className="text-xs font-bold tracking-widest text-[#B7FF00]">
              TODAY&apos;S MISSION
            </p>

            <div className="mt-4 flex items-center justify-between">
              <h3 className="text-2xl font-extrabold">
                {missionTitle}
              </h3>

              <Dumbbell
                size={38}
                className="text-[#B7FF00]"
              />
            </div>

            <div className="mt-3 flex items-center gap-2 text-sm text-[#A4AEA5]">
              <Clock size={16} />
              {missionMinutes} min · Beginner
            </div>

            <p className="my-5 text-sm text-[#A4AEA5]">
              Three simple activities. No special equipment needed.
            </p>

            <button
              disabled={!ready || completedToday}
              onClick={() => setTab("workout")}
              className="primary-button flex items-center justify-center gap-2"
            >
              {completedToday
                ? "Mission Completed!"
                : "Start Workout"}

              {completedToday ? (
                <CheckCircle2 size={19} />
              ) : (
                <ArrowRight size={19} />
              )}
            </button>
          </div>

          <button
            onClick={() => setTab("coach")}
            className="fitness-card flex w-full items-center gap-3 text-left"
          >
            <Sparkles
              size={28}
              className="text-[#B7FF00]"
            />

            <div className="flex-1">
              <h3 className="font-bold">
                Comeback Coach
              </h3>

              <p className="mt-1 text-xs text-[#A4AEA5]">
                Low energy today? Start smaller.
              </p>
            </div>

            <ChevronRight size={18} />
          </button>

          {weeklyActivity()}

        </div>
      )}

      {/* Workout */}
      {tab === "workout" && (
        <div className="space-y-5">

          <h2 className="text-3xl font-extrabold">
            Your Workout
          </h2>

          <p className="text-sm text-[#A4AEA5]">
            Move at a comfortable pace. Take breaks whenever
            you need them.
          </p>

          {completedToday ? (
            <div className="fitness-card text-center">
              <CheckCircle2
                size={48}
                className="mx-auto mb-4 text-[#B7FF00]"
              />

              <h3 className="text-xl font-bold">
                You did it today!
              </h3>

              <p className="mt-3 text-sm text-[#A4AEA5]">
                Rest and celebrate your progress.
              </p>
            </div>
          ) : (
            <>
              <div className="fitness-card">
                <h3 className="text-xl font-bold">
                  {missionTitle}
                </h3>

                <p className="mt-2 text-sm text-[#A4AEA5]">
                  {missionMinutes} minutes
                </p>

                <div className="mt-5 flex justify-between text-sm">
                  <span>Completion</span>
                  <span className="text-[#B7FF00]">
                    {progress}%
                  </span>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#263126]">
                  <div
                    className="h-full rounded-full bg-[#B7FF00] transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {exercises.map((exercise, index) => (
                <button
                  key={index}
                  onClick={() => toggleExercise(index)}
                  aria-pressed={checked.includes(index)}
                  className="fitness-card flex w-full items-center gap-4 text-left"
                >
                  {checked.includes(index) ? (
                    <CheckCircle2
                      className="shrink-0 text-[#B7FF00]"
                      size={25}
                    />
                  ) : (
                    <Circle
                      className="shrink-0 text-[#A4AEA5]"
                      size={25}
                    />
                  )}

                  <div className="flex-1">
                    <h3 className="font-bold">
                      {exercise.name}
                    </h3>

                    <p className="mt-1 text-xs text-[#A4AEA5]">
                      {exercise.minutes} minutes
                    </p>
                  </div>
                </button>
              ))}

              <button
                disabled={
                  !ready ||
                  checked.length !== exercises.length
                }
                onClick={completeWorkout}
                className="primary-button"
              >
                Complete Workout
              </button>
            </>
          )}

          <p className="text-center text-xs text-[#A4AEA5]">
            Stop if you feel pain, dizziness or unusual discomfort.
          </p>

        </div>
      )}

      {/* Squad */}
      {tab === "squad" && (
        <Squad name={name} history={history} />
      )}
          

      {/* Coach */}
      {tab === "coach" && (
        <Coach
          goal={goal}
          duration={duration}
          weeklyCount={weeklyCount}
          completedToday={!ready || completedToday}
          onStart={(mission) => {
            setCustomMission(mission);
            setComeback(false);
            setChecked([]);
            setTab("workout");
          }}
          onRegular={() => {
            setCustomMission(null);
            setComeback(false);
            setChecked([]);
            setTab("workout");
          }}
    />
   )}

      {/* Progress */}
      {tab === "progress" && (
        <div className="space-y-5">

          <h2 className="text-3xl font-extrabold">
            Your Progress
          </h2>

          <p className="text-sm text-[#A4AEA5]">
            Celebrate consistency, not perfection.
          </p>

          {completedToday && (
            <div className="fitness-card flex items-center gap-4">
              <Heart
                size={32}
                className="text-[#B7FF00]"
              />

              <div>
                <h3 className="font-bold">
                  Today&apos;s mission completed!
                </h3>

                <p className="mt-1 text-xs text-[#A4AEA5]">
                  Every rep moves you forward.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="fitness-card">
              <Flame className="text-[#B7FF00]" />

              <h3 className="mt-3 text-3xl font-bold">
                {history.length}
              </h3>

              <p className="text-xs text-[#A4AEA5]">
                Active days
              </p>
            </div>

            <div className="fitness-card">
              <Clock className="text-[#B7FF00]" />

              <h3 className="mt-3 text-3xl font-bold">
                {totalMinutes}
              </h3>

              <p className="text-xs text-[#A4AEA5]">
                Planned minutes completed
              </p>
            </div>
          </div>

          {weeklyActivity()}

          <div className="fitness-card">
            <h3 className="mb-4 font-bold">
              Workout History
            </h3>

            {history.length === 0 ? (
              <p className="text-sm text-[#A4AEA5]">
                Your journey starts with one small step.
              </p>
            ) : (
              [...history].reverse().map((item) => (
                <div
                  key={item.date}
                  className="flex items-center justify-between border-b border-[#263126] py-3"
                >
                  <span className="text-sm">
                    {item.date}
                  </span>

                  <span className="text-sm text-[#B7FF00]">
                    {item.minutes} min
                  </span>
                </div>
              ))
            )}
          </div>

        </div>
      )}

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 z-50 flex w-full max-w-[430px] -translate-x-1/2 justify-around border-t border-[#263126] bg-[#0E1410] px-2 py-4">

        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              aria-current={
                tab === item.id ? "page" : undefined
              }
              className={`flex flex-col items-center gap-1 ${
                tab === item.id
                  ? "text-[#B7FF00]"
                  : "text-[#A4AEA5]"
              }`}
            >
              <Icon size={22} />

              <span className="text-[10px] font-semibold">
                {item.label}
              </span>
            </button>
          );
        })}

      </nav>

    </div>
  );
}
