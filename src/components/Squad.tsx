
"use client";

import { useEffect, useState } from "react";

import {
  Users,
  Plus,
  Copy,
  LogOut,
  UserPlus,
  CheckCircle2,
  Loader2,
  Trophy,
} from "lucide-react";

import {
  onAuthStateChanged,
  signInAnonymously,
} from "firebase/auth";

import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  onSnapshot,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";

import { auth, db } from "@/lib/firebase";

type WorkoutRecord = {
  date: string;
  minutes: number;
};

type SquadProps = {
  name: string;
  history: WorkoutRecord[];
};

type Member = {
  id: string;
  name: string;
  completedDates: string[];
};

function generateCode() {
  const bytes = crypto.getRandomValues(
    new Uint8Array(12)
  );

  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");
  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function Squad({
  name,
  history,
}: SquadProps) {
  const [uid, setUid] = useState("");
  const [squadCode, setSquadCode] = useState("");
  const [squadName, setSquadName] = useState("");
  const [newName, setNewName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const completedDates = Array.from(
    new Set(history.map((item) => item.date))
  ).sort().slice(-366);

  const datesKey = JSON.stringify(completedDates);

  // Automatically authenticate the guest.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        try {
          if (user) {
            setUid(user.uid);

            const savedCode = localStorage.getItem(
              `rep-squad-${user.uid}`
            );

            if (savedCode) {
              const membership = await getDoc(
                doc(
                  db,
                  "squads",
                  savedCode,
                  "members",
                  user.uid
                )
              );

              if (membership.exists()) {
                setSquadCode(savedCode);
              } else {
                localStorage.removeItem(
                  `rep-squad-${user.uid}`
                );
              }
            }

            setLoading(false);
          } else {
            await signInAnonymously(auth);
          }
        } catch (err) {
          console.error(err);
          setError("Unable to connect to Firebase.");
          setLoading(false);
        }
      }
    );

    return () => unsubscribe();
  }, []);

  // Listen for live squad updates.
  useEffect(() => {
    if (!squadCode || !uid) return;

    const stopSquad = onSnapshot(
      doc(db, "squads", squadCode),
      (snapshot) => {
        if (snapshot.exists()) {
          setSquadName(snapshot.data().name);
        }
      },
      (err) => {
        console.error(err);
        setError("Unable to load squad.");
      }
    );

    const stopMembers = onSnapshot(
      collection(
        db,
        "squads",
        squadCode,
        "members"
      ),
      (snapshot) => {
        const list = snapshot.docs.map(
          (item) => ({
            id: item.id,
            name: item.data().name,
            completedDates:
              item.data().completedDates || [],
          })
        );

        setMembers(list);
      },
      (err) => {
        console.error(err);
        setError("Unable to load squad members.");
      }
    );

    return () => {
      stopSquad();
      stopMembers();
    };
  }, [squadCode, uid]);

  // Synchronize workout progress.
  useEffect(() => {
    if (!uid || !squadCode) return;

    const memberRef = doc(
      db,
      "squads",
      squadCode,
      "members",
      uid
    );

    async function syncProgress() {
      try {
        const snapshot = await getDoc(memberRef);

        if (!snapshot.exists()) return;

        const previous =
          snapshot.data().completedDates || [];

        const merged = Array.from(
          new Set<string>([
            ...previous,
            ...JSON.parse(datesKey),
          ])
        ).sort().slice(-366);

        await setDoc(memberRef, {
          name: name.trim().slice(0, 50),
          completedDates: merged,
        });
      } catch (err) {
        console.error(err);
        setError("Could not sync workout progress.");
      }
    }

    void syncProgress();
  }, [uid, squadCode, name, datesKey]);

  async function createSquad() {
    if (!uid || !newName.trim() || busy) return;

    setBusy(true);
    setError("");

    try {
      const code = generateCode();

      const squadRef = doc(db, "squads", code);

      await setDoc(squadRef, {
        name: newName.trim().slice(0, 50),
        createdBy: uid,
        createdAt: serverTimestamp(),
      });

      await setDoc(
        doc(db, "squads", code, "members", uid),
        {
          name: name.trim().slice(0, 50),
          completedDates,
        }
      );

      localStorage.setItem(
        `rep-squad-${uid}`,
        code
      );

      setSquadCode(code);
      setNewName("");
    } catch (err) {
      console.error(err);
      setError("Could not create squad. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function joinSquad() {
    if (!uid || !joinCode.trim() || busy) return;

    setBusy(true);
    setError("");

    try {
      const code = joinCode
        .trim()
        .replace(/\s/g, "")
        .toUpperCase();

      if (!/^[A-F0-9]{24}$/.test(code)) {
        setError("Enter a valid invite code.");
        return;
      }

      const squadSnapshot = await getDoc(
        doc(db, "squads", code)
      );

      if (!squadSnapshot.exists()) {
        setError("Squad not found. Check the code.");
        return;
      }

      const memberRef = doc(
        db,
        "squads",
        code,
        "members",
        uid
      );

      const existing = await getDoc(memberRef);

      const previous = existing.exists()
        ? existing.data().completedDates || []
        : [];

      const merged = Array.from(
        new Set<string>([
          ...previous,
          ...completedDates,
        ])
      ).sort().slice(-366);

      await setDoc(memberRef, {
        name: name.trim().slice(0, 50),
        completedDates: merged,
      });

      localStorage.setItem(
        `rep-squad-${uid}`,
        code
      );

      setSquadCode(code);
      setJoinCode("");
    } catch (err) {
      console.error(err);
      setError("Could not join squad. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(squadCode);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Copy the invite code manually.");
    }
  }

  async function leaveSquad() {
    if (!uid || !squadCode || busy) return;

    if (!window.confirm("Leave this squad?")) return;

    setBusy(true);
    setError("");

    try {
      await deleteDoc(
        doc(
          db,
          "squads",
          squadCode,
          "members",
          uid
        )
      );

      localStorage.removeItem(`rep-squad-${uid}`);

      setSquadCode("");
      setSquadName("");
      setMembers([]);
    } catch (err) {
      console.error(err);
      setError("Could not leave squad.");
    } finally {
      setBusy(false);
    }
  }

  const weekDates = Array.from(
    { length: 7 },
    (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return dateKey(date);
    }
  );

  function weeklyWorkouts(member: Member) {
    return member.completedDates.filter(
      (date) => weekDates.includes(date)
    ).length;
  }

  const totalWorkouts = members.reduce(
    (sum, member) => sum + weeklyWorkouts(member),
    0
  );

  const target = members.length * 3;

  const progress = target
    ? Math.min(
        100,
        Math.round((totalWorkouts / target) * 100)
      )
    : 0;

  if (loading) {
    return (
      <div className="fitness-card text-center">
        <Loader2
          className="mx-auto mb-3 animate-spin text-[#B7FF00]"
          size={32}
        />
        <p>Connecting your squad...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-3xl font-extrabold">
          Your Squad
        </h2>

        <p className="mt-2 text-sm text-[#A4AEA5]">
          Small steps. Stronger together.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {!squadCode ? (
        <>
          <div className="fitness-card text-center">
            <Users
              size={48}
              className="mx-auto mb-4 text-[#B7FF00]"
            />

            <h3 className="text-xl font-bold">
              Better Together
            </h3>

            <p className="mt-2 text-sm text-[#A4AEA5]">
              Build healthy habits with friends.
              No competition. No pressure.
              Just shared progress.
            </p>
          </div>

          <div className="fitness-card space-y-4">
            <h3 className="flex items-center gap-2 font-bold">
              <Plus size={20} className="text-[#B7FF00]" />
              Create a Squad
            </h3>

            <input
              className="input-field"
              placeholder="Enter squad name"
              value={newName}
              maxLength={50}
              onChange={(e) =>
                setNewName(e.target.value)
              }
            />

            <button
              className="primary-button w-full"
              disabled={
                !newName.trim() || busy || !uid
              }
              onClick={createSquad}
            >
              {busy ? "Please wait..." : "Create Squad"}
            </button>
          </div>

          <div className="fitness-card space-y-4">
            <h3 className="flex items-center gap-2 font-bold">
              <UserPlus
                size={20}
                className="text-[#B7FF00]"
              />
              Join a Friend
            </h3>

            <input
              className="input-field uppercase"
              placeholder="Enter invite code"
              value={joinCode}
              maxLength={30}
              onChange={(e) =>
                setJoinCode(e.target.value)
              }
            />

            <button
              className="secondary-button w-full"
              disabled={
                !joinCode.trim() || busy || !uid
              }
              onClick={joinSquad}
            >
              Join Squad
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="fitness-card">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-[#B7FF00]/10 p-3">
                <Users
                  size={28}
                  className="text-[#B7FF00]"
                />
              </div>

              <div>
                <h3 className="text-xl font-bold">
                  {squadName}
                </h3>

                <p className="text-sm text-[#A4AEA5]">
                  {members.length} squad members
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-black/30 p-4">
              <p className="mb-2 text-xs text-[#A4AEA5]">
                INVITE CODE
              </p>

              <p className="break-all font-mono text-sm font-bold text-[#B7FF00]">
                {squadCode}
              </p>

              <button
                className="secondary-button mt-3 flex w-full items-center justify-center gap-2"
                onClick={copyCode}
              >
                {copied ? (
                  <CheckCircle2 size={17} />
                ) : (
                  <Copy size={17} />
                )}

                {copied ? "Copied!" : "Copy Invite Code"}
              </button>
            </div>
          </div>

          <div className="fitness-card space-y-4">
            <div className="flex items-center gap-2">
              <Trophy
                size={22}
                className="text-[#B7FF00]"
              />

              <h3 className="font-bold">
                Squad Challenge
              </h3>
            </div>

            <p className="text-sm text-[#A4AEA5]">
              Aim for three movement sessions per
              member over seven days.
            </p>

            <div className="flex items-end justify-between">
              <p className="text-3xl font-extrabold text-[#B7FF00]">
                {totalWorkouts}
                <span className="text-lg text-[#A4AEA5]">
                  /{target}
                </span>
              </p>

              <p className="text-sm">
                {progress}%
              </p>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-[#B7FF00] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="text-xs text-[#A4AEA5]">
              Every completed session helps your squad.
            </p>
          </div>

          <div className="fitness-card space-y-4">
            <h3 className="font-bold">
              Squad Members
            </h3>

            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B7FF00]/10 font-bold text-[#B7FF00]">
                    {member.name
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate font-semibold">
                      {member.name}
                      {member.id === uid && " (You)"}
                    </p>

                    <p className="text-xs text-[#A4AEA5]">
                      {weeklyWorkouts(member)} sessions
                    </p>
                  </div>
                </div>

                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className={`h-2.5 w-2.5 rounded-full ${
                        i < weeklyWorkouts(member)
                          ? "bg-[#B7FF00]"
                          : "bg-white/10"
                      }`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button
            className="secondary-button flex w-full items-center justify-center gap-2"
            disabled={busy}
            onClick={leaveSquad}
          >
            <LogOut size={17} />
            Leave Squad
          </button>
        </>
      )}
    </div>
  );
}
