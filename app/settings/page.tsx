
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Vibrate,
  Settings as SettingsIcon,
  Minus,
  Plus,
  SlidersHorizontal,
  Check,
} from "lucide-react";

type GameSettings = {
  sound: boolean;
  music: boolean;
  vibration: boolean;
  soundVolume: number;
  musicVolume: number;
};

const DEFAULT_SETTINGS: GameSettings = {
  sound: true,
  music: true,
  vibration: true,
  soundVolume: 70,
  musicVolume: 60,
};

const STORAGE_KEY = "pikora_settings";

export default function SettingsPage() {
  const router = useRouter();

  const [settings, setSettings] =
    useState<GameSettings>(DEFAULT_SETTINGS);

  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);

  // ------------------------------------------
  // LOAD SETTINGS
  // ------------------------------------------

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);

      if (stored) {
        const parsed = JSON.parse(stored);

        setSettings({
          ...DEFAULT_SETTINGS,
          ...parsed,
        });
      }
    } catch (error) {
      console.error("LOAD SETTINGS ERROR:", error);
    } finally {
      setLoaded(true);
    }
  }, []);

  // ------------------------------------------
  // SAVE SETTINGS
  // ------------------------------------------

  const updateSettings = (
    changes: Partial<GameSettings>
  ) => {
    setSettings((current) => {
      const updated = {
        ...current,
        ...changes,
      };

      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(updated)
        );

        setSaved(true);
        window.setTimeout(() => setSaved(false), 1500);
      } catch (error) {
        console.error("SAVE SETTINGS ERROR:", error);
      }

      return updated;
    });
  };

  // ------------------------------------------
  // VOLUME
  // ------------------------------------------

  const changeVolume = (
    type: "soundVolume" | "musicVolume",
    amount: number
  ) => {
    const current = settings[type];

    updateSettings({
      [type]: Math.min(100, Math.max(0, current + amount)),
    });
  };

  if (!loaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#090B0F]">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#E6B72B] border-t-transparent" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#090B0F] px-4 pb-16 text-white sm:px-6">
      <div className="mx-auto max-w-3xl">

        {/* HEADER */}

        <header className="relative flex h-[90px] items-center justify-center">
          <button
            onClick={() => router.back()}
            className="absolute left-0 flex h-10 w-10 items-center justify-center rounded-full bg-[#15191F] text-gray-300 transition hover:bg-[#252B34] hover:text-[#E6B72B]"
            aria-label="Go back"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="text-center">
            <h1 className="text-xl font-black tracking-[3px]">
              SETTINGS
            </h1>
            <p className="mt-1 text-[9px] font-bold tracking-[2px] text-gray-600">
              CUSTOMIZE YOUR GAME
            </p>
          </div>

          <div className="absolute right-0 flex h-9 w-9 items-center justify-center rounded-full border border-white/5 bg-[#15191F] text-[#E6B72B]">
            <SettingsIcon size={17} />
          </div>
        </header>

        {/* SAVED STATUS */}

        <div className="mb-5 flex min-h-8 items-center justify-end">
          {saved && (
            <span className="flex items-center gap-1.5 text-xs font-bold text-[#4CFF9B]">
              <Check size={14} />
              Settings saved
            </span>
          )}
        </div>

        {/* GAME SECTION */}

        <section className="mb-5 overflow-hidden rounded-[18px] border border-[#20262F] bg-[#11151B] px-4">
          <div className="pb-3 pt-5">
            <h2 className="text-xs font-black tracking-[2px] text-[#E6B72B]">
              GAME
            </h2>
          </div>

          {/* SOUND */}

          <div className="flex min-h-[76px] items-center justify-between border-t border-[#20262F] py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6B72B]/10 text-[#E6B72B]">
                {settings.sound ? (
                  <Volume2 size={19} />
                ) : (
                  <VolumeX size={19} />
                )}
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-gray-100">
                  Sound
                </h3>
                <p className="mt-1 text-[11px] text-gray-500">
                  Game sound effects
                </p>
              </div>
            </div>

            <Toggle
              checked={settings.sound}
              onChange={(value) =>
                updateSettings({ sound: value })
              }
            />
          </div>

          {/* VIBRATION */}

          <div className="flex min-h-[76px] items-center justify-between border-t border-[#20262F] py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6B72B]/10 text-[#E6B72B]">
                <Vibrate size={19} />
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-gray-100">
                  Vibration
                </h3>
                <p className="mt-1 text-[11px] text-gray-500">
                  Game vibration
                </p>
              </div>
            </div>

            <Toggle
              checked={settings.vibration}
              onChange={(value) =>
                updateSettings({ vibration: value })
              }
            />
          </div>
        </section>

        {/* VOLUME SECTION */}

        <section className="overflow-hidden rounded-[18px] border border-[#20262F] bg-[#11151B] px-4">
          <div className="pb-3 pt-5">
            <div className="flex items-center gap-2">
              <SlidersHorizontal
                size={15}
                className="text-[#E6B72B]"
              />
              <h2 className="text-xs font-black tracking-[2px] text-[#E6B72B]">
                VOLUME
              </h2>
            </div>
          </div>

          {/* SOUND VOLUME */}

          <VolumeControl
            title="Sound Volume"
            icon={<Volume2 size={18} />}
            value={settings.soundVolume}
            enabled={settings.sound}
            onDecrease={() =>
              changeVolume("soundVolume", -10)
            }
            onIncrease={() =>
              changeVolume("soundVolume", 10)
            }
            onChange={(value) =>
              updateSettings({ soundVolume: value })
            }
          />

          {/* MUSIC VOLUME - CURRENTLY DISABLED */}

          {/*
          <VolumeControl
            title="Music Volume"
            icon={<Music size={18} />}
            value={settings.musicVolume}
            enabled={settings.music}
            onDecrease={() =>
              changeVolume("musicVolume", -10)
            }
            onIncrease={() =>
              changeVolume("musicVolume", 10)
            }
            onChange={(value) =>
              updateSettings({ musicVolume: value })
            }
          />
          */}
        </section>

        {/* FOOTER */}

        <div className="mt-6 rounded-xl border border-white/[0.05] bg-[#11151B] p-4">
          <p className="text-center text-[10px] leading-5 text-gray-600">
            Your game preferences are saved automatically on this device.
          </p>
        </div>

      </div>
    </main>
  );
}

// ------------------------------------------
// TOGGLE
// ------------------------------------------

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 rounded-full transition-colors duration-200 ${
        checked ? "bg-[#4CFF9B]" : "bg-[#333A44]"
      }`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all duration-200 ${
          checked ? "left-[26px]" : "left-1"
        }`}
      />
    </button>
  );
}

// ------------------------------------------
// VOLUME CONTROL
// ------------------------------------------

function VolumeControl({
  title,
  icon,
  value,
  enabled,
  onDecrease,
  onIncrease,
  onChange,
}: {
  title: string;
  icon: React.ReactNode;
  value: number;
  enabled: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
  onChange: (value: number) => void;
}) {
  return (
    <div className="border-t border-[#20262F] py-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="text-[#E6B72B]">{icon}</span>
          <h3 className="text-sm font-extrabold text-gray-100">
            {title}
          </h3>
        </div>

        <span className="text-sm font-black tabular-nums text-[#4CFF9B]">
          {value}%
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          disabled={!enabled || value <= 0}
          onClick={onDecrease}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1B2129] text-gray-300 transition hover:bg-[#29313B] disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Decrease volume"
        >
          <Minus size={16} />
        </button>

        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={value}
          disabled={!enabled}
          onChange={(event) =>
            onChange(Number(event.target.value))
          }
          className="h-1.5 min-w-0 flex-1 cursor-pointer appearance-none rounded-full disabled:cursor-not-allowed disabled:opacity-30"
          style={{
            background: `linear-gradient(to right, #4CFF9B ${value}%, #292F38 ${value}%)`,
            accentColor: "#4CFF9B",
          }}
          aria-label={title}
        />

        <button
          type="button"
          disabled={!enabled || value >= 100}
          onClick={onIncrease}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1B2129] text-gray-300 transition hover:bg-[#29313B] disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Increase volume"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
