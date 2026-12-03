
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Gift,
  Coins,
  Lock,
  Check,
  Clock,
  Trophy,
  Sparkles,
  Play,
  Lightbulb,
  Loader2,
  PartyPopper,
} from "lucide-react";

import { api } from "@/lib/api";

type SpecialGiftStatus = "locked" | "waiting" | "ready" | "claimed";

type SpecialGift = {
  id: string;
  status: SpecialGiftStatus;
  unlockAt: number;
  unlockedAt: string | null;
  readyAt: string | null;
  claimed: boolean;
  minReward: number;
  maxReward: number;
};

type GiftItem = {
  id: string;
  name: string;
  icon: string;
  unlockAt: number;
  minReward: number;
  maxReward: number;
};

const GIFTS: GiftItem[] = [
  {
    id: "free",
    name: "FREE GIFT",
    icon: "🎁",
    unlockAt: 0,
    minReward: 70,
    maxReward: 100,
  },
  {
    id: "silver",
    name: "SILVER",
    icon: "🥈",
    unlockAt: 500,
    minReward: 150,
    maxReward: 250,
  },
  {
    id: "gold",
    name: "GOLD",
    icon: "🥇",
    unlockAt: 2500,
    minReward: 300,
    maxReward: 500,
  },
  {
    id: "diamond",
    name: "DIAMOND",
    icon: "💎",
    unlockAt: 10000,
    minReward: 600,
    maxReward: 900,
  },
  {
    id: "royal",
    name: "ROYAL",
    icon: "👑",
    unlockAt: 50000,
    minReward: 1000,
    maxReward: 1500,
  },
  {
    id: "legendary",
    name: "LEGENDARY",
    icon: "🔥",
    unlockAt: 250000,
    minReward: 2000,
    maxReward: 3000,
  },
];

const formatNumber = (value: number) =>
  Number(value || 0).toLocaleString("en-US");

const formatTime = (milliseconds: number) => {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
    2,
    "0"
  )}:${String(seconds).padStart(2, "0")}`;
};

export default function GiftsPage() {
  const router = useRouter();

  const [totalWon, setTotalWon] = useState(0);
  const [chips, setChips] = useState(0);
  const [specialGifts, setSpecialGifts] = useState<SpecialGift[]>([]);
  const [nextClaimAt, setNextClaimAt] = useState<string | null>(null);
  const [available, setAvailable] = useState(false);

  const [remaining, setRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );

  // --------------------------------------------------
  // USER DATA
  // --------------------------------------------------

  const updateLocalUser = useCallback((newChips: number) => {
    setChips(newChips);

    try {
      const storedUser = localStorage.getItem("user");

      if (!storedUser) return;

      const user = JSON.parse(storedUser);

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...user,
          chips: newChips,
        })
      );
    } catch (error) {
      console.error("USER UPDATE ERROR:", error);
    }
  }, []);

  // --------------------------------------------------
  // LOAD GIFTS
  // --------------------------------------------------

  const loadGift = useCallback(async () => {
    try {
      const response = await api.get("/auth/gift");
      const data = response.data;

      setTotalWon(Number(data.totalWon || 0));

      const serverAvailable = !!data.freeGift?.available;
      const serverNextClaimAt = data.freeGift?.nextClaimAt || null;

      setAvailable(serverAvailable);
      setNextClaimAt(serverNextClaimAt);
      setSpecialGifts(data.specialGifts || []);

      if (!serverNextClaimAt) {
        setRemaining(0);
        setAvailable(true);
      }
    } catch (error: any) {
      console.error(
        "GIFT ERROR:",
        error?.response?.data || error?.message
      );

      setMessage(
        error?.response?.data?.message || "Could not load rewards."
      );
      setMessageType("error");
    }
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);
        setChips(Number(user?.chips || 0));
      } catch {
        setChips(0);
      }
    }

    const initialize = async () => {
      setLoading(true);
      await loadGift();
      setLoading(false);
    };

    initialize();
  }, [loadGift]);

  // --------------------------------------------------
  // FREE GIFT TIMER
  // --------------------------------------------------

  useEffect(() => {
    if (!nextClaimAt) {
      setRemaining(0);
      setAvailable(true);
      return;
    }

    const updateTimer = () => {
      const end = new Date(nextClaimAt).getTime();
      const diff = Math.max(0, end - Date.now());

      setRemaining(diff);
      setAvailable(diff <= 0);
    };

    updateTimer();

    const interval = window.setInterval(updateTimer, 1000);

    return () => window.clearInterval(interval);
  }, [nextClaimAt]);

  // --------------------------------------------------
  // WATCH AD
  // --------------------------------------------------

  const handleWatchAd = () => {
    if (!available || claiming) return;

    setMessage(
      "Video ads are temporarily disabled. They will be enabled after the next app build."
    );
    setMessageType("success");
  };

  // --------------------------------------------------
  // CLAIM SPECIAL GIFT
  // --------------------------------------------------

  const claimSpecialGift = async (giftId: string) => {
    if (claiming) return;

    setClaiming(true);
    setMessage("");

    try {
      const response = await api.post("/auth/gift/claim", {
        gift: giftId,
      });

      const { reward, chips: newChips } = response.data;

      if (typeof newChips === "number") {
        updateLocalUser(newChips);
      }

      setMessage(`Congratulations! You won ${formatNumber(reward)} chips!`);
      setMessageType("success");

      await loadGift();
    } catch (error: any) {
      console.error(
        "SPECIAL GIFT ERROR:",
        error?.response?.data || error?.message
      );

      setMessage(
        error?.response?.data?.message || "Could not open gift."
      );
      setMessageType("error");

      await loadGift();
    } finally {
      setClaiming(false);
    }
  };

  // --------------------------------------------------
  // PROGRESS
  // --------------------------------------------------

  const nextGift = useMemo(
    () =>
      GIFTS.find(
        (gift) => gift.id !== "free" && totalWon < gift.unlockAt
      ),
    [totalWon]
  );

  const progress = nextGift
    ? Math.min(totalWon / nextGift.unlockAt, 1)
    : 1;

  const progressPercent = Math.round(progress * 100);

  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#0A0C10]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-[#E6B72B]" />
          <p className="text-xs font-bold tracking-[3px] text-gray-500">
            LOADING REWARDS
          </p>
        </div>
      </main>
    );
  }

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <main className="min-h-screen bg-[#0A0C10] text-white">
      <div className="mx-auto max-w-[1250px] px-4 pb-16 sm:px-6 lg:px-8">

        {/* HEADER */}

        <header className="flex h-[82px] items-center justify-between border-b border-white/[0.05]">
          <button
            onClick={() => router.back()}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#171A20] text-gray-300 transition hover:border-[#E6B72B]/50 hover:text-[#E6B72B]"
            aria-label="Go back"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="text-center">
            <h1 className="text-xl font-black tracking-[3px]">
              REWARDS
            </h1>
            <p className="mt-1 text-[9px] font-bold tracking-[3px] text-gray-500">
              DAILY GIFTS
            </p>
          </div>

          <div className="flex h-10 items-center gap-2 rounded-full border border-[#E6B72B]/20 bg-[#171A20] px-3">
            <Coins size={16} className="text-[#E6B72B]" />
            <span className="text-sm font-black text-[#E6B72B]">
              {formatNumber(chips)}
            </span>
          </div>
        </header>

        {/* HERO */}

        <section className="relative mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#151820] px-5 py-7 text-center">
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E6B72B]/[0.07] blur-3xl" />

          <div className="relative">
            <div className="mb-2 text-4xl">🎁</div>

            <h2 className="text-lg font-black tracking-[2px] text-[#E6B72B]">
              DAILY REWARDS
            </h2>

            <p className="mt-2 text-xs text-gray-500">
              Play more. Win more. Unlock better gifts.
            </p>
          </div>
        </section>

        {/* MESSAGE */}

        {message && (
          <div
            className={`mt-4 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
              messageType === "success"
                ? "border-[#4CFF9B]/20 bg-[#4CFF9B]/[0.06] text-[#4CFF9B]"
                : "border-red-500/20 bg-red-500/[0.06] text-red-400"
            }`}
          >
            {messageType === "success" ? (
              <Sparkles size={17} className="shrink-0" />
            ) : (
              <span className="shrink-0">!</span>
            )}

            <p>{message}</p>

            <button
              onClick={() => setMessage("")}
              className="ml-auto text-lg opacity-60 hover:opacity-100"
              aria-label="Dismiss message"
            >
              ×
            </button>
          </div>
        )}

        {/* FREE GIFT */}

        <section className="mt-5 overflow-hidden rounded-[22px] border border-[#E6B72B]/30 bg-[#181B22] p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[9px] font-black tracking-[2px] text-gray-500">
                DAILY REWARD
              </p>
              <h2 className="mt-1 text-xl font-black">FREE GIFT</h2>
            </div>

            <div className="rounded-xl border border-[#E6B72B]/25 bg-[#E6B72B]/10 px-3 py-2 text-xs font-black text-[#E6B72B]">
              +70–100 🪙
            </div>
          </div>

          <div className="flex flex-col items-center py-5">
            <div className="flex h-28 w-28 items-center justify-center rounded-full border border-[#E6B72B]/25 bg-[#20242D] shadow-[0_0_45px_rgba(230,183,43,0.07)]">
              <span className="text-6xl">🎁</span>
            </div>

            {available ? (
              <div className="mt-5 text-center">
                <h3 className="text-sm font-black text-[#4CFF9B]">
                  🎉 YOUR GIFT IS READY!
                </h3>
                <p className="mt-2 text-xs text-gray-500">
                  Rewarded videos will be available soon.
                </p>
              </div>
            ) : (
              <div className="mt-5 text-center">
                <p className="text-[9px] font-black tracking-[3px] text-gray-500">
                  NEXT GIFT IN
                </p>
                <p className="mt-1 font-mono text-3xl font-black tracking-wider">
                  {formatTime(remaining)}
                </p>
              </div>
            )}
          </div>

          <button
            disabled={!available || claiming}
            onClick={handleWatchAd}
            className={`flex h-12 w-full items-center justify-center gap-2 rounded-xl text-xs font-black tracking-[1px] transition ${
              available && !claiming
                ? "bg-[#E6B72B] text-[#111] hover:bg-[#F4CA4C]"
                : "cursor-not-allowed bg-[#34373D] text-gray-400"
            }`}
          >
            <Play size={14} fill="currentColor" />
            {available ? "ADS COMING SOON" : "WAIT FOR NEXT GIFT"}
          </button>

          <p className="mt-3 text-center text-[10px] text-gray-600">
            Rewarded videos will be enabled after the next app build.
          </p>
        </section>

        {/* PROGRESS */}

        <section className="mt-5 rounded-[20px] border border-white/[0.07] bg-[#15181F] p-5 sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[9px] font-black tracking-[2px] text-gray-500">
                YOUR PROGRESS
              </p>
              <h2 className="mt-1 text-lg font-black">
                Unlock Better Gifts
              </h2>
            </div>

            <span className="text-2xl font-black text-[#E6B72B]">
              {progressPercent}%
            </span>
          </div>

          {nextGift ? (
            <>
              <div className="mt-5 flex items-baseline gap-2">
                <span className="text-2xl font-black">
                  {formatNumber(totalWon)}
                </span>
                <span className="text-xs font-bold text-gray-500">
                  / {formatNumber(nextGift.unlockAt)}
                </span>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#292D35]">
                <div
                  className="h-full rounded-full bg-[#E6B72B] transition-all duration-700"
                  style={{
                    width: `${Math.max(progressPercent, 2)}%`,
                  }}
                />
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#1D2028] p-3">
                <span className="text-2xl">{nextGift.icon}</span>

                <span className="flex-1 text-xs font-bold text-gray-300">
                  {nextGift.name} is next
                </span>

                <span className="text-xs font-black text-[#E6B72B]">
                  +{formatNumber(nextGift.minReward)}–
                  {formatNumber(nextGift.maxReward)}
                </span>
              </div>
            </>
          ) : (
            <div className="mt-6 flex items-center justify-center gap-2 text-sm font-black text-[#4CFF9B]">
              <Trophy size={20} />
              ALL GIFTS UNLOCKED
            </div>
          )}
        </section>

        {/* GIFT COLLECTION */}

        <section className="mt-7">
          <div className="mb-4">
            <p className="text-[9px] font-black tracking-[2px] text-gray-500">
              GIFT COLLECTION
            </p>
            <h2 className="mt-1 text-lg font-black">
              Unlock & Collect
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {GIFTS.slice(1).map((gift) => {
              const backendGift = specialGifts.find(
                (item) => item.id === gift.id
              );

              const status = backendGift?.status || "locked";
              const unlocked = status !== "locked";
              const ready = status === "ready";
              const claimed = status === "claimed";
              const waiting = status === "waiting";

              const distance = Math.max(
                gift.unlockAt - totalWon,
                0
              );

              return (
                <button
                  key={gift.id}
                  disabled={!ready || claiming}
                  onClick={() => claimSpecialGift(gift.id)}
                  className={`relative flex min-h-[260px] flex-col rounded-[20px] border p-4 text-left transition duration-200 ${
                    ready
                      ? "border-[#4CFF9B]/50 bg-[#171D1D] hover:-translate-y-1 hover:border-[#4CFF9B]"
                      : unlocked
                      ? "border-[#E6B72B]/30 bg-[#17191F]"
                      : "border-white/[0.07] bg-[#15181F]"
                  } ${claimed ? "opacity-60" : ""} ${
                    !ready ? "cursor-default" : "cursor-pointer"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={`text-[10px] font-black tracking-wider ${
                        unlocked ? "text-[#E6B72B]" : "text-gray-500"
                      }`}
                    >
                      {gift.name}
                    </span>

                    <span
                      className={`h-2 w-2 rounded-full ${
                        ready
                          ? "bg-[#4CFF9B]"
                          : unlocked
                          ? "bg-[#E6B72B]"
                          : "bg-gray-600"
                      }`}
                    />
                  </div>

                  <div
                    className={`mx-auto mt-5 flex h-20 w-20 items-center justify-center rounded-full ${
                      unlocked
                        ? "border border-[#E6B72B]/20 bg-[#25231C]"
                        : "bg-[#1D2027]"
                    }`}
                  >
                    {claimed ? (
                      <Check size={38} className="text-[#858B97]" />
                    ) : unlocked ? (
                      <span className="text-4xl">{gift.icon}</span>
                    ) : (
                      <Lock size={30} className="text-gray-600" />
                    )}
                  </div>

                  <div className="mt-4 text-center">
                    <p className="text-lg font-black">
                      {formatNumber(gift.minReward)} –{" "}
                      {formatNumber(gift.maxReward)}
                    </p>
                    <p className="mt-1 text-[8px] font-black tracking-[2px] text-gray-500">
                      CHIPS
                    </p>
                  </div>

                  <div className="mt-auto pt-3">
                    {claimed ? (
                      <div className="rounded-lg border border-gray-500/20 bg-gray-500/10 py-2 text-center text-[9px] font-black text-gray-400">
                        ✓ CLAIMED
                      </div>
                    ) : ready ? (
                      <div className="rounded-lg border border-[#4CFF9B]/30 bg-[#4CFF9B]/10 py-2 text-center text-[9px] font-black text-[#4CFF9B]">
                        {claiming ? (
                          <Loader2
                            size={13}
                            className="mx-auto animate-spin"
                          />
                        ) : (
                          "🎁 TAP TO COLLECT"
                        )}
                      </div>
                    ) : waiting ? (
                      <div className="rounded-lg border border-[#E6B72B]/20 bg-[#E6B72B]/10 py-2 text-center text-[9px] font-black text-[#E6B72B]">
                        <span className="inline-flex items-center gap-1">
                          <Clock size={11} />
                          WAITING
                        </span>
                      </div>
                    ) : (
                      <div className="text-center">
                        <p className="text-[8px] font-black tracking-wider text-gray-600">
                          UNLOCK AT
                        </p>
                        <p className="mt-1 text-xs font-black text-gray-400">
                          {formatNumber(gift.unlockAt)}
                        </p>
                        <p className="mt-1 text-[9px] text-gray-600">
                          {formatNumber(distance)} chips remaining
                        </p>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* INFO */}

        <section className="mt-7 flex gap-4 rounded-2xl border border-white/[0.06] bg-[#12151B] p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6B72B]/10 text-[#E6B72B]">
            <Lightbulb size={21} />
          </div>

          <div>
            <h3 className="text-xs font-black tracking-wider text-gray-300">
              HOW IT WORKS
            </h3>
            <p className="mt-2 text-xs leading-6 text-gray-500">
              Win chips in poker games to unlock exclusive rewards.
              Rewarded videos will be enabled in a future app build.
            </p>
          </div>
        </section>

      </div>
    </main>
  );
}
