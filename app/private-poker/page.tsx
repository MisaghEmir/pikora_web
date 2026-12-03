
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { io, type Socket } from "socket.io-client";
import {
  ArrowLeft,
  Coins,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  Trophy,
  UserRound,
  Volume2,
  VolumeX,
} from "lucide-react";

import { api } from "@/lib/api";

// =====================================================
// TYPES
// =====================================================

type GameState = "WAITING" | "SHOWDOWN" | "FINISHED" | string;

type Card = {
  rank: string;
  suit: string;
};

type Player = {
  id: string;
  username: string;
  chips: number;
  isBot: boolean;
  currentBet: number;
  folded: boolean;
  hand: Card[];
  dealer: boolean;
  smallBlind: boolean;
  bigBlind: boolean;
  lastAction?: string | null;
};

type User = {
  _id?: string;
  id?: string;
  username?: string;
  name?: string;
  email?: string;
  chips?: number;
  avatar?: string;
  activeTableBackground?: string;
  activeCardDesign?: string;
};

type Position = "top" | "left" | "right" | "bottomLeft" | "me";

type Winner = {
  username?: string;
  name?: string;
  amount?: number;
  chips?: number;
  winningCards?: Card[];
  winnerCards?: Card[];
  [key: string]: any;
};

// =====================================================
// HELPERS
// =====================================================

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL ||
  "https://poker-server-2-iv79.onrender.com";

const suitSymbols: Record<string, string> = {
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
  spades: "♠",
  H: "♥",
  D: "♦",
  C: "♣",
  S: "♠",
  heart: "♥",
  diamond: "♦",
  club: "♣",
  spade: "♠",
};

function getSuit(suit: string) {
  return suitSymbols[suit] || suit;
}

function isRedSuit(suit: string) {
  const symbol = getSuit(suit);
  return symbol === "♥" || symbol === "♦";
}

function formatNumber(value: number) {
  return Number(value || 0).toLocaleString("en-US");
}

function getCardLabel(card: Card) {
  return `${card.rank}${getSuit(card.suit)}`;
}

function getPosition(
  player: Player,
  index: number,
  userId: string,
): Position {
  if (String(player.id) === String(userId)) {
    return "me";
  }

  const positions: Position[] = [
    "bottomLeft",
    "left",
    "top",
    "right",
  ];

  return positions[index % positions.length];
}

// =====================================================
// CARD COMPONENT
// =====================================================

function PlayingCard({
  card,
  hidden = false,
}: {
  card?: Card;
  hidden?: boolean;
}) {
  if (hidden || !card) {
    return (
      <div className="relative w-10 h-14 sm:w-12 sm:h-[68px] rounded-md border-2 border-white/80 bg-gradient-to-br from-[#263b35] to-[#101d19] shadow-lg flex items-center justify-center overflow-hidden">
        <div className="absolute inset-1 rounded border border-[#d6b56d]/50" />
        <span className="text-[#d6b56d] text-xl font-black">♠</span>
      </div>
    );
  }

  const red = isRedSuit(card.suit);

  return (
    <div
      className={`w-10 h-14 sm:w-12 sm:h-[68px] rounded-md bg-[#f7f5ee] shadow-lg border border-black/10 flex flex-col justify-between p-1.5 ${
        red ? "text-red-600" : "text-[#17191b]"
      }`}
    >
      <span className="font-black text-xs sm:text-sm leading-none">
        {card.rank}
      </span>
      <span className="text-xl sm:text-2xl text-center leading-none">
        {getSuit(card.suit)}
      </span>
    </div>
  );
}

// =====================================================
// PLAYER SEAT
// =====================================================

function PlayerSeat({
  player,
  position,
  isMe,
  isTurn,
  cardDesign,
}: {
  player: Player;
  position: Position;
  isMe: boolean;
  isTurn: boolean;
  cardDesign?: string;
}) {
  const cards = player.hand || [];
  const visibleCards = isMe ? cards : [];

  const positionClasses: Record<Position, string> = {
    top: "top-[5%] left-1/2 -translate-x-1/2",
    left: "top-[36%] left-[3%] sm:left-[8%]",
    right: "top-[36%] right-[3%] sm:right-[8%]",
    bottomLeft: "bottom-[19%] left-[7%] sm:left-[17%]",
    me: "bottom-[4%] left-1/2 -translate-x-1/2",
  };

  return (
    <div
      className={`absolute z-20 w-[112px] sm:w-[145px] ${positionClasses[position]}`}
    >
      <div
        className={`relative rounded-xl border p-2 sm:p-3 text-center backdrop-blur-md transition-all ${
          isTurn
            ? "border-[#f2d18a] bg-[#40351f]/95 shadow-[0_0_22px_rgba(242,209,138,0.3)]"
            : isMe
            ? "border-[#d6b56d]/50 bg-[#17201c]/95"
            : "border-white/15 bg-[#111817]/90"
        } ${player.folded ? "opacity-50 grayscale" : ""}`}
      >
        {isTurn && (
          <span className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-[#f2d18a] animate-pulse border-2 border-[#171a17]" />
        )}

        <div className="flex items-center justify-center gap-1 mb-1">
          {player.dealer && (
            <span className="text-[9px] rounded-full bg-white text-black font-black w-4 h-4 flex items-center justify-center">
              D
            </span>
          )}
          {player.smallBlind && (
            <span className="text-[8px] text-[#d6b56d] font-bold">SB</span>
          )}
          {player.bigBlind && (
            <span className="text-[8px] text-[#d6b56d] font-bold">BB</span>
          )}
        </div>

        <div className="w-9 h-9 sm:w-11 sm:h-11 mx-auto rounded-full border-2 border-[#d6b56d]/70 bg-[#292e29] flex items-center justify-center mb-1.5">
          <UserRound size={20} className="text-[#d6b56d]" />
        </div>

        <p className="text-[10px] sm:text-xs font-bold truncate text-white">
          {player.username || (isMe ? "You" : "Player")}
          {isMe && <span className="text-[#d6b56d]"> (You)</span>}
        </p>

        <p className="text-[10px] sm:text-xs text-[#f2d18a] font-bold mt-1 flex items-center justify-center gap-1">
          <Coins size={11} />
          {formatNumber(player.chips)}
        </p>

        {player.currentBet > 0 && (
          <p className="text-[9px] text-white/60 mt-1">
            Bet: {formatNumber(player.currentBet)}
          </p>
        )}

        {player.lastAction && (
          <p className="text-[9px] text-[#d6b56d] mt-1 uppercase">
            {player.lastAction}
          </p>
        )}

        {player.folded && (
          <p className="text-[9px] text-red-400 font-bold mt-1">FOLDED</p>
        )}
      </div>

      {visibleCards.length > 0 && (
        <div className="flex justify-center gap-1 mt-2">
          {visibleCards.slice(0, 2).map((card, index) => (
            <PlayingCard
              key={`${card.rank}-${card.suit}-${index}-${cardDesign || ""}`}
              card={card}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// =====================================================
// MAIN PAGE
// =====================================================

export default function PrivatePokerPage() {
  const router = useRouter();

  const socketRef = useRef<Socket | null>(null);
  const playersRef = useRef<Player[]>([]);
  const leavingRef = useRef(false);
  const outOfChipsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const [tableId, setTableId] = useState("");
  const [buyIn, setBuyIn] = useState(0);
  const [userId, setUserId] = useState("");
  const [user, setUser] = useState<User | null>(null);

  const [players, setPlayers] = useState<Player[]>([]);
  const [data, setData] = useState<any>({});
  const [winner, setWinner] = useState<Winner | null>(null);
  const [myTurn, setMyTurn] = useState(false);

  const [loading, setLoading] = useState(true);
  const [waitingForPlayer, setWaitingForPlayer] = useState(false);
  const [outOfChips, setOutOfChips] = useState(false);
  const [showingWinner, setShowingWinner] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [raiseAmount, setRaiseAmount] = useState(0);
  const [tableBackground, setTableBackground] = useState(
    "/images/tools/images.jpg",
  );
  const [cardDesign, setCardDesign] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);

  // =====================================================
  // READ URL PARAMS AND USER
  // =====================================================

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const currentTableId = params.get("tableId") || "";
    const currentBuyIn = Number(params.get("buyIn") || 0);

    setTableId(currentTableId);
    setBuyIn(currentBuyIn);

    try {
      const userString = localStorage.getItem("user");

      if (!userString) {
        router.replace("/login");
        return;
      }

      const storedUser: User = JSON.parse(userString);
      const id = storedUser._id || storedUser.id;

      if (!id) {
        router.replace("/login");
        return;
      }

      setUser(storedUser);
      setUserId(String(id));

      const storedBackground = localStorage.getItem(
        "pikora_table_background",
      );

      if (storedBackground?.startsWith("/")) {
        setTableBackground(storedBackground);
      }

      setCardDesign(
        localStorage.getItem("pikora_card_design") || "",
      );
    } catch (error) {
      console.error("PRIVATE USER ERROR:", error);
      router.replace("/login");
    }
  }, [router]);

  // =====================================================
  // SYNC PLAYER REF
  // =====================================================

  useEffect(() => {
    playersRef.current = players;
  }, [players]);

  // =====================================================
  // RETURN CHIPS
  // =====================================================

  const returnMyChips = useCallback(async () => {
    if (!userId || !tableId || leavingRef.current) {
      return;
    }

    leavingRef.current = true;

    const socket = socketRef.current;

    try {
      const me = playersRef.current.find(
        (player) => String(player.id) === String(userId),
      );

      const remainingChips = Math.max(
        0,
        Number(me?.chips ?? 0),
      );

      socket?.emit("leave-private-table", {
        tableId,
        userId,
      });

      console.log("PRIVATE REMAINING CHIPS:", remainingChips);

      if (remainingChips <= 0) {
        return;
      }

      const response = await api.post("/auth/chips/add", {
        amount: remainingChips,
      });

      const newChips = Number(response.data?.chips);

      if (Number.isFinite(newChips)) {
        const currentUserString = localStorage.getItem("user");

        if (currentUserString) {
          const currentUser = JSON.parse(currentUserString);

          const updatedUser = {
            ...currentUser,
            chips: newChips,
          };

          localStorage.setItem("user", JSON.stringify(updatedUser));
          setUser(updatedUser);
        }
      }

      console.log("PRIVATE CHIPS RETURNED:", newChips);
    } catch (error: any) {
      console.error(
        "RETURN PRIVATE CHIPS ERROR:",
        error?.response?.data || error,
      );

      leavingRef.current = false;
      throw error;
    }
  }, [userId, tableId]);

  // =====================================================
  // SOCKET CONNECTION
  // =====================================================

  useEffect(() => {
    if (!userId || !tableId) return;

    let mounted = true;

    const socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    const getUsername = () => {
      return (
        user?.username ||
        user?.name ||
        user?.email ||
        "Player"
      );
    };

    // JOIN PRIVATE GAME
    const joinPrivateGame = () => {
      if (!mounted) return;

      socket.emit("join-private-table", {
        tableId,
        userId,
        username: getUsername(),
        chips: buyIn,
      });

      console.log("JOIN PRIVATE TABLE SENT", {
        tableId,
        userId,
        buyIn,
      });
    };

    // CONNECT
    const handleConnect = () => {
      console.log("PRIVATE SOCKET CONNECTED:", socket.id);
      joinPrivateGame();
    };

    const handleConnectError = (error: Error) => {
      console.error("PRIVATE SOCKET ERROR:", error.message);

      if (mounted) {
        setLoading(false);
      }
    };

    // JOIN SUCCESS
    const handleJoinSuccess = (response: any) => {
      if (!mounted) return;

      console.log("PRIVATE JOIN SUCCESS:", response);

      if (Array.isArray(response?.players)) {
        const newPlayers: Player[] = response.players;

        playersRef.current = newPlayers;
        setPlayers(newPlayers);

        setWaitingForPlayer(newPlayers.length < 2);
      }

      setLoading(false);
    };

    // JOIN ERROR
    const handleJoinError = (error: any) => {
      console.error("PRIVATE JOIN ERROR:", error);

      if (!mounted) return;

      setLoading(false);
    };

    // GAME START
    const handleGameStart = (gameData: any) => {
      if (!mounted) return;

      console.log("PRIVATE GAME START:", gameData);

      const gamePlayers: Player[] = gameData?.players ?? [];

      playersRef.current = gamePlayers;
      setPlayers(gamePlayers);
      setData(gameData);
      setWinner(gameData?.winner ?? null);
      setWaitingForPlayer(false);
      setLoading(false);

      const me = gamePlayers.find(
        (player) => String(player.id) === String(userId),
      );

      setMyTurn(String(gameData?.turn) === String(userId));

      if (me && Number(me.chips) > 0) {
        setOutOfChips(false);
      }
    };

    // GAME UPDATE
    const handleGameUpdate = (gameData: any) => {
      if (!mounted) return;

      console.log("PRIVATE GAME UPDATE:", gameData);

      const gamePlayers: Player[] = gameData?.players ?? [];
      const playerCount = gamePlayers.length;

      playersRef.current = gamePlayers;
      setPlayers(gamePlayers);
      setData(gameData);
      setWinner(gameData?.winner ?? null);

      const isWaiting =
        playerCount < 2 &&
        gameData?.state === "WAITING";

      setWaitingForPlayer(isWaiting);

      const me = gamePlayers.find(
        (player) => String(player.id) === String(userId),
      );

      const gameFinished =
        gameData?.state === "SHOWDOWN" ||
        gameData?.state === "FINISHED";

      if (me && Number(me.chips) <= 0 && gameFinished) {
        setShowingWinner(true);
        setOutOfChips(false);
        setMyTurn(false);
        setWaitingForPlayer(false);

        if (outOfChipsTimerRef.current) {
          clearTimeout(outOfChipsTimerRef.current);
        }

        outOfChipsTimerRef.current = setTimeout(() => {
          if (!mounted) return;

          setShowingWinner(false);
          setOutOfChips(true);
        }, 5000);
      } else if (!gameFinished) {
        setOutOfChips(false);
        setShowingWinner(false);
      }

      if (
        playerCount < 2 ||
        gameData?.state === "WAITING"
      ) {
        setMyTurn(false);
      } else {
        setMyTurn(String(gameData?.turn) === String(userId));
      }

      setLoading(false);
    };

    // TURN START
    const handleTurnStart = (turnData: any) => {
      if (!mounted) return;

      setMyTurn(
        String(turnData?.playerId) === String(userId),
      );
    };

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);
    socket.on("private-join-success", handleJoinSuccess);
    socket.on("private-join-error", handleJoinError);
    socket.on("private-game-start", handleGameStart);
    socket.on("private-game-update", handleGameUpdate);
    socket.on("private-turn-start", handleTurnStart);

    if (socket.connected) {
      joinPrivateGame();
    } else {
      socket.connect();
    }

    return () => {
      mounted = false;

      if (outOfChipsTimerRef.current) {
        clearTimeout(outOfChipsTimerRef.current);
      }

      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
      socket.off("private-join-success", handleJoinSuccess);
      socket.off("private-join-error", handleJoinError);
      socket.off("private-game-start", handleGameStart);
      socket.off("private-game-update", handleGameUpdate);
      socket.off("private-turn-start", handleTurnStart);

      socket.disconnect();

      if (socketRef.current === socket) {
        socketRef.current = null;
      }
    };
  }, [userId, tableId, buyIn, user]);

  // =====================================================
  // ACTIONS
  // =====================================================

  const sendAction = (
    action: "FOLD" | "CALL" | "RAISE" | "ALL_IN",
    amount = 0,
  ) => {
    if (!userId || !tableId || !myTurn || waitingForPlayer) {
      return;
    }

    if (actionLoading) return;

    const socket = socketRef.current;

    if (!socket?.connected) {
      console.error("PRIVATE SOCKET NOT CONNECTED");
      return;
    }

    setActionLoading(true);

    socket.emit("private-action", {
      tableId,
      userId,
      action,
      amount,
    });

    window.setTimeout(() => {
      setActionLoading(false);
    }, 500);
  };

  const handleLeaveTable = async () => {
    try {
      await returnMyChips();
      router.back();
    } catch {
      const confirmed = window.confirm(
        "Returning your chips failed. Do you still want to leave the table?",
      );

      if (confirmed) {
        socketRef.current?.emit("leave-private-table", {
          tableId,
          userId,
        });

        router.back();
      }
    }
  };

  // =====================================================
  // CURRENT PLAYER / DATA
  // =====================================================

  const me = players.find(
    (player) => String(player.id) === String(userId),
  );

  const communityCards: Card[] = data?.communityCards || [];
  const pot = Number(data?.pot || 0);

  const canAct =
    myTurn &&
    !waitingForPlayer &&
    !loading &&
    !actionLoading &&
    !outOfChips;

  const minimumRaise = Math.max(
    1,
    Number(data?.minRaise ?? data?.minimumRaise ?? 20),
  );

  const maximumRaise = Math.max(
    minimumRaise,
    Number(me?.chips ?? 0),
  );

  // =====================================================
  // NO TABLE
  // =====================================================

  if (!tableId) {
    return (
      <main className="min-h-screen bg-[#0f1116] flex flex-col items-center justify-center text-white gap-4">
        <p className="text-lg font-bold">No private table found</p>
        <button
          onClick={() => router.back()}
          className="px-5 py-2 rounded-xl bg-[#d6b56d] text-black font-bold"
        >
          Go Back
        </button>
      </main>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <main
      className="relative min-h-screen h-[100dvh] overflow-hidden bg-cover bg-center bg-no-repeat text-white"
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,.48), rgba(0,0,0,.58)), url("${tableBackground}")`,
      }}
    >
      {/* TOP BAR */}
      <header className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between p-3 sm:p-5">
        <button
          onClick={handleLeaveTable}
          className="flex items-center gap-2 rounded-xl border border-white/15 bg-black/50 backdrop-blur-md px-3 py-2 hover:bg-black/70 transition"
        >
          <ArrowLeft size={18} />
          <span className="text-xs sm:text-sm font-bold">Leave Table</span>
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setSoundEnabled((value) => !value)}
            className="w-10 h-10 rounded-xl border border-white/15 bg-black/50 flex items-center justify-center"
            aria-label="Toggle sound"
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          <div className="rounded-xl border border-[#d6b56d]/30 bg-black/50 backdrop-blur-md px-3 py-2 text-right">
            <p className="text-[9px] tracking-widest text-white/40">
              PRIVATE TABLE
            </p>
            <p className="text-xs font-bold text-[#f2d18a]">
              {tableId.slice(0, 12)}
            </p>
          </div>
        </div>
      </header>

      {/* TABLE AREA */}
      <section className="relative w-full h-full max-w-[1500px] mx-auto">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[76%] sm:w-[65%] max-w-[850px] aspect-[1.8/1] rounded-[50%] border-[10px] sm:border-[16px] border-[#563a20] bg-[radial-gradient(ellipse_at_center,#176047_0%,#10432f_65%,#0b3023_100%)] shadow-[0_25px_80px_rgba(0,0,0,0.65),inset_0_0_35px_rgba(0,0,0,0.55)]">
          <div className="absolute inset-[8px] rounded-[50%] border border-[#d6b56d]/30" />

          {/* TABLE LOGO */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center opacity-30">
              <p className="text-[#e6c77e] font-black text-xl sm:text-3xl tracking-[7px]">
                PIKORA
              </p>
              <p className="text-white/70 text-[8px] sm:text-[10px] tracking-[4px] mt-2">
                PRIVATE POKER
              </p>
            </div>
          </div>

          {/* POT */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center">
            <div className="flex items-center gap-2 rounded-full bg-black/45 border border-[#d6b56d]/30 px-4 py-2 backdrop-blur-sm">
              <Coins size={16} className="text-[#f2d18a]" />
              <span className="text-xs sm:text-sm font-black text-[#f2d18a]">
                {formatNumber(pot)}
              </span>
            </div>
            <span className="text-[8px] sm:text-[10px] text-white/50 tracking-[2px] mt-1">
              TOTAL POT
            </span>
          </div>

          {/* COMMUNITY CARDS */}
          <div className="absolute left-1/2 top-[63%] -translate-x-1/2 -translate-y-1/2 z-10 flex items-center gap-1 sm:gap-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <PlayingCard
                key={index}
                card={communityCards[index]}
                hidden={!communityCards[index]}
              />
            ))}
          </div>
        </div>

        {/* PLAYERS */}
        {players.map((player, index) => (
          <PlayerSeat
            key={`${player.id}-${index}`}
            player={player}
            position={getPosition(player, index, userId)}
            isMe={String(player.id) === String(userId)}
            isTurn={String(data?.turn) === String(player.id)}
            cardDesign={cardDesign}
          />
        ))}

        {/* WAITING MESSAGE */}
        {waitingForPlayer && (
          <div className="absolute inset-0 z-40 bg-black/55 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-sm rounded-3xl border border-[#d6b56d]/30 bg-[#121815]/95 p-7 text-center shadow-2xl">
              <Loader2 className="w-10 h-10 mx-auto text-[#d6b56d] animate-spin" />

              <h2 className="text-lg sm:text-xl font-black mt-5">
                Waiting for another player
              </h2>

              <p className="text-sm text-white/45 mt-3 leading-6">
                The game will start when another player joins this private table.
              </p>

              <div className="flex justify-center gap-2 mt-6">
                <span className="w-2 h-2 rounded-full bg-[#d6b56d] animate-pulse" />
                <span className="w-2 h-2 rounded-full bg-[#d6b56d] animate-pulse [animation-delay:200ms]" />
                <span className="w-2 h-2 rounded-full bg-[#d6b56d] animate-pulse [animation-delay:400ms]" />
              </div>

              <button
                onClick={handleLeaveTable}
                className="mt-7 text-xs font-bold text-red-400 hover:text-red-300"
              >
                LEAVE TABLE
              </button>
            </div>
          </div>
        )}

        {/* WINNER */}
        {winner && (
          <div className="absolute z-30 top-[22%] left-1/2 -translate-x-1/2 pointer-events-none">
            <div className="rounded-2xl border border-[#f2d18a]/50 bg-black/80 backdrop-blur-md px-6 py-3 text-center shadow-[0_0_30px_rgba(242,209,138,0.2)]">
              <div className="flex items-center justify-center gap-2 text-[#f2d18a]">
                <Trophy size={20} />
                <span className="text-sm font-black tracking-widest">
                  WINNER
                </span>
                <Trophy size={20} />
              </div>
              <p className="font-bold mt-2">
                {winner.username || winner.name || "Winner"}
              </p>
              {winner.amount != null && (
                <p className="text-xs text-[#f2d18a] mt-1">
                  +{formatNumber(Number(winner.amount))}
                </p>
              )}
            </div>
          </div>
        )}

        {/* LOADING */}
        {loading && !waitingForPlayer && (
          <div className="absolute inset-0 z-[60] bg-black/65 backdrop-blur-sm flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="w-10 h-10 mx-auto text-[#d6b56d] animate-spin" />
              <p className="text-sm text-white/70 mt-4">
                Connecting to private table...
              </p>
            </div>
          </div>
        )}

        {/* ACTION BAR */}
        <div className="absolute z-30 bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 w-[min(94%,650px)]">
          <div className="rounded-2xl border border-white/10 bg-[#111714]/95 backdrop-blur-xl shadow-2xl p-3 sm:p-4">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div>
                <p className="text-[9px] text-white/40 tracking-widest">
                  YOUR BALANCE
                </p>
                <p className="text-sm sm:text-base font-black text-[#f2d18a] flex items-center gap-1.5 mt-1">
                  <Coins size={15} />
                  {formatNumber(me?.chips ?? 0)}
                </p>
              </div>

              <div className="text-right">
                <p className="text-[9px] text-white/40 tracking-widest">
                  {myTurn ? "YOUR TURN" : "GAME STATUS"}
                </p>
                <p className={`text-xs sm:text-sm font-bold mt-1 ${
                  myTurn ? "text-[#f2d18a]" : "text-white/60"
                }`}>
                  {waitingForPlayer
                    ? "Waiting for player"
                    : myTurn
                    ? "Make your move"
                    : data?.state || "Waiting"}
                </p>
              </div>
            </div>

            {/* RAISE AMOUNT */}
            <div className="flex items-center gap-3 mb-3">
              <span className="text-[10px] text-white/50 font-bold whitespace-nowrap">
                RAISE
              </span>

              <input
                type="range"
                min={minimumRaise}
                max={maximumRaise || minimumRaise}
                step={Math.max(1, Math.floor(minimumRaise / 10))}
                value={Math.min(
                  Math.max(raiseAmount || minimumRaise, minimumRaise),
                  maximumRaise || minimumRaise,
                )}
                onChange={(event) =>
                  setRaiseAmount(Number(event.target.value))
                }
                disabled={!canAct || maximumRaise < minimumRaise}
                className="flex-1 accent-[#d6b56d] min-w-0"
              />

              <span className="text-xs font-bold text-[#f2d18a] min-w-[55px] text-right">
                {formatNumber(
                  Math.min(
                    Math.max(raiseAmount || minimumRaise, minimumRaise),
                    maximumRaise || minimumRaise,
                  ),
                )}
              </span>
            </div>

            {/* ACTION BUTTONS */}
            <div className="grid grid-cols-4 gap-2">
              <button
                disabled={!canAct}
                onClick={() => sendAction("FOLD")}
                className="py-3 rounded-xl bg-[#922f35] hover:bg-[#aa3941] disabled:opacity-30 disabled:cursor-not-allowed text-white text-[10px] sm:text-xs font-black tracking-wide transition"
              >
                FOLD
              </button>

              <button
                disabled={!canAct}
                onClick={() => sendAction("CALL")}
                className="py-3 rounded-xl bg-[#344b40] hover:bg-[#42634f] disabled:opacity-30 disabled:cursor-not-allowed text-white text-[10px] sm:text-xs font-black tracking-wide transition"
              >
                CALL
              </button>

              <button
                disabled={!canAct || maximumRaise < minimumRaise}
                onClick={() =>
                  sendAction(
                    "RAISE",
                    Math.min(
                      Math.max(raiseAmount || minimumRaise, minimumRaise),
                      maximumRaise,
                    ),
                  )
                }
                className="py-3 rounded-xl bg-[#b98227] hover:bg-[#d19b3b] disabled:opacity-30 disabled:cursor-not-allowed text-white text-[10px] sm:text-xs font-black tracking-wide transition"
              >
                RAISE
              </button>

              <button
                disabled={!canAct}
                onClick={() => sendAction("ALL_IN")}
                className="py-3 rounded-xl bg-[#704c91] hover:bg-[#875cac] disabled:opacity-30 disabled:cursor-not-allowed text-white text-[10px] sm:text-xs font-black tracking-wide transition"
              >
                ALL IN
              </button>
            </div>

            {actionLoading && (
              <p className="text-center text-[10px] text-white/40 mt-2">
                Sending action...
              </p>
            )}
          </div>
        </div>

        {/* OUT OF CHIPS */}
        {outOfChips && (
          <div className="absolute inset-0 z-[80] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-sm rounded-3xl border border-[#d6b56d]/30 bg-[#15181f] p-7 text-center shadow-2xl">
              <div className="w-16 h-16 rounded-2xl bg-[#d6b56d]/10 flex items-center justify-center mx-auto text-[#d6b56d]">
                <Coins size={34} />
              </div>

              <h2 className="text-2xl font-black text-[#e6b72b] mt-5">
                Out of Chips
              </h2>

              <p className="text-sm text-white/50 leading-6 mt-3">
                You don't have enough chips to continue.
              </p>

              <button
                onClick={() => router.push("/shop")}
                className="w-full mt-7 py-3.5 rounded-xl bg-[#c58a18] hover:bg-[#d69a25] text-white font-black text-sm flex items-center justify-center gap-2 transition"
              >
                <Plus size={18} />
                ADD CHIPS
              </button>

              <button
                onClick={handleLeaveTable}
                className="w-full mt-3 py-3.5 rounded-xl bg-[#252931] hover:bg-[#303640] border border-white/10 text-red-400 font-black text-sm flex items-center justify-center gap-2 transition"
              >
                <LogOut size={17} />
                LEAVE TABLE
              </button>
            </div>
          </div>
        )}

        {/* WINNER TO OUT OF CHIPS TRANSITION */}
        {showingWinner && (
          <div className="absolute bottom-28 left-1/2 -translate-x-1/2 z-50">
            <div className="rounded-xl bg-black/80 border border-[#d6b56d]/30 px-5 py-3 text-center">
              <p className="text-sm font-bold text-[#f2d18a]">
                Hand finished
              </p>
              <p className="text-xs text-white/50 mt-1">
                Checking your remaining chips...
              </p>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
