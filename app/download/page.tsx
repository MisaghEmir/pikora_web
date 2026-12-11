
import Link from "next/link";
import { ArrowLeft, Smartphone, Gamepad2, Bell } from "lucide-react";

export const metadata = {
  title: "Download Pikora – Coming Soon",
  description:
    "The Pikora poker game for Android is coming soon to Google Play. Stay tuned for the official release.",
  alternates: {
    canonical: "/download",
  },
};

export default function DownloadPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#090B0F] px-5 py-16 text-white">
      <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-[#E6B72B]/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#E6B72B]/10 blur-[120px]" />

      <div className="relative w-full max-w-xl text-center">
        <Link
          href="/"
          className="absolute -top-14 left-0 inline-flex items-center gap-2 text-sm text-white/50 transition hover:text-[#E6B72B]"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-[28px] border border-[#E6B72B]/20 bg-[#E6B72B]/10 text-[#E6B72B] shadow-[0_0_60px_rgba(230,183,43,0.12)]">
          <Gamepad2 size={46} strokeWidth={1.5} />
        </div>

        <p className="mt-9 text-sm font-black tracking-[5px] text-[#E6B72B]">
          PIKORA
        </p>

        <h1 className="mt-5 text-3xl font-black leading-tight sm:text-5xl">
          Play Anywhere.
          <br />
          <span className="text-[#E6B72B]">Coming Soon.</span>
        </h1>

        <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-white/50 sm:text-base">
          The Pikora mobile poker experience is coming soon to Google Play.
          Get ready to take your game wherever you go.
        </p>

        <div className="mx-auto mt-10 flex max-w-sm items-center gap-4 rounded-2xl border border-white/10 bg-[#15191F] p-5 text-left">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E6B72B]/10 text-[#E6B72B]">
            <Smartphone size={25} />
          </div>

          <div>
            <h2 className="font-bold">Android App</h2>
            <p className="mt-1 text-xs text-white/40">
              Coming soon on Google Play
            </p>
          </div>

          <div className="ml-auto rounded-full border border-[#E6B72B]/20 px-3 py-1 text-[10px] font-bold text-[#E6B72B]">
            SOON
          </div>
        </div>

        <div className="mt-8 inline-flex items-center gap-2 text-xs text-white/35">
          <Bell size={14} />
          Stay tuned for the official launch.
        </div>

        <div className="mt-12 border-t border-white/5 pt-6 text-xs text-white/25">
          © 2026 PIKORA. All rights reserved.
        </div>
      </div>
    </main>
  );
}
