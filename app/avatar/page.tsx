
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Coins,
  Lock,
  Loader2,
  Play,
  ShoppingBag,
  Sparkles,
  UserRound,
} from "lucide-react";

import { api } from "@/lib/api";

type AvatarItem = {
  id: string;
  image: string;
  price: number;
  video: boolean;
};

type ShopResponse = {
  chips: number;
  avatar?: string;
  ownedAvatars: string[];
};

type AvatarActionResponse = {
  chips?: number;
  avatar?: string;
  ownedAvatars?: string[];
};

export const AVATARS: AvatarItem[] = [
  {
    id: "avatar1",
    image: "/images/avatars/avatar-01.png",
    price: 0,
    video: false,
  },
  {
    id: "avatar2",
    image: "/images/avatars/avatar-02.png",
    price: 0,
    video: false,
  },
  {
    id: "avatar3",
    image: "/images/avatars/avatar-03.png",
    price: 250,
    video: false,
  },
  {
    id: "avatar4",
    image: "/images/avatars/avatar-04.png",
    price: 500,
    video: false,
  },
  {
    id: "avatar5",
    image: "/images/avatars/avatar-05.png",
    price: 1000,
    video: false,
  },
  {
    id: "avatar6",
    image: "/images/avatars/avatar-06.png",
    price: 1500,
    video: false,
  },
  {
    id: "avatar7",
    image: "/images/avatars/avatar-07.png",
    price: 2000,
    video: false,
  },
  {
    id: "avatar8",
    image: "/images/avatars/avatar-08.png",
    price: 3000,
    video: false,
  },
  {
    id: "avatar9",
    image: "/images/avatars/avatar-09.png",
    price: 6000,
    video: false,
  },
  {
    id: "avatar10",
    image: "/images/avatars/avatar-10.png",
    price: 15000,
    video: false,
  },
  {
    id: "avatar11",
    image: "/images/avatars/avatar-11.png",
    price: 20000,
    video: false,
  },
  {
    id: "avatar12",
    image: "/images/avatars/avatar-12.png",
    price: 30000,
    video: false,
  },
];

export default function AvatarPickerPage() {
  const router = useRouter();

  const [selectedAvatar, setSelectedAvatar] = useState("avatar1");
  const [ownedAvatars, setOwnedAvatars] = useState<string[]>([]);
  const [chips, setChips] = useState(0);

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  // =====================================================
  // NORMALIZE AVATAR ID
  // =====================================================

  const normalizeAvatarId = (id: string) => {
    const match = id.match(/^avatar-?0*(\d+)$/i);

    return match ? `avatar${Number(match[1])}` : id;
  };

  // =====================================================
  // SYNC LOCAL USER
  // =====================================================

  const syncLocalUser = useCallback(
    (updates: {
      chips?: number;
      avatar?: string;
      ownedAvatars?: string[];
    }) => {
      try {
        const storedUser = localStorage.getItem("user");

        if (!storedUser) return;

        const currentUser = JSON.parse(storedUser);

        const updatedUser = {
          ...currentUser,
          ...updates,
        };

        localStorage.setItem("user", JSON.stringify(updatedUser));

        if (updates.avatar) {
          localStorage.setItem(
            "pikora_avatar",
            normalizeAvatarId(updates.avatar),
          );
        }

        // برای هماهنگی موجودی با بخش‌های دیگر برنامه
        if (typeof updates.chips === "number") {
          window.dispatchEvent(new Event("storage"));
        }
      } catch (error) {
        console.error("SYNC USER ERROR:", error);
      }
    },
    [],
  );

  // =====================================================
  // LOAD SHOP
  // =====================================================

  const loadShop = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get<ShopResponse>("/auth/shop");
      const data = response.data;

      console.log("SHOP:", data);

      const storedUser = localStorage.getItem("user");
      const currentUser = storedUser
        ? JSON.parse(storedUser)
        : null;

      const currentChips =
        typeof data.chips === "number"
          ? data.chips
          : Number(currentUser?.chips ?? 0);

      const owned = (data.ownedAvatars ?? []).map(
        normalizeAvatarId,
      );

      setChips(currentChips);
      setOwnedAvatars(owned);

      const currentAvatar = data.avatar
        ? normalizeAvatarId(data.avatar)
        : normalizeAvatarId(
            localStorage.getItem("pikora_avatar") || "avatar1",
          );

      setSelectedAvatar(currentAvatar);

      syncLocalUser({
        chips: currentChips,
        avatar: currentAvatar,
        ownedAvatars: owned,
      });
    } catch (error: any) {
      console.error(
        "LOAD SHOP ERROR:",
        error?.response?.data || error,
      );

      setError(
        error?.response?.data?.message ||
          "Could not load avatars. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [syncLocalUser]);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      router.replace("/login");
      return;
    }

    loadShop();
  }, [loadShop, router]);

  // =====================================================
  // CHECK OWNERSHIP
  // =====================================================

  const isOwned = (id: string) => {
    return ownedAvatars.includes(normalizeAvatarId(id));
  };

  // =====================================================
  // BUY AVATAR
  // =====================================================

  const buyAvatar = async (id: string) => {
    const avatar = AVATARS.find((item) => item.id === id);

    if (!avatar || processing || avatar.video) return;

    const avatarId = normalizeAvatarId(avatar.id);

    if (isOwned(avatarId)) {
      setSelectedAvatar(avatarId);
      return;
    }

    if (chips < avatar.price) {
      setError("You don't have enough chips to buy this avatar.");
      return;
    }

    const confirmed = window.confirm(
      `Buy this avatar for ${avatar.price.toLocaleString()} chips?`,
    );

    if (!confirmed) return;

    try {
      setProcessing(true);
      setError("");

      const response = await api.post<AvatarActionResponse>(
        "/auth/shop/avatar/buy",
        { avatarId },
      );

      const data = response.data;

      console.log("AVATAR PURCHASE RESPONSE:", data);

      let updatedChips =
        typeof data.chips === "number" ? data.chips : chips;

      let updatedOwned = data.ownedAvatars
        ? data.ownedAvatars.map(normalizeAvatarId)
        : [...ownedAvatars, avatarId];

      setChips(updatedChips);
      setOwnedAvatars(updatedOwned);

      syncLocalUser({
        chips: updatedChips,
        ownedAvatars: updatedOwned,
      });

      // اگر پاسخ سرور کامل نبود، اطلاعات را دوباره دریافت کن
      if (
        typeof data.chips !== "number" ||
        !data.ownedAvatars
      ) {
        await loadShop();
      }

      setSelectedAvatar(avatarId);
    } catch (error: any) {
      console.error(
        "BUY AVATAR ERROR:",
        error?.response?.data || error,
      );

      setError(
        error?.response?.data?.message ||
          "Could not purchase this avatar.",
      );
    } finally {
      setProcessing(false);
    }
  };

  // =====================================================
  // SELECT AVATAR
  // =====================================================

  const selectAvatar = async () => {
    if (processing) return;

    const avatar = AVATARS.find(
      (item) => item.id === selectedAvatar,
    );

    if (!avatar) return;

    const avatarId = normalizeAvatarId(avatar.id);

    if (!isOwned(avatarId)) return;

    try {
      setProcessing(true);
      setError("");

      const response = await api.post<AvatarActionResponse>(
        "/auth/shop/avatar/select",
        { avatarId },
      );

      const data = response.data;

      const confirmedAvatar = normalizeAvatarId(
        data.avatar || avatarId,
      );

      const currentChips =
        typeof data.chips === "number" ? data.chips : chips;

      console.log("AVATAR SELECTED:", data);

      setChips(currentChips);
      setSelectedAvatar(confirmedAvatar);

      syncLocalUser({
        avatar: confirmedAvatar,
        chips: currentChips,
      });

      router.back();
    } catch (error: any) {
      console.error(
        "SELECT AVATAR ERROR:",
        error?.response?.data || error,
      );

      setError(
        error?.response?.data?.message ||
          "Could not select this avatar.",
      );
    } finally {
      setProcessing(false);
    }
  };

  // =====================================================
  // SELECTED AVATAR
  // =====================================================

  const selected = AVATARS.find(
    (avatar) => avatar.id === selectedAvatar,
  );

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#18243A]">
        <div className="flex flex-col items-center">
          <Loader2
            size={38}
            className="animate-spin text-[#E6C34D]"
          />
          <p className="mt-4 text-sm text-gray-400">
            Loading avatars...
          </p>
        </div>
      </main>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <main className="min-h-screen bg-[#18243A] pb-32 text-white">
      {/* HEADER */}

      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#18243A]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6">
          <button
            onClick={() => router.back()}
            disabled={processing}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-[#F2D15B] transition hover:border-[#F2D15B] hover:bg-white/5 disabled:opacity-40"
          >
            <ArrowLeft size={20} />
          </button>

          <h1 className="text-lg font-black tracking-[0.12em] text-[#F5D65A] sm:text-xl">
            CHOOSE AVATAR
          </h1>

          <div className="flex items-center gap-2 rounded-full border border-[#E8BD42]/20 bg-[#E8BD42]/10 px-3 py-2">
            <Coins size={16} className="text-[#F5D65A]" />
            <span className="text-sm font-extrabold text-[#F5D65A]">
              {chips.toLocaleString("en-US")}
            </span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* SELECTED AVATAR */}

        <section className="flex flex-col items-center pb-8 pt-9">
          <div className="relative flex h-32 w-32 items-center justify-center rounded-full border-[4px] border-[#E8BD42] bg-[#29354B] shadow-[0_0_30px_rgba(232,189,66,0.25)] sm:h-36 sm:w-36">
            {selected && (
              <img
                src={selected.image}
                alt={selected.id}
                className="h-[88%] w-[88%] rounded-full object-contain"
              />
            )}

            <div className="absolute -bottom-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#18243A] bg-[#E8BD42] text-[#172238]">
              <Check size={17} strokeWidth={3} />
            </div>
          </div>

          <p className="mt-5 text-xs font-bold tracking-[0.2em] text-[#BFC7D4]">
            SELECT YOUR AVATAR
          </p>

          <div className="mt-3 flex items-center gap-2 text-sm font-bold text-white">
            <Coins size={16} className="text-[#F5D65A]" />
            {chips.toLocaleString("en-US")} chips
          </div>
        </section>

        {/* ERROR */}

        {error && (
          <div className="mx-auto mb-6 flex max-w-2xl items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              className="shrink-0 rounded-lg p-1 hover:bg-red-500/10"
            >
              {/* <X size={17} /> */}
            </button>
          </div>
        )}

        {/* SECTION TITLE */}

        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold">
              Avatar Collection
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Choose an avatar you own or unlock a new one.
            </p>
          </div>

          <div className="hidden items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-xs text-gray-400 sm:flex">
            <ShoppingBag size={15} />
            {ownedAvatars.length} Owned
          </div>
        </div>

        {/* AVATAR GRID */}

        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {AVATARS.map((avatar) => {
            const owned = isOwned(avatar.id);
            const isSelected = selectedAvatar === avatar.id;

            return (
              <button
                key={avatar.id}
                type="button"
                disabled={processing}
                onClick={() => {
                  if (avatar.video) return;

                  if (owned) {
                    setSelectedAvatar(avatar.id);
                    setError("");
                    return;
                  }

                  buyAvatar(avatar.id);
                }}
                className={`group relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-2xl border-2 bg-[#27344B] p-3 transition duration-200 hover:-translate-y-1 hover:border-[#E8BD42]/60 hover:shadow-[0_8px_25px_rgba(0,0,0,0.2)] disabled:cursor-not-allowed disabled:opacity-60 ${
                  isSelected
                    ? "border-[#F3CF52] shadow-[0_0_18px_rgba(243,207,82,0.2)]"
                    : "border-[#3B4658]"
                }`}
              >
                <img
                  src={avatar.image}
                  alt={avatar.id}
                  className={`h-full w-full object-contain transition duration-300 group-hover:scale-105 ${
                    !owned ? "brightness-[0.55]" : ""
                  }`}
                />

                {/* LOCKED OVERLAY */}

                {!owned && !avatar.video && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#080D17]/55">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/30 text-white">
                      <Lock size={19} />
                    </div>

                    <div className="flex items-center gap-1.5 rounded-full border border-[#F4D45B]/20 bg-black/70 px-3 py-1.5">
                      <Coins
                        size={13}
                        className="text-[#F4D45B]"
                      />
                      <span className="text-xs font-extrabold text-[#F4D45B]">
                        {avatar.price.toLocaleString("en-US")}
                      </span>
                    </div>

                    <span className="mt-2 text-[10px] font-bold tracking-wider text-white/70">
                      CLICK TO BUY
                    </span>
                  </div>
                )}

                {/* VIDEO OVERLAY */}

                {!owned && avatar.video && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60">
                    <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-white text-black">
                      <Play size={19} fill="currentColor" />
                    </div>
                    <span className="text-[10px] font-extrabold tracking-wider text-white">
                      WATCH VIDEO
                    </span>
                  </div>
                )}

                {/* SELECTED */}

                {isSelected && (
                  <div className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#18243A] bg-[#E9C74A] text-[#172238] shadow-lg">
                    <Check size={16} strokeWidth={3} />
                  </div>
                )}

                {/* OWNED LABEL */}

                {owned && (
                  <div className="absolute bottom-2 left-2 rounded-full border border-emerald-400/20 bg-emerald-500/15 px-2 py-1 text-[9px] font-extrabold tracking-wider text-emerald-300">
                    OWNED
                  </div>
                )}
              </button>
            );
          })}
        </section>

        {/* FOOTER INFO */}

        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-500">
          <Sparkles size={14} className="text-[#E8BD42]" />
          Your selected avatar will appear at the poker table.
        </div>
      </div>

      {/* BOTTOM SELECT BUTTON */}

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/[0.08] bg-[#18243A]/95 px-4 py-4 backdrop-blur-xl">
        <div className="mx-auto flex max-w-2xl items-center gap-4">
          <div className="hidden min-w-0 flex-1 sm:block">
            <p className="text-xs text-gray-500">
              Selected avatar
            </p>
            <p className="mt-1 truncate text-sm font-bold text-white">
              {selectedAvatar.toUpperCase()}
            </p>
          </div>

          <button
            onClick={selectAvatar}
            disabled={processing || !isOwned(selectedAvatar)}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full border-2 border-[#F3D05B] bg-gradient-to-r from-[#C58A18] to-[#E8BD42] font-black tracking-[0.15em] text-[#172238] shadow-[0_0_18px_rgba(228,184,63,0.2)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none sm:min-w-[220px]"
          >
            {processing ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                PLEASE WAIT...
              </>
            ) : (
              <>
                <UserRound size={18} />
                SELECT AVATAR
              </>
            )}
          </button>
        </div>
      </div>
    </main>
  );
}
