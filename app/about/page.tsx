
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us | PIKORA",
  description:
    "Discover PIKORA, a free online Texas Hold'em poker platform where beginners can learn poker rules, practice against bots, and enjoy the game.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Us | PIKORA",
    description:
      "Learn about PIKORA and our goal of making online poker accessible, enjoyable, and easier to learn.",
    type: "website",
    siteName: "PIKORA",
  },
};

const values = [
  {
    title: "Fun First",
    description:
      "Poker should be an enjoyable experience. We want players to explore the game, enjoy each hand, and have fun while learning at their own pace.",
  },
  {
    title: "Keep Learning",
    description:
      "Every poker hand offers a chance to learn something new. From understanding hand rankings to making better decisions, practice is an important part of the journey.",
  },
  {
    title: "Accessible Gameplay",
    description:
      "We aim to make it easier for new players to discover Texas Hold'em through straightforward gameplay and an approachable online experience.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#0F1116] text-white">
      {/* HERO */}

      <section className="relative overflow-hidden border-b border-white/5">
        <div className="absolute w-[500px] h-[500px] bg-[#E6B72B]/10 blur-[140px] rounded-full -top-60 left-1/2 -translate-x-1/2" />

        <div className="relative max-w-6xl mx-auto px-6 py-24 text-center">
          <p className="text-[#E6B72B] uppercase tracking-[0.3em] text-sm font-bold">
            About PIKORA
          </p>

          <h1 className="text-4xl md:text-6xl font-black mt-5">
            Poker is more than a game.
          </h1>

          <p className="max-w-2xl mx-auto mt-6 text-white/55 text-lg leading-8">
            PIKORA is an online poker platform created for people who enjoy
            strategy, friendly competition, and learning new skills. Whether
            you are playing your first hand or already know the rules, our goal
            is to give you a simple and enjoyable place to experience poker.
          </p>

          <Link
            href="/bot"
            className="inline-flex mt-9 px-8 py-3.5 rounded-xl bg-[#E6B72B] text-black font-bold hover:bg-[#f0c94c] transition"
          >
            Play Free Poker
          </Link>
        </div>
      </section>

      {/* WHO WE ARE */}

      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-[#E6B72B] text-sm font-bold uppercase tracking-widest">
              Who We Are
            </p>

            <h2 className="text-3xl md:text-4xl font-extrabold mt-4">
              Welcome to PIKORA
            </h2>

            <p className="text-white/55 leading-8 mt-6">
              We created PIKORA with a simple idea: make online poker easier
              to discover and more enjoyable to play. Poker combines strategy,
              patience, observation, and decision-making. We believe that
              players should have an approachable way to explore these parts
              of the game.
            </p>

            <p className="text-white/55 leading-8 mt-4">
              Our platform focuses on Texas Hold'em, one of the most widely
              played poker variations. Players receive two private cards and
              use them alongside five community cards to build the best
              possible five-card hand.
            </p>

            <p className="text-white/55 leading-8 mt-4">
              Whether you are still learning what a flop, turn, or river means,
              or you simply want to enjoy another poker session, PIKORA is
              designed to help you get started without unnecessary complexity.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-[#1A1D24] p-8 md:p-10">
            <div className="text-5xl font-black text-[#E6B72B]">P</div>

            <h3 className="text-2xl font-bold mt-5">
              Play. Learn. Improve.
            </h3>

            <p className="text-white/50 leading-7 mt-4">
              Discover poker, understand the rules, practice your decisions,
              and enjoy every hand with PIKORA.
            </p>

            <div className="mt-8 space-y-4 border-t border-white/10 pt-6">
              <div>
                <p className="font-bold text-white">Texas Hold'em</p>
                <p className="text-sm text-white/40 mt-1">
                  Explore one of the world's best-known poker variations.
                </p>
              </div>

              <div>
                <p className="font-bold text-white">Poker Practice</p>
                <p className="text-sm text-white/40 mt-1">
                  Play against bots and become familiar with the game.
                </p>
              </div>

              <div>
                <p className="font-bold text-white">Beginner Friendly</p>
                <p className="text-sm text-white/40 mt-1">
                  Learn the basics at your own pace.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OUR APPROACH */}

      <section className="border-y border-white/5 bg-[#14171D]">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-[#E6B72B] text-sm font-bold uppercase tracking-widest">
              Our Approach
            </p>

            <h2 className="text-3xl font-extrabold mt-4">
              What We Believe In
            </h2>

            <p className="text-white/50 leading-8 mt-4">
              We want to create an online poker experience that welcomes new
              players while remaining enjoyable for people who already love
              the game.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12">
            {values.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-white/10 bg-[#1A1D24] p-7"
              >
                <div className="w-10 h-1 rounded-full bg-[#E6B72B]" />

                <h3 className="text-xl font-bold mt-6">{item.title}</h3>

                <p className="text-white/50 leading-7 mt-3">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LEARN POKER */}

      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="max-w-3xl">
          <p className="text-[#E6B72B] text-sm font-bold uppercase tracking-widest">
            Learn the Game
          </p>

          <h2 className="text-3xl md:text-4xl font-extrabold mt-4">
            A Better Understanding of Poker Starts with the Basics
          </h2>

          <p className="text-white/55 leading-8 mt-6">
            Learning poker is about more than memorizing card combinations.
            Understanding the betting rounds, table positions, and available
            actions can help you make more informed decisions during a hand.
            New players can begin by learning the rules of Texas Hold'em and
            becoming familiar with common poker terminology.
          </p>

          <p className="text-white/55 leading-8 mt-4">
            Our blog provides guides covering poker rules, hand rankings,
            beginner strategies, and useful terms. These resources are intended
            to make the game easier to understand, whether you are preparing
            for your first session or reviewing something you have already
            learned.
          </p>

          <Link
            href="/blog"
            className="inline-flex mt-7 text-[#E6B72B] font-bold hover:underline"
          >
            Explore Poker Guides →
          </Link>
        </div>
      </section>

      {/* RESPONSIBLE PLAY */}

      <section className="border-y border-white/5 bg-[#14171D]">
        <div className="max-w-4xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-extrabold">
            Enjoy Poker Responsibly
          </h2>

          <p className="text-white/50 leading-8 mt-5">
            Poker is a game that involves decisions, uncertainty, and
            competition. We encourage players to approach it as entertainment
            and learning. Take breaks when needed, play within your limits,
            and remember that no strategy can guarantee a win. Practice and
            patience are more valuable than chasing results.
          </p>
        </div>
      </section>

      {/* CTA */}

      <section className="max-w-4xl mx-auto px-6 py-20 text-center">
        <h2 className="text-3xl font-extrabold">
          Ready to Play Poker?
        </h2>

        <p className="text-white/50 mt-4 leading-7">
          Start a free game against bots, explore Texas Hold'em, and discover
          the world of PIKORA one hand at a time.
        </p>

        <Link
          href="/bot"
          className="inline-flex mt-7 px-8 py-3.5 rounded-xl bg-[#E6B72B] text-black font-bold hover:bg-[#f0c94c] transition"
        >
          Start Playing
        </Link>
      </section>

      <footer className="border-t border-white/5 py-7 text-center text-white/30 text-sm">
        © 2026 PIKORA. All rights reserved.
      </footer>
    </main>
  );
}
