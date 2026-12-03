
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Lock,
  Users,
  Coins,
  Copy,
  Check,
  Plus,
  Search,
  X,
  Spade,
  Trash2,
  Loader2,
  Crown,
} from "lucide-react";

import { api } from "@/lib/api";

type PrivateTable = {
  _id: string;
  name?: string;
  tableCode?: string;
  buyIn?: number;
  smallBlind?: number;
  bigBlind?: number;
  maxPlayers?: number;
  stakes?: string;
};

const blindOptions = [1, 2, 5, 10, 25, 50, 100];

const FREE_BLIND_LIMIT = 5;

export default function PrivateTablePage() {
  const router = useRouter();

  const [tableName, setTableName] = useState("");
  const [spot, setSpot] = useState(5);
  const [buyIn, setBuyIn] = useState(1000);
  const [userChips, setUserChips] = useState(0);

  const [smallBlind, setSmallBlind] = useState(1);
  const [bigBlind, setBigBlind] = useState(2);

  const [tableCode, setTableCode] = useState("");
  const [createdTable, setCreatedTable] =
    useState<PrivateTable | null>(null);

  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const [joinTableData, setJoinTableData] =
    useState<PrivateTable | null>(null);

  const [joinBuyIn, setJoinBuyIn] = useState(0);
  const [showJoinModal, setShowJoinModal] = useState(false);

  const [unlockedBlinds, setUnlockedBlinds] = useState<number[]>([
    1, 2, 5,
  ]);

  // =====================================================
  // LOAD USER
  // =====================================================

  useEffect(() => {
    try {
      const userData = localStorage.getItem("user");

      if (!userData) {
        router.replace("/login");
        return;
      }

      const parsedUser = JSON.parse(userData);
      const chips = Number(parsedUser?.chips ?? 0);

      setUserChips(chips);

      if (chips > 0) {
        setBuyIn(Math.min(1000, chips));
      }
    } catch (error) {
      console.error("LOAD USER ERROR:", error);
    }
  }, [router]);

  // =====================================================
  // HELPERS
  // =====================================================

  const formatNumber = (value: number) =>
    Number(value || 0).toLocaleString("en-US");

  const minBuyIn = 0;
  const maxBuyIn = Math.max(0, userChips);

  // =====================================================
  // DELETE CREATED TABLE
  // =====================================================

  const deleteCreatedTable = useCallback(async () => {
    if (!createdTable?._id) return;

    try {
      await api.delete(`/table/private/${createdTable._id}`);
    } catch (error: any) {
      console.error(
        "DELETE PRIVATE TABLE ERROR:",
        error?.response?.data || error?.message,
      );
    }

    setCreatedTable(null);
    setTableCode("");
  }, [createdTable]);

  // =====================================================
  // CREATE PRIVATE TABLE
  // =====================================================

  const createTable = async () => {
    if (!tableName.trim()) {
      alert("Please enter a table name.");
      return;
    }

    if (userChips <= 0) {
      alert("You don't have enough chips.");
      return;
    }

    if (buyIn < minBuyIn) {
      alert(`Minimum buy-in must be at least ${minBuyIn} chips.`);
      return;
    }

    if (buyIn > userChips) {
      alert("Buy-in cannot be greater than your chips.");
      return;
    }

    try {
      setLoading(true);

      if (createdTable?._id) {
        await deleteCreatedTable();
      }

      const response = await api.post("/table/private/create", {
        name: tableName.trim(),
        maxPlayers: spot,
        buyIn,
        smallBlind,
        bigBlind,
      });

      console.log("CREATE PRIVATE TABLE:", response.data);

      const table = response.data?.table as PrivateTable | undefined;

      if (!table?._id) {
        alert("Table was created but table ID was not returned.");
        return;
      }

      setCreatedTable(table);
      setTableCode(table.tableCode ?? "");

      alert(
        `Your private table is ready!\n\nTable Code: ${
          table.tableCode ?? "-"
        }\n\nMinimum Buy-in: ${formatNumber(
          Number(table.buyIn ?? buyIn),
        )} chips`,
      );
    } catch (error: any) {
      console.error(
        "CREATE PRIVATE TABLE ERROR:",
        error?.response?.data || error,
      );

      alert(
        error?.response?.data?.message ||
          "Could not create private table.",
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // FIND PRIVATE TABLE
  // =====================================================

  const joinTable = async () => {
    const code = tableCode.trim().toUpperCase();

    if (!code) {
      alert("Please enter table code.");
      return;
    }

    if (userChips <= 0) {
      alert("You don't have enough chips.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/table/private/join", {
        tableCode: code,
      });

      console.log("JOIN PRIVATE TABLE:", response.data);

      const table = response.data?.table as PrivateTable | undefined;

      if (!table?._id) {
        alert("Table was found but table ID was not returned.");
        return;
      }

      const minimumBuyIn = Number(table.buyIn ?? 0);

      if (userChips < minimumBuyIn) {
        alert(
          `You need at least ${formatNumber(
            minimumBuyIn,
          )} chips to join this table.`,
        );
        return;
      }

      setJoinTableData(table);
      setJoinBuyIn(Math.min(minimumBuyIn, userChips));
      setShowJoinModal(true);
    } catch (error: any) {
      console.error(
        "JOIN PRIVATE TABLE ERROR:",
        error?.response?.data || error,
      );

      alert(
        error?.response?.data?.message ||
          "Could not find private table.",
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // CONFIRM JOIN
  // =====================================================

  const confirmJoinTable = () => {
    if (!joinTableData?._id) return;

    const minimumBuyIn = Number(joinTableData.buyIn ?? 0);

    if (joinBuyIn < minimumBuyIn) {
      alert(
        `Minimum buy-in is ${formatNumber(minimumBuyIn)} chips.`,
      );
      return;
    }

    if (joinBuyIn > userChips) {
      alert("You don't have enough chips.");
      return;
    }

    setShowJoinModal(false);

    router.push(
      `/private-poker?tableId=${encodeURIComponent(
        joinTableData._id,
      )}&buyIn=${encodeURIComponent(String(joinBuyIn))}`,
    );

    setJoinTableData(null);
  };

  // =====================================================
  // ENTER CREATED TABLE
  // =====================================================

  const enterCreatedTable = () => {
    if (!createdTable?._id) return;

    router.push(
      `/private-poker?tableId=${encodeURIComponent(
        createdTable._id,
      )}&buyIn=${encodeURIComponent(
        String(createdTable.buyIn ?? buyIn),
      )}`,
    );
  };

  // =====================================================
  // BLINDS
  // =====================================================

  const handleBlindPress = (value: number) => {
    if (
      value > FREE_BLIND_LIMIT &&
      !unlockedBlinds.includes(value)
    ) {
      // فعلاً باز کردن Blind قفل‌شده آزمایشی است.
      // بعداً می‌توان Rewarded Ad را به این قسمت متصل کرد.
      setUnlockedBlinds((prev) => [...prev, value]);
    }

    setSmallBlind(value);
    setBigBlind(value * 2);
  };

  // =====================================================
  // COPY TABLE CODE
  // =====================================================

  const copyTableCode = async () => {
    if (!createdTable?.tableCode) return;

    try {
      await navigator.clipboard.writeText(createdTable.tableCode);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      alert(`Table Code: ${createdTable.tableCode}`);
    }
  };

  // =====================================================
  // BACK
  // =====================================================

  const handleBack = async () => {
    if (createdTable?._id) {
      await deleteCreatedTable();
    }

    router.back();
  };

  // =====================================================
  // RESET
  // =====================================================

  const resetPrivateTable = () => {
    setTableName("");
    setSpot(5);
    setBuyIn(Math.min(1000, userChips));
    setSmallBlind(1);
    setBigBlind(2);
    setTableCode("");
    setCreatedTable(null);
    setJoinTableData(null);
    setJoinBuyIn(0);
    setShowJoinModal(false);
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <main className="min-h-screen bg-[#0F1116] px-4 py-8 text-white sm:px-6 lg:py-12">
      <div className="mx-auto max-w-5xl">
        {/* HEADER */}

        <div className="mb-8 flex items-center gap-4">
          <button
            onClick={handleBack}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#191B22] text-[#E6B72B] transition hover:bg-[#242630]"
          >
            <ArrowLeft size={21} />
          </button>

          <div>
            <h1 className="text-2xl font-extrabold tracking-wide sm:text-3xl">
              Private Tables
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Play poker with your friends
            </p>
          </div>

          <div className="ml-auto hidden items-center gap-2 rounded-xl border border-[#E6B72B]/20 bg-[#E6B72B]/[0.07] px-4 py-2 sm:flex">
            <Coins size={17} className="text-[#E6B72B]" />
            <span className="font-bold text-[#E6B72B]">
              {formatNumber(userChips)}
            </span>
            <span className="text-xs text-gray-500">Chips</span>
          </div>
        </div>

        {/* MOBILE BALANCE */}

        <div className="mb-5 flex items-center justify-between rounded-xl border border-[#E6B72B]/15 bg-[#181A20] px-4 py-3 sm:hidden">
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Coins size={17} className="text-[#E6B72B]" />
            Your Balance
          </div>
          <span className="font-bold text-[#E6B72B]">
            {formatNumber(userChips)} Chips
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* LEFT COLUMN */}

          <div className="space-y-6">
            {/* CREATED TABLE */}

            {createdTable && (
              <section className="rounded-2xl border border-[#E6B72B]/30 bg-[#181A20] p-5 shadow-xl shadow-black/20 sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6B72B]/10 text-[#E6B72B]">
                    <Crown size={22} />
                  </div>

                  <div>
                    <h2 className="font-extrabold">
                      Private Table Created
                    </h2>
                    <p className="mt-1 text-xs text-gray-500">
                      Your table is ready!
                    </p>
                  </div>

                  <button
                    onClick={deleteCreatedTable}
                    className="ml-auto rounded-lg p-2 text-gray-500 transition hover:bg-red-500/10 hover:text-red-400"
                    title="Delete table"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="rounded-xl border border-[#E6B72B]/15 bg-[#111318] px-4 py-6 text-center">
                  <p className="text-xs font-bold tracking-[0.25em] text-gray-500">
                    TABLE CODE
                  </p>

                  <div className="mt-3 flex items-center justify-center gap-3">
                    <span className="text-3xl font-black tracking-[0.2em] text-[#E6B72B] sm:text-4xl">
                      {createdTable.tableCode}
                    </span>

                    <button
                      onClick={copyTableCode}
                      className="rounded-lg border border-white/10 bg-white/5 p-2 text-gray-400 transition hover:border-[#E6B72B]/30 hover:text-[#E6B72B]"
                      title="Copy code"
                    >
                      {copied ? (
                        <Check size={17} />
                      ) : (
                        <Copy size={17} />
                      )}
                    </button>
                  </div>

                  <p className="mt-4 text-sm text-gray-500">
                    Minimum Buy-in:{" "}
                    <span className="font-bold text-[#E6B72B]">
                      {formatNumber(Number(createdTable.buyIn ?? 0))}
                    </span>{" "}
                    Chips
                  </p>
                </div>

                <p className="my-5 text-center text-sm text-gray-500">
                  Share this code with your friends and wait for them to join.
                </p>

                <button
                  onClick={enterCreatedTable}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C58A18] to-[#E6B72B] font-black tracking-wide text-[#111] transition hover:brightness-110"
                >
                  <Spade size={17} />
                  ENTER TABLE
                </button>
              </section>
            )}

            {/* CREATE TABLE */}

            <section className="rounded-2xl border border-[#E6B72B]/10 bg-[#181A20] p-5 shadow-xl shadow-black/20 sm:p-6">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold">
                    Create Private Table
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Create a table and invite your friends
                  </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E6B72B]/20 bg-[#E6B72B]/10 text-[#E6B72B]">
                  <Spade size={23} />
                </div>
              </div>

              {/* TABLE NAME */}

              <div className="mb-6">
                <label className="mb-2 block text-sm font-bold">
                  Table Name
                </label>

                <input
                  value={tableName}
                  onChange={(e) => setTableName(e.target.value)}
                  placeholder="Enter table name"
                  maxLength={40}
                  className="h-12 w-full rounded-xl border border-[#292C34] bg-[#111318] px-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#E6B72B]/60"
                />
              </div>

              {/* SPOTS */}

              <div className="mb-6">
                <label className="mb-1 block text-sm font-bold">
                  Spot
                </label>
                <p className="mb-3 text-xs text-gray-500">
                  Number of players
                </p>

                <div className="grid grid-cols-4 gap-2">
                  {[2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      onClick={() => setSpot(value)}
                      className={`flex min-h-[68px] flex-col items-center justify-center rounded-xl border transition ${
                        spot === value
                          ? "border-[#E6B72B] bg-[#E6B72B]/10 text-[#E6B72B]"
                          : "border-[#292C34] bg-[#111318] text-gray-500 hover:border-gray-600"
                      }`}
                    >
                      <span className="text-xl font-extrabold">
                        {value}
                      </span>
                      <span className="mt-1 text-[10px]">Players</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* MINIMUM BUY-IN */}

              <div className="mb-7">
                <label className="block text-sm font-bold">
                  Minimum Buy-in
                </label>
                <p className="mt-1 text-xs text-gray-500">
                  Minimum chips required to join this table
                </p>

                <div className="mt-3 flex h-14 items-center rounded-xl border border-[#292C34] bg-[#111318] px-4">
                  <Coins size={21} className="mr-3 text-[#E6B72B]" />
                  <span className="flex-1 text-2xl font-black text-[#E6B72B]">
                    {formatNumber(buyIn)}
                  </span>
                  <span className="text-xs font-semibold text-gray-500">
                    Chips
                  </span>
                </div>

                {userChips > 0 ? (
                  <>
                    <input
                      type="range"
                      min={minBuyIn}
                      max={maxBuyIn}
                      step={10}
                      value={Math.min(buyIn, maxBuyIn)}
                      onChange={(e) =>
                        setBuyIn(Number(e.target.value))
                      }
                      className="mt-5 h-2 w-full cursor-pointer accent-[#E6B72B]"
                    />

                    <div className="mt-2 flex justify-between text-[11px] text-gray-500">
                      <span>Min: {formatNumber(minBuyIn)}</span>
                      <span>
                        Your chips: {formatNumber(userChips)}
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="mt-3 text-xs text-red-400">
                    You don't have any chips.
                  </p>
                )}
              </div>

              {/* SMALL BLIND */}

              <div className="mb-6">
                <label className="mb-3 block text-sm font-bold">
                  Small Blind
                </label>

                <div className="flex flex-wrap gap-2">
                  {blindOptions.map((value) => {
                    const locked =
                      value > FREE_BLIND_LIMIT &&
                      !unlockedBlinds.includes(value);

                    return (
                      <button
                        key={value}
                        onClick={() => handleBlindPress(value)}
                        className={`flex h-11 min-w-12 items-center justify-center gap-1 rounded-xl border px-3 text-sm font-bold transition ${
                          smallBlind === value
                            ? "border-[#E6B72B] bg-[#E6B72B]/10 text-[#E6B72B]"
                            : "border-[#292C34] bg-[#111318] text-gray-500 hover:border-gray-600"
                        }`}
                      >
                        {locked && <Lock size={12} />}
                        {value}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* BIG BLIND */}

              <div className="mb-6">
                <label className="mb-3 block text-sm font-bold">
                  Big Blind
                </label>

                <div className="flex flex-wrap gap-2">
                  {blindOptions.map((value) => {
                    const bigValue = value * 2;

                    return (
                      <div
                        key={bigValue}
                        className={`flex h-11 min-w-12 items-center justify-center rounded-xl border px-3 text-sm font-bold ${
                          bigBlind === bigValue
                            ? "border-[#E6B72B] bg-[#E6B72B]/10 text-[#E6B72B]"
                            : "border-[#292C34] bg-[#111318] text-gray-500"
                        }`}
                      >
                        {bigValue}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SUMMARY */}

              <div className="rounded-xl border border-[#292C34] bg-[#111318] p-4">
                <h3 className="mb-3 text-sm font-extrabold">
                  Table Summary
                </h3>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Players</span>
                    <span className="font-bold text-white">{spot}</span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Minimum Buy-in</span>
                    <span className="font-bold text-[#E6B72B]">
                      {formatNumber(buyIn)} 🪙
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">Blinds</span>
                    <span className="font-bold text-[#E6B72B]">
                      {smallBlind} / {bigBlind}
                    </span>
                  </div>
                </div>
              </div>

              {/* CREATE BUTTON */}

              <button
                onClick={createTable}
                disabled={
                  loading ||
                  userChips <= 0 ||
                  buyIn < minBuyIn ||
                  buyIn > userChips
                }
                className="mt-5 flex h-13 min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C58A18] to-[#E6B72B] px-4 font-black tracking-wide text-[#111] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? (
                  <Loader2 size={19} className="animate-spin" />
                ) : (
                  <>
                    <Plus size={18} />
                    CREATE PRIVATE TABLE
                  </>
                )}
              </button>
            </section>
          </div>

          {/* RIGHT COLUMN */}

          <div>
            {/* JOIN TABLE */}

            <section className="rounded-2xl border border-[#E6B72B]/10 bg-[#181A20] p-5 shadow-xl shadow-black/20 sm:p-6">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold">
                    Join Private Table
                  </h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Enter your friend's table code
                  </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E6B72B]/20 bg-[#E6B72B]/10 text-[#E6B72B]">
                  <Users size={22} />
                </div>
              </div>

              <label className="mb-2 block text-sm font-bold">
                Table ID / Code
              </label>

              <input
                value={tableCode}
                onChange={(e) =>
                  setTableCode(e.target.value.toUpperCase())
                }
                placeholder="Enter table code"
                autoCapitalize="characters"
                className="h-12 w-full rounded-xl border border-[#292C34] bg-[#111318] px-4 text-sm uppercase tracking-widest text-white outline-none transition placeholder:normal-case placeholder:tracking-normal placeholder:text-gray-600 focus:border-[#E6B72B]/60"
              />

              <button
                onClick={joinTable}
                disabled={!tableCode.trim() || loading}
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C58A18] to-[#E6B72B] font-black tracking-wide text-[#111] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? (
                  <Loader2 size={19} className="animate-spin" />
                ) : (
                  <>
                    <Search size={18} />
                    JOIN TABLE
                  </>
                )}
              </button>
            </section>

            {/* INFORMATION */}

            <section className="mt-6 rounded-2xl border border-white/[0.06] bg-[#181A20] p-5">
              <h3 className="mb-4 font-extrabold">
                How Private Tables Work
              </h3>

              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6B72B]/10 text-sm font-black text-[#E6B72B]">
                    1
                  </div>
                  <div>
                    <p className="text-sm font-bold">Create a table</p>
                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      Choose your table name, player limit, buy-in and blinds.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6B72B]/10 text-sm font-black text-[#E6B72B]">
                    2
                  </div>
                  <div>
                    <p className="text-sm font-bold">Share the code</p>
                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      Send your private table code to your friends.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6B72B]/10 text-sm font-black text-[#E6B72B]">
                    3
                  </div>
                  <div>
                    <p className="text-sm font-bold">Start playing</p>
                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      Choose your buy-in and join the poker table.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* RESET */}

            <button
              onClick={resetPrivateTable}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.06] bg-[#181A20] py-3 text-xs font-bold text-gray-500 transition hover:border-red-500/20 hover:text-red-400"
            >
              <X size={15} />
              RESET FORM
            </button>
          </div>
        </div>
      </div>

      {/* JOIN BUY-IN MODAL */}

      {showJoinModal && joinTableData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowJoinModal(false);
            }
          }}
        >
          <div className="relative my-auto w-full max-w-md rounded-3xl border border-[#E6B72B]/20 bg-[#181A20] p-6 shadow-2xl shadow-black/50 sm:p-8">
            <button
              onClick={() => setShowJoinModal(false)}
              className="absolute right-4 top-4 rounded-lg p-2 text-gray-500 transition hover:bg-white/5 hover:text-white"
            >
              <X size={20} />
            </button>

            <div className="mb-5 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E6B72B]/20 bg-[#E6B72B]/10 text-[#E6B72B]">
                <Spade size={27} />
              </div>

              <h2 className="text-2xl font-extrabold">
                {joinTableData.name || "Private Table"}
              </h2>

              <p className="mt-2 text-sm font-semibold text-[#E6B72B]">
                Stakes{" "}
                {joinTableData.stakes ||
                  `${joinTableData.smallBlind ?? 0} / ${
                    joinTableData.bigBlind ?? 0
                  }`}
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.06] bg-[#111318] p-4 text-center">
              <p className="text-xs text-gray-500">
                Minimum buy-in
              </p>
              <p className="mt-1 text-lg font-extrabold text-[#E6B72B]">
                {formatNumber(Number(joinTableData.buyIn ?? 0))} Chips
              </p>
            </div>

            <div className="mt-6 text-center">
              <p className="text-sm font-bold text-gray-400">
                Choose your buy-in
              </p>

              <p className="mt-2 text-4xl font-black text-white">
                {formatNumber(joinBuyIn)}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                Your chips: {formatNumber(userChips)}
              </p>
            </div>

            <input
              type="range"
              min={Number(joinTableData.buyIn ?? 0)}
              max={userChips}
              step={100}
              value={Math.min(joinBuyIn, userChips)}
              onChange={(e) =>
                setJoinBuyIn(Number(e.target.value))
              }
              className="mt-7 h-2 w-full cursor-pointer accent-[#E6B72B]"
            />

            <div className="mt-2 flex justify-between text-[11px] text-gray-500">
              <span>
                {formatNumber(Number(joinTableData.buyIn ?? 0))}
              </span>
              <span>{formatNumber(userChips)}</span>
            </div>

            <button
              onClick={confirmJoinTable}
              disabled={
                joinBuyIn < Number(joinTableData.buyIn ?? 0) ||
                joinBuyIn > userChips
              }
              className="mt-7 flex h-13 min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#C58A18] to-[#E6B72B] font-black tracking-wide text-[#111] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Spade size={17} />
              JOIN TABLE
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
