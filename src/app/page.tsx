
"use client";

import { useState, useEffect } from "react";
import {
  Dumbbell,
  ArrowRight,
  Users,
  Sparkles,
  Heart,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import Dashboard from "@/components/Dashboard";

export default function Home() {
  const [screen, setScreen] = useState("welcome");
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [duration, setDuration] = useState(10);
  useEffect(() => {
  try {
    const saved = localStorage.getItem("rep-profile");

    if (saved) {
      const profile = JSON.parse(saved);

      setName(profile.name);
      setGoal(profile.goal);
      setDuration(profile.duration);
      setScreen("home");
    }
  } catch {
    localStorage.removeItem("rep-profile");
  }
}, []);

function saveProfile() {
  localStorage.setItem(
    "rep-profile",
    JSON.stringify({
      name: name.trim(),
      goal,
      duration,
    })
  );

  setScreen("home");
}

  const goals = [
    "Build a fitness habit",
    "Become more active",
    "Improve my strength",
    "Stay consistent with friends",
  ];

  return (
    <main className="mobile-container p-6">

      {/* Welcome Screen */}
      {screen === "welcome" && (
        <div className="flex min-h-[calc(100dvh-48px)] flex-col">

          <header className="flex items-center gap-3">
            <div className="rounded-xl bg-[#B7FF00] p-3">
              <Dumbbell size={25} color="#101800" />
            </div>

            <h1 className="text-xl font-extrabold">
              RepTogether
            </h1>
          </header>

          <div className="flex flex-1 flex-col justify-center py-8">

            <div className="relative mx-auto mb-10 flex h-56 w-56 items-center justify-center rounded-full border border-[#263C18] bg-[#101A10]">

              <div className="absolute h-44 w-44 rounded-full border border-dashed border-[#3D551E]" />

              <Dumbbell
                size={105}
                strokeWidth={1.7}
                className="-rotate-12 text-[#B7FF00]"
              />

              <Sparkles
                size={24}
                className="absolute right-5 top-5 text-[#B7FF00]"
              />
            </div>

            <p className="mb-3 text-xs font-bold tracking-widest text-[#B7FF00]">
              YOUR FITNESS JOURNEY STARTS HERE
            </p>

            <h2 className="text-4xl font-extrabold leading-tight">
              Small steps.
              <br />
              <span className="text-[#B7FF00]">
                Stronger together.
              </span>
            </h2>

            <p className="mt-4 text-sm leading-7 text-[#A4AEA5]">
              Build healthy habits with friends, celebrate
              small wins, and move forward at your own pace.
            </p>

            <div className="fitness-card mt-6 flex items-center gap-4">
              <Users size={30} className="text-[#B7FF00]" />

              <div>
                <h3 className="font-bold">
                  Better with friends
                </h3>

                <p className="mt-1 text-xs text-[#A4AEA5]">
                  No pressure. Just progress.
                </p>
              </div>
            </div>

          </div>

          <button
            className="primary-button flex items-center justify-center gap-2"
            onClick={() => setScreen("onboarding")}
          >
            Get Started
            <ArrowRight size={20} />
          </button>

          <p className="mt-4 text-center text-xs text-[#A4AEA5]">
            No sign-up required
          </p>

          <p className="mt-3 text-center text-xs text-[#A4AEA5]">
            Every rep moves you forward.
          </p>

        </div>
      )}

      {/* Onboarding Screen */}
      {screen === "onboarding" && (
        <div>

          <button
            onClick={() => setScreen("welcome")}
            className="mb-8 flex items-center gap-2 text-[#A4AEA5]"
          >
            <ArrowLeft size={20} />
            Back
          </button>

          <p className="text-xs font-bold tracking-widest text-[#B7FF00]">
            LET&apos;S GET TO KNOW YOU
          </p>

          <h2 className="mt-3 text-3xl font-extrabold">
            Your journey, your pace.
          </h2>

          <p className="mt-3 text-sm text-[#A4AEA5]">
            Start small. We will grow together.
          </p>

          <div className="mt-8">

            <label
              htmlFor="name"
              className="mb-3 block font-bold"
            >
              What should we call you?
            </label>

            <input
              id="name"
              className="input-field"
              placeholder="Enter your name"
              value={name}
              maxLength={30}
              onChange={(e) => setName(e.target.value)}
            />

          </div>

          <h3 className="mb-3 mt-8 font-bold">
            What is your fitness goal?
          </h3>

          <div className="space-y-3">
            {goals.map((item) => (
              <button
                key={item}
                onClick={() => setGoal(item)}
                className={`fitness-card flex w-full items-center justify-between text-left text-sm ${
                  goal === item
                    ? "!border-[#B7FF00] text-[#B7FF00]"
                    : ""
                }`}
              >
                {item}

                {goal === item && (
                  <CheckCircle2 size={20} />
                )}
              </button>
            ))}
          </div>

          <h3 className="mb-3 mt-8 font-bold">
            Daily workout time
          </h3>

          <div className="grid grid-cols-3 gap-3">
            {[5, 10, 15].map((time) => (
              <button
                key={time}
                onClick={() => setDuration(time)}
                className={`rounded-xl border p-4 text-sm font-bold ${
                  duration === time
                    ? "border-[#B7FF00] bg-[#B7FF00] text-[#101800]"
                    : "border-[#263126] bg-[#0E1410]"
                }`}
              >
                {time} min
              </button>
            ))}
          </div>

          <button
            disabled={!name.trim() || !goal}
            onClick={saveProfile}
            className="primary-button mt-8 flex items-center justify-center gap-2"
          >
            Start My Journey
            <ArrowRight size={20} />
          </button>

        </div>
      )}

      {/* Home Dashboard */}
      {screen === "home" && (
          <Dashboard
            name={name.trim()}
            goal={goal}
            duration={duration}
            onEdit={() => setScreen("onboarding")}
          />
        )}
    </main>
  );
}
