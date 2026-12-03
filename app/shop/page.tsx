
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

type Tab = "cards" | "backgrounds";
type ModalType = "buy" | "select" | null;

type ShopItem = {
  id: string;
  name: string;
  image: string;
  price: number;
  unlocked: boolean;
  selected: boolean;
};

const cardItems: ShopItem[] = [
  {
    id: "default",
    name: "Classic",
    image: "/images/cards/card/classic.png",
    price: 0,
    unlocked: true,
    selected: true,
  },
  {
    id: "gold",
    name: "Gold",
    image: "/images/cards/card/black.png",
    price: 10000,
    unlocked: false,
    selected: false,
  },
  {
    id: "red",
    name: "Red",
    image: "/images/cards/card/red.png",
    price: 15000,
    unlocked: false,
    selected: false,
  },
  {
    id: "black",
    name: "Black",
    image: "/images/cards/card/black.png",
    price: 20000,
    unlocked: false,
    selected: false,
  },
  {
    id: "royal",
    name: "Royal",
    image: "/images/cards/card/pro.png",
    price: 30000,
    unlocked: false,
    selected: false,
  },
];

const backgroundItems: ShopItem[] = [
  {
    id: "default",
    name: "Classic Table",
    image: "/images/backgrounds/poker-bg.png",
    price: 0,
    unlocked: true,
    selected: true,
  },
  {
    id: "red",
    name: "Red Room",
    image: "/images/backgrounds/Red_Room.png",
    price: 300,
    unlocked: false,
    selected: false,
  },
  {
    id: "blue",
    name: "Royal Casino",
    image: "/images/backgrounds/Royal_Casino.png",
    price: 15000,
    unlocked: false,
    selected: false,
  },
  {
    id: "purple",
    name: "Golden Night",
    image: "/images/backgrounds/Golden_Night.png",
    price: 20000,
    unlocked: false,
    selected: false,
  },
  {
    id: "dark",
    name: "Diamond Club",
    image: "/images/backgrounds/Dark.png",
    price: 30000,
    unlocked: false,
    selected: false,
  },
];

type ToastType = "success" | "error" | "warning" | "info";

type ToastState = {
  message: string;
  title: string;
  type: ToastType;
} | null;

export default function ShopPage() {
  const router = useRouter();

  const [tab, setTab] = useState<Tab>("cards");

  const [items, setItems] = useState<{
    cards: ShopItem[];
    backgrounds: ShopItem[];
  }>({
    cards: cardItems,
    backgrounds: backgroundItems,
  });

  const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null);
  const [modalType, setModalType] = useState<ModalType>(null);

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [chips, setChips] = useState(0);
  const [toast, setToast] = useState<ToastState>(null);

  const currentItems = useMemo(
    () => (tab === "cards" ? items.cards : items.backgrounds),
    [tab, items],
  );

  const showToast = useCallback(
    (message: string, type: ToastType, title: string) => {
      setToast({ message, type, title });

      window.setTimeout(() => {
        setToast(null);
      }, 4000);
    },
    [],
  );

  const updateLocalUser = useCallback(
    (updates: Record<string, unknown>) => {
      try {
        const savedUser = localStorage.getItem("user");

        if (!savedUser) return;

        const user = JSON.parse(savedUser);

        localStorage.setItem(
          "user",
          JSON.stringify({
            ...user,
            ...updates,
          }),
        );
      } catch (error) {
        console.error("Could not update local user:", error);
      }
    },
    [],
  );

  // ==========================================
  // LOAD SHOP
  // ==========================================

  const loadShop = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/auth/shop");
      const data = response.data;

      console.log("SHOP:", data);

      const updatedChips = Number(data.chips ?? 0);

      setChips(updatedChips);
      updateLocalUser({ chips: updatedChips });

      const ownedCards: string[] = data.ownedCardDesigns ?? [];
      const ownedBackgrounds: string[] =
        data.ownedTableBackgrounds ?? [];

      const activeCard = data.activeCardDesign;
      const activeBackground = data.activeTableBackground;

      const updatedCards = cardItems.map((item) => ({
        ...item,
        unlocked: item.price === 0 || ownedCards.includes(item.id),
        selected:
          activeCard === item.id ||
          (item.id === "default" && !activeCard),
      }));

      const updatedBackgrounds = backgroundItems.map((item) => ({
        ...item,
        unlocked:
          item.price === 0 || ownedBackgrounds.includes(item.id),
        selected:
          activeBackground === item.id ||
          (item.id === "default" && !activeBackground),
      }));

      setItems({
        cards: updatedCards,
        backgrounds: updatedBackgrounds,
      });

      // Keep active selections synchronized with local storage.
      localStorage.setItem(
        "pikora_card_design",
        activeCard || "default",
      );

      localStorage.setItem(
        "pikora_table_background",
        activeBackground || "default",
      );
    } catch (error: any) {
      console.error(
        "SHOP ERROR:",
        error?.response?.data || error?.message,
      );

      showToast(
        "Failed to load store. Please try again.",
        "error",
        "SHOP ERROR",
      );
    } finally {
      setLoading(false);
    }
  }, [showToast, updateLocalUser]);

  useEffect(() => {
    void loadShop();
  }, [loadShop]);

  // ==========================================
  // OPEN ITEM
  // ==========================================

  const selectItem = (item: ShopItem) => {
    if (processing) return;

    if (item.unlocked) {
      if (item.selected) {
        showToast(
          "This item is already selected.",
          "info",
          "ALREADY SELECTED",
        );
        return;
      }

      setSelectedItem(item);
      setModalType("select");
      return;
    }

    if (chips < item.price) {
      const missingChips = item.price - chips;

      showToast(
        `You need ${missingChips.toLocaleString()} more chips to buy this item.`,
        "warning",
        "NOT ENOUGH CHIPS",
      );

      return;
    }

    setSelectedItem(item);
    setModalType("buy");
  };

  // ==========================================
  // BUY ITEM
  // ==========================================

  const buyItem = async () => {
    if (!selectedItem || processing) return;

    if (chips < selectedItem.price) {
      showToast(
        `You need ${(selectedItem.price - chips).toLocaleString()} more chips.`,
        "warning",
        "NOT ENOUGH CHIPS",
      );

      closeModal();
      return;
    }

    const purchasedItem = selectedItem;
    const purchasedTab = tab;

    try {
      setProcessing(true);

      let response;

      if (purchasedTab === "backgrounds") {
        response = await api.post("/auth/shop/background/buy", {
          backgroundId: purchasedItem.id,
        });
      } else {
        response = await api.post("/auth/shop/card/buy", {
          designId: purchasedItem.id,
        });
      }

      console.log("BUY SUCCESS:", response.data);

      const data = response.data;

      if (typeof data.chips === "number") {
        const updatedChips = Number(data.chips);

        setChips(updatedChips);
        updateLocalUser({ chips: updatedChips });
      }

      setItems((prev) => ({
        ...prev,
        [purchasedTab]: prev[purchasedTab].map((item) =>
          item.id === purchasedItem.id
            ? { ...item, unlocked: true, selected: false }
            : item,
        ),
      }));

      setSelectedItem(null);
      setModalType(null);

      if (typeof data.chips !== "number") {
        await loadShop();
      }

      showToast(
        `${purchasedItem.name} has been added to your collection.`,
        "success",
        "PURCHASE SUCCESSFUL",
      );
    } catch (error: any) {
      console.error(
        "BUY ERROR:",
        error?.response?.data || error?.message,
      );

      const serverMessage =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        "";

      if (
        /not enough chips|insufficient chips/i.test(
          String(serverMessage),
        )
      ) {
        showToast(
          "You don't have enough chips to buy this item.",
          "warning",
          "NOT ENOUGH CHIPS",
        );
      } else {
        showToast(
          String(serverMessage || "Purchase failed. Please try again."),
          "error",
          "PURCHASE FAILED",
        );
      }
    } finally {
      setProcessing(false);
    }
  };

  // ==========================================
  // SELECT ITEM
  // ==========================================

  const confirmSelect = async () => {
    if (!selectedItem || processing) return;

    const item = selectedItem;
    const selectedTab = tab;

    try {
      setProcessing(true);

      let response;

      if (selectedTab === "cards") {
        response = await api.post("/auth/shop/card/select", {
          designId: item.id,
        });
      } else {
        response = await api.post("/auth/shop/background/select", {
          backgroundId: item.id,
        });
      }

      console.log("ITEM SELECTED:", response.data);

      setItems((prev) => ({
        ...prev,
        [selectedTab]: prev[selectedTab].map((current) => ({
          ...current,
          selected: current.id === item.id,
        })),
      }));

      if (selectedTab === "cards") {
        localStorage.setItem("pikora_card_design", item.id);

        updateLocalUser({
          activeCardDesign: item.id,
        });
      } else {
        localStorage.setItem("pikora_table_background", item.id);

        updateLocalUser({
          activeTableBackground: item.id,
        });
      }

      setSelectedItem(null);
      setModalType(null);

      showToast(
        `${item.name} selected successfully.`,
        "success",
        "ITEM SELECTED",
      );
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Selection failed.";

      console.error("SELECT ERROR:", message);

      showToast(
        String(message),
        "error",
        "SELECTION FAILED",
      );
    } finally {
      setProcessing(false);
    }
  };

  // ==========================================
  // CLOSE MODAL
  // ==========================================

  const closeModal = () => {
    if (processing) return;

    setSelectedItem(null);
    setModalType(null);
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#090B0F]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-11 w-11 animate-spin rounded-full border-4 border-[#252A32] border-t-[#E6B72B]" />
          <p className="text-sm font-medium text-gray-500">
            Loading Store...
          </p>
        </div>
      </main>
    );
  }

  // ==========================================
  // UI
  // ==========================================

  return (
    <main className="min-h-screen bg-[#090B0F] text-white">
      {/* HEADER */}
      <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-white/[0.07] bg-[#0D1118]/95 px-4 backdrop-blur-md sm:px-8">
        <button
          onClick={() => router.back()}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#414957] text-3xl leading-none text-[#F2D15B] transition hover:border-[#E6B72B] hover:bg-white/5"
          aria-label="Go back"
        >
          ‹
        </button>

        <h1 className="text-lg font-black tracking-[3px] text-[#F5D65A]">
          STORE
        </h1>

        <div className="flex h-10 items-center gap-2 rounded-full border border-[#4C586B] bg-[#222E43] px-4">
          <span className="text-base">🪙</span>
          <span className="text-sm font-black tabular-nums text-[#F5D65A]">
            {chips.toLocaleString()}
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-8">
        {/* TABS */}
        <div className="mx-auto flex h-12 w-full max-w-[420px] rounded-full bg-[#111B2D] p-1">
          <button
            onClick={() => setTab("cards")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-full text-xs font-black tracking-wider transition ${
              tab === "cards"
                ? "bg-[#D29B2D] text-[#FFF5C8] shadow-lg shadow-[#D29B2D]/10"
                : "text-[#8993A4] hover:text-white"
            }`}
          >
            🃏 CARDS
          </button>

          <button
            onClick={() => setTab("backgrounds")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-full text-xs font-black tracking-wider transition ${
              tab === "backgrounds"
                ? "bg-[#D29B2D] text-[#FFF5C8] shadow-lg shadow-[#D29B2D]/10"
                : "text-[#8993A4] hover:text-white"
            }`}
          >
            🎰 TABLES
          </button>
        </div>

        {/* SECTION TITLE */}
        <div className="mb-5 mt-9 flex items-center justify-between">
          <h2 className="text-sm font-black tracking-[2px] text-[#D0D6E0]">
            {tab === "cards" ? "CARD DESIGNS" : "TABLE BACKGROUNDS"}
          </h2>

          <span className="text-xs text-gray-500">
            {currentItems.filter((item) => item.unlocked).length} /{" "}
            {currentItems.length} OWNED
          </span>
        </div>

        {/* ITEMS GRID */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
          {currentItems.map((item) => {
            const isLocked = !item.unlocked;

            return (
              <button
                key={`${tab}-${item.id}`}
                type="button"
                disabled={processing}
                onClick={() => selectItem(item)}
                className={`group relative h-[190px] overflow-hidden rounded-2xl border-2 bg-[#253249] text-left transition duration-200 hover:-translate-y-1 hover:border-[#D5B64A] hover:shadow-xl hover:shadow-black/30 sm:h-[230px] ${
                  item.selected
                    ? "border-[#E6C34B] shadow-lg shadow-[#E6C34B]/10"
                    : "border-[#354258]"
                } ${processing ? "cursor-not-allowed opacity-70" : ""}`}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />

                {/* LOCK OVERLAY */}
                {isLocked && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#070C16]/65">
                    <span className="mb-3 text-3xl">🔒</span>

                    <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/75 px-4 py-2">
                      <span className="text-sm">🪙</span>
                      <span className="text-xs font-black text-[#F4D154]">
                        {item.price.toLocaleString()}
                      </span>
                    </div>
                  </div>
                )}

                {/* OWNED BADGE */}
                {!isLocked && !item.selected && (
                  <span className="absolute right-2 top-2 rounded-lg border border-[#4CFF9B]/20 bg-[#4CFF9B]/15 px-2 py-1 text-[9px] font-black tracking-wider text-[#4CFF9B]">
                    OWNED
                  </span>
                )}

                {/* SELECTED BADGE */}
                {item.selected && (
                  <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border border-[#F0D56A] bg-[#E5C44D] text-lg font-black text-[#18243A] shadow-lg">
                    ✓
                  </span>
                )}

                {/* ITEM NAME */}
                <div className="absolute inset-x-0 bottom-0 bg-[#080D17]/90 px-3 py-3">
                  <p className="truncate text-center text-sm font-extrabold text-white">
                    {item.name}
                  </p>

                  {item.selected && (
                    <p className="mt-1 text-center text-[9px] font-black tracking-[2px] text-[#E6C34B]">
                      CURRENTLY SELECTED
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* MODAL */}
      {selectedItem && modalType && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="w-full max-w-[380px] overflow-hidden rounded-3xl border border-[#4A566B] bg-[#202C42] p-6 shadow-2xl shadow-black/50">
            <div className="flex flex-col items-center text-center">
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#151F31] text-3xl">
                {modalType === "buy" ? "🔒" : "🎯"}
              </div>

              <h3 className="text-xl font-black text-[#F5D65A]">
                {selectedItem.name}
              </h3>

              <p className="mt-3 text-sm leading-6 text-[#AAB3C1]">
                {modalType === "buy"
                  ? "Do you want to buy this item?"
                  : `Do you want to use this item as your active ${
                      tab === "cards"
                        ? "card design"
                        : "table background"
                    }?`}
              </p>

              {modalType === "buy" && (
                <div className="mt-5 flex items-center gap-2 rounded-full bg-[#151F31] px-5 py-2.5">
                  <span className="text-lg">🪙</span>
                  <span className="text-lg font-black text-[#F4D154]">
                    {selectedItem.price.toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                disabled={processing}
                onClick={closeModal}
                className="flex h-12 flex-1 items-center justify-center rounded-full border border-[#566174] text-xs font-black tracking-wider text-[#B7BFCC] transition hover:bg-white/5 disabled:opacity-50"
              >
                CANCEL
              </button>

              <button
                type="button"
                disabled={processing}
                onClick={
                  modalType === "buy" ? buyItem : confirmSelect
                }
                className="flex h-12 flex-1 items-center justify-center rounded-full border border-[#F0CE57] bg-[#D39B2B] text-xs font-black tracking-wider text-[#FFF6D0] transition hover:bg-[#E5AD36] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {processing ? (
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#111]/30 border-t-[#111]" />
                ) : modalType === "buy" ? (
                  "BUY"
                ) : (
                  "SELECT"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className="fixed right-4 top-20 z-[60] w-[calc(100%-32px)] max-w-sm animate-in slide-in-from-right-4 duration-300">
          <div
            className={`rounded-2xl border bg-[#151B25] p-4 shadow-2xl ${
              toast.type === "success"
                ? "border-[#4CFF9B]/30"
                : toast.type === "warning"
                  ? "border-[#E6B72B]/30"
                  : toast.type === "info"
                    ? "border-blue-400/30"
                    : "border-red-400/30"
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="text-xl">
                {toast.type === "success"
                  ? "✓"
                  : toast.type === "warning"
                    ? "⚠"
                    : toast.type === "info"
                      ? "ⓘ"
                      : "✕"}
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-black tracking-wider text-white">
                  {toast.title}
                </p>
                <p className="mt-1 text-sm leading-5 text-gray-400">
                  {toast.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-gray-500 transition hover:text-white"
                aria-label="Close notification"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
