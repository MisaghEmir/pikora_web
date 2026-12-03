
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Settings,
  LogOut,
  Trophy,
  Crown,
  Coins,
  UserRound,
  BarChart3,
  Medal,
  ShieldCheck,
  Loader2,
  RefreshCw,
  ChevronRight,
} from "lucide-react";

import { api } from "@/lib/api";
import { avatarImages } from "@/utils/assets";

type Page = "stats" | "leaderboard" | "league";

type User = {
  _id?: string;
  id?: string;
  username?: string;
  chips?: number;
  avatar?: string;
};

type RankingUser = {
  rank: number;
  id: string;
  username: string;
  chips: number;
  avatar?: string;
};

const tabs: {
  id: Page;
  label: string;
  icon: typeof BarChart3;
}[] = [
  { id: "stats", label: "Your Stats", icon: BarChart3 },
  { id: "leaderboard", label: "Leaderboard", icon: Trophy },
  { id: "league", label: "League", icon: Medal },
];

function getAvatar(key?: string) {
  if (!key) return "/images/avatars/user.png";

  const source = (avatarImages as Record<string, any>)[key];

  if (typeof source === "string") return source;
  if (source?.src) return source.src;

  return "/images/avatars/user.png";
}

function formatChips(value?: number) {
  return Number(value ?? 0).toLocaleString("en-US");
}

export default function ProfilePage() {
  const router = useRouter();

  const [page, setPage] = useState<Page>("stats");
  const [user, setUser] = useState<User | null>(null);
  const [ranking, setRanking] = useState<RankingUser[]>([]);
  const [rankingLoading, setRankingLoading] = useState(false);
  const [rankingError, setRankingError] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        router.replace("/login");
        return;
      }

      setUser(JSON.parse(storedUser));
    } catch {
      localStorage.removeItem("user");
      router.replace("/login");
    }
  }, [router]);

  const loadRanking = useCallback(async () => {
    try {
      setRankingLoading(true);
      setRankingError(false);

      const response = await api.get("/auth/ranking/chips");

      if (
        response.data?.success &&
        Array.isArray(response.data?.ranking)
      ) {
        setRanking(response.data.ranking);
      } else {
        setRanking([]);
      }
    } catch (error) {
      console.error("RANKING ERROR:", error);
      setRankingError(true);
      setRanking([]);
    } finally {
      setRankingLoading(false);
    }
  }, []);

  useEffect(() => {
    if (page === "leaderboard") {
      loadRanking();
    }
  }, [page, loadRanking]);

  const logout = async () => {
    try {
      setLoggingOut(true);

      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("accessToken");

      router.replace("/login");
    } finally {
      setLoggingOut(false);
    }
  };

  const isMe = (item: RankingUser) => {
    const currentId = user?._id ?? user?.id;
    return String(item.id) === String(currentId);
  };

  if (!user) {
    return (
      <main className="min-h-screen bg-[#0c1010] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#d6b56d] animate-spin" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0c1010] text-white">
      <div className="max-w-[1500px] min-h-screen mx-auto flex flex-col lg:flex-row">

        {/* SIDEBAR */}
        <aside className="w-full lg:w-[310px] lg:min-h-screen bg-[#141918] border-b lg:border-b-0 lg:border-r border-white/[0.07] p-5 lg:p-7 flex flex-col">

          {/* HEADER */}
          <div className="flex items-center justify-between mb-8">
            <button
              onClick={() => router.back()}
              className="w-10 h-10 rounded-xl border border-white/10 bg-white/[0.04] flex items-center justify-center hover:bg-white/10 transition"
              aria-label="Go back"
            >
              <ArrowLeft size={19} />
            </button>

            <div className="flex-1 ml-4">
              <p className="text-[10px] tracking-[3px] text-[#d6b56d] font-bold">
                PIKORA CLUB
              </p>
              <h1 className="text-xl font-black mt-1">My Profile</h1>
            </div>

            <button
              onClick={() => router.push("/settings")}
              className="w-10 h-10 rounded-xl border border-[#d6b56d]/20 bg-[#d6b56d]/10 text-[#d6b56d] flex items-center justify-center hover:bg-[#d6b56d]/20 transition"
              aria-label="Settings"
            >
              <Settings size={19} />
            </button>
          </div>

          {/* USER CARD */}
          <div className="rounded-2xl border border-[#d6b56d]/25 bg-gradient-to-br from-[#25271f] to-[#191d1b] p-5 mb-7">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push("/avatar")}
                className="relative w-[68px] h-[68px] shrink-0 rounded-full border-[3px] border-[#d6b56d] overflow-hidden bg-[#29251d] shadow-[0_0_22px_rgba(214,181,109,0.2)]"
                aria-label="Change avatar"
              >
                <Image
                  src={getAvatar(user.avatar)}
                  alt="Player avatar"
                  fill
                  sizes="68px"
                  className="object-cover"
                />
              </button>

              <div className="min-w-0">
                <p className="text-[10px] tracking-[2px] text-[#d6b56d] font-bold mb-1">
                  PLAYER ACCOUNT
                </p>
                <h2 className="text-lg font-extrabold truncate">
                  {user.username || "Player"}
                </h2>
                <p className="text-xs text-white/40 mt-1">
                  Member of PIKORA
                </p>
              </div>
            </div>

            <div className="h-px bg-white/10 my-5" />

            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] tracking-[1.5px] text-white/40 font-bold">
                  CHIP BALANCE
                </p>
                <p className="text-2xl font-black text-[#f2d18a] mt-1">
                  {formatChips(user.chips)}
                </p>
              </div>

              <div className="w-11 h-11 rounded-xl bg-[#d6b56d]/10 text-[#d6b56d] flex items-center justify-center">
                <Coins size={24} />
              </div>
            </div>
          </div>

          {/* NAVIGATION */}
          <div>
            <p className="text-[10px] tracking-[2px] text-white/30 font-bold mb-3 px-1">
              ACCOUNT MENU
            </p>

            <nav className="grid grid-cols-3 lg:grid-cols-1 gap-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = page === tab.id;

                return (
                  <button
                    key={tab.id}
                    onClick={() => setPage(tab.id)}
                    className={`flex flex-col lg:flex-row items-center gap-2 lg:gap-3 px-3 py-3 rounded-xl border transition ${
                      active
                        ? "bg-[#d6b56d]/10 border-[#d6b56d]/30 text-[#e8c77e]"
                        : "bg-white/[0.02] border-transparent text-white/50 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <Icon size={19} />
                    <span className="text-[10px] lg:text-sm font-bold tracking-wide">
                      {tab.label}
                    </span>
                    {active && (
                      <ChevronRight className="hidden lg:block ml-auto" size={17} />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* SIDEBAR FOOTER */}
          <div className="mt-6 lg:mt-auto">
            <div className="hidden lg:flex items-center gap-2 text-white/20 text-[10px] tracking-[2px] mb-5">
              <ShieldCheck size={15} />
              PIKORA PLAYER ACCOUNT
            </div>

            <button
              onClick={logout}
              disabled={loggingOut}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-red-500/20 bg-red-500/[0.06] text-red-400 hover:bg-red-500/10 transition disabled:opacity-50"
            >
              {loggingOut ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <LogOut size={17} />
              )}
              <span className="font-bold text-sm">Log Out</span>
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <section className="flex-1 min-w-0 p-4 sm:p-7 lg:p-10">

          {/* STATS */}
          {page === "stats" && (
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center justify-between mb-7">
                <div>
                  <p className="text-[10px] tracking-[3px] text-[#d6b56d] font-bold mb-2">
                    PLAYER DASHBOARD
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-black">
                    Player Lounge
                  </h2>
                  <p className="text-sm text-white/40 mt-2">
                    Your table. Your game.
                  </p>
                </div>

                <div className="hidden sm:flex w-14 h-14 rounded-2xl bg-[#d6b56d]/10 border border-[#d6b56d]/20 items-center justify-center text-[#d6b56d]">
                  <Crown size={28} />
                </div>
              </div>

              {/* PLAYER PROFILE CARD */}
              <div className="relative overflow-hidden rounded-3xl border border-[#d6b56d]/20 bg-gradient-to-br from-[#1c2420] via-[#171d1a] to-[#111514] p-5 sm:p-9">
                <div className="absolute -right-20 -top-20 w-64 h-64 rounded-full border border-[#d6b56d]/10" />
                <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full border border-[#d6b56d]/10" />

                <div className="relative flex flex-col items-center text-center">
                  <div className="w-24 h-24 rounded-full border-[3px] border-[#d6b56d] bg-[#29251d] overflow-hidden relative shadow-[0_0_35px_rgba(214,181,109,0.2)]">
                    <Image
                      src={getAvatar(user.avatar)}
                      alt="Player avatar"
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>

                  <p className="text-[10px] tracking-[3px] text-[#d6b56d] font-bold mt-5">
                    MEMBER OF THE CLUB
                  </p>

                  <h3 className="text-2xl font-black mt-2">
                    {user.username || "Player"}
                  </h3>

                  <p className="text-sm text-white/40 mt-2">
                    Your table. Your game.
                  </p>

                  {/* PLAYING CARDS */}
                  <div className="flex items-center justify-center mt-8 mb-9">
                    <div className="-rotate-[12deg] -mr-2 w-[67px] h-[94px] rounded-xl bg-[#f7f4ed] text-red-600 p-2 flex flex-col justify-between shadow-xl">
                      <span className="text-xl font-black text-left">A</span>
                      <span className="text-4xl text-center">♥</span>
                    </div>

                    <div className="rotate-[12deg] -ml-2 w-[67px] h-[94px] rounded-xl bg-[#f7f4ed] text-[#202127] p-2 flex flex-col justify-between shadow-xl">
                      <span className="text-xl font-black text-left">A</span>
                      <span className="text-4xl text-center">♠</span>
                    </div>
                  </div>

                  {/* CHIP BALANCE */}
                  <div className="w-full max-w-md rounded-2xl border border-[#d6b56d]/30 bg-[#29251d] px-5 py-5">
                    <p className="text-[10px] tracking-[2px] text-[#c9b994] font-bold">
                      YOUR CHIP BALANCE
                    </p>
                    <div className="flex items-center justify-center gap-3 mt-3">
                      <Coins size={25} className="text-[#d6b56d]" />
                      <p className="text-3xl sm:text-4xl font-black text-[#f2d18a]">
                        {formatChips(user.chips)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 mt-8 text-[#d6b56d]">
                    <span className="text-xl">♣</span>
                    <span className="text-[10px] tracking-[3px] font-bold text-white/40">
                      PLAY LIKE A LEGEND
                    </span>
                    <span className="text-xl">♦</span>
                  </div>
                </div>
              </div>

              {/* QUICK LINKS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                <button
                  onClick={() => router.push("/shop")}
                  className="flex items-center gap-4 p-5 rounded-2xl border border-white/[0.08] bg-[#141918] hover:border-[#d6b56d]/30 transition text-left"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#d6b56d]/10 text-[#d6b56d] flex items-center justify-center">
                    <Coins size={21} />
                  </div>
                  <div>
                    <p className="font-bold">Visit Shop</p>
                    <p className="text-xs text-white/40 mt-1">
                      Explore your poker items
                    </p>
                  </div>
                  <ChevronRight size={18} className="ml-auto text-white/30" />
                </button>

                <button
                  onClick={() => router.push("/settings")}
                  className="flex items-center gap-4 p-5 rounded-2xl border border-white/[0.08] bg-[#141918] hover:border-[#d6b56d]/30 transition text-left"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#d6b56d]/10 text-[#d6b56d] flex items-center justify-center">
                    <UserRound size={21} />
                  </div>
                  <div>
                    <p className="font-bold">Account Settings</p>
                    <p className="text-xs text-white/40 mt-1">
                      Manage your profile
                    </p>
                  </div>
                  <ChevronRight size={18} className="ml-auto text-white/30" />
                </button>
              </div>
            </div>
          )}

          {/* LEADERBOARD */}
          {page === "leaderboard" && (
            <div className="max-w-4xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <div>
                  <p className="text-[10px] tracking-[3px] text-[#d6b56d] font-bold mb-2">
                    TOP PLAYERS
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-black">
                    Chip Leaderboard
                  </h2>
                  <p className="text-sm text-white/40 mt-2">
                    See how you rank against other players.
                  </p>
                </div>

                <button
                  onClick={loadRanking}
                  disabled={rankingLoading}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 bg-white/[0.04] text-sm text-white/70 hover:bg-white/10 transition disabled:opacity-50"
                >
                  <RefreshCw
                    size={15}
                    className={rankingLoading ? "animate-spin" : ""}
                  />
                  Refresh
                </button>
              </div>

              {rankingLoading ? (
                <div className="min-h-[250px] flex flex-col items-center justify-center text-white/40">
                  <Loader2 className="w-8 h-8 animate-spin text-[#d6b56d] mb-4" />
                  <p className="text-sm">Loading leaderboard...</p>
                </div>
              ) : rankingError ? (
                <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.05] p-8 text-center">
                  <p className="text-red-400 font-bold">
                    Could not load leaderboard
                  </p>
                  <p className="text-sm text-white/40 mt-2">
                    Please try again.
                  </p>
                  <button
                    onClick={loadRanking}
                    className="mt-5 px-5 py-2 rounded-xl bg-[#d6b56d] text-[#171717] font-bold text-sm"
                  >
                    Try Again
                  </button>
                </div>
              ) : ranking.length === 0 ? (
                <div className="rounded-2xl border border-white/[0.08] bg-[#141918] p-10 text-center">
                  <Trophy size={35} className="mx-auto text-[#d6b56d]/50 mb-4" />
                  <p className="font-bold">No ranking data</p>
                  <p className="text-sm text-white/40 mt-2">
                    There are no players to display yet.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {ranking.map((item) => {
                    const currentUser = isMe(item);

                    return (
                      <div
                        key={String(item.id)}
                        className={`flex items-center gap-3 sm:gap-5 p-3 sm:p-4 rounded-2xl border transition ${
                          currentUser
                            ? "border-[#d6b56d]/50 bg-[#d6b56d]/[0.08]"
                            : "border-white/[0.07] bg-[#141918] hover:bg-[#1a211e]"
                        }`}
                      >
                        <div className="w-9 sm:w-12 shrink-0 text-center text-lg sm:text-xl font-black text-[#d6b56d]">
                          {item.rank === 1
                            ? "🥇"
                            : item.rank === 2
                            ? "🥈"
                            : item.rank === 3
                            ? "🥉"
                            : `#${item.rank}`}
                        </div>

                        <div className="relative w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-full overflow-hidden border border-white/10 bg-[#252a27]">
                          <Image
                            src={getAvatar(item.avatar)}
                            alt={item.username}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="font-bold truncate text-sm sm:text-base">
                            {item.username}
                            {currentUser && (
                              <span className="text-[#d6b56d] text-xs ml-2">
                                (You)
                              </span>
                            )}
                          </p>
                          <p className="text-[10px] text-white/35 mt-1">
                            PLAYER
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-[#f2d18a] font-black text-sm sm:text-base">
                            {formatChips(item.chips)}
                          </p>
                          <p className="text-[10px] text-white/35 mt-1">
                            CHIPS
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* LEAGUE */}
          {page === "league" && (
            <div className="max-w-4xl mx-auto">
              <div className="mb-8">
                <p className="text-[10px] tracking-[3px] text-[#d6b56d] font-bold mb-2">
                  PLAYER PROGRESSION
                </p>
                <h2 className="text-2xl sm:text-3xl font-black">
                  Your League
                </h2>
                <p className="text-sm text-white/40 mt-2">
                  Your current league and progress.
                </p>
              </div>

              <div className="relative overflow-hidden rounded-3xl border border-[#d6b56d]/25 bg-gradient-to-br from-[#29251d] via-[#1d211c] to-[#141918] p-6 sm:p-10">
                <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full border border-[#d6b56d]/10" />
                <div className="relative">
                  <div className="w-16 h-16 rounded-2xl bg-[#d6b56d]/10 border border-[#d6b56d]/20 flex items-center justify-center text-[#e7c77f] mb-7">
                    <Crown size={34} />
                  </div>

                  <p className="text-[10px] tracking-[3px] text-[#d6b56d] font-bold">
                    CURRENT LEAGUE
                  </p>

                  <h3 className="text-3xl sm:text-4xl font-black mt-2">
                    GOLD LEAGUE
                  </h3>

                  <p className="text-white/50 mt-2">
                    Level 12
                  </p>

                  <div className="mt-10">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm font-bold">
                        League Progress
                      </span>
                      <span className="text-sm text-[#f2d18a] font-bold">
                        72 / 100 XP
                      </span>
                    </div>

                    <div className="h-3 rounded-full bg-black/40 overflow-hidden border border-white/[0.06]">
                      <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-[#9b712c] to-[#f2d18a]" />
                    </div>

                    <p className="text-xs text-white/35 mt-3">
                      28 XP remaining to reach the next level.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 p-5 rounded-2xl border border-white/[0.07] bg-[#141918] flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#d6b56d]/10 text-[#d6b56d] flex items-center justify-center">
                  <Trophy size={21} />
                </div>
                <div>
                  <p className="font-bold">Keep playing!</p>
                  <p className="text-xs text-white/40 mt-1">
                    Play more games to improve your league progress.
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
