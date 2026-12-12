
import type { Metadata } from "next";
import Link from "next/link";
import { blogPosts } from "@/lib/blogPosts";

export const metadata: Metadata = {
  title: "Poker Blog | Guides, Rules & Strategies",
  description:
    "Explore poker guides, Texas Hold'em rules, poker hand rankings, beginner strategies, and practical tips to improve your poker knowledge with PIKORA.",
  alternates: {
    canonical: "/blog",
  },
};

export default function BlogPage() {
  return (
    <main className="min-h-screen bg-[#0F1116] text-white">
      <section className="relative overflow-hidden border-b border-white/5">
        <div className="absolute w-[500px] h-[500px] bg-[#E6B72B]/10 blur-[140px] rounded-full -top-60 left-1/2 -translate-x-1/2" />

        <div className="relative max-w-6xl mx-auto px-6 py-24 text-center">
          <p className="text-[#E6B72B] uppercase tracking-[0.3em] text-sm font-bold">
            PIKORA Blog
          </p>

          <h1 className="text-4xl md:text-6xl font-black mt-5">
            Learn More About Poker
          </h1>

          <p className="max-w-2xl mx-auto mt-6 text-white/55 text-lg leading-8">
            Discover poker rules, hand rankings, beginner guides, and
            strategies to help you understand and enjoy the game.
            Whether you are learning your first poker rules or looking
            to improve your decisions, our articles provide clear
            explanations and practical information for every level.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[#E6B72B] text-sm font-bold uppercase tracking-widest">
              Latest Articles
            </p>

            <h2 className="text-3xl font-extrabold mt-3">
              Poker Guides & Articles
            </h2>
          </div>

          <p className="text-white/40 text-sm">
            {blogPosts.length} articles
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogPosts.map((post, index) => (
            <article
              key={post.slug}
              className="group flex flex-col rounded-2xl border border-white/10 bg-[#1A1D24] overflow-hidden hover:border-[#E6B72B]/40 transition"
            >
              <div className="h-44 relative bg-gradient-to-br from-[#29271D] via-[#1D211F] to-[#14171D] flex items-center justify-center overflow-hidden">
                <div className="absolute w-40 h-40 rounded-full bg-[#E6B72B]/10 blur-3xl group-hover:bg-[#E6B72B]/20 transition" />

                <span className="relative text-6xl font-black text-[#E6B72B]/80">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="absolute bottom-4 left-5 text-xs font-bold uppercase tracking-widest text-[#E6B72B]">
                  {post.category}
                </span>
              </div>

              <div className="flex flex-col flex-1 p-6">
                <div className="flex items-center gap-3 text-xs text-white/35">
                  <span>{post.date}</span>
                  <span>•</span>
                  <span>{post.readTime}</span>
                </div>

                <h3 className="text-xl font-bold mt-4 leading-7 group-hover:text-[#E6B72B] transition">
                  {post.title}
                </h3>

                <p className="text-white/50 text-sm leading-7 mt-3 flex-1">
                  {post.excerpt}
                </p>

                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-2 mt-6 text-[#E6B72B] text-sm font-bold hover:gap-3 transition-all"
                >
                  Read Article
                  <span>→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-12">
        <div className="grid md:grid-cols-2 gap-6">
          <article className="rounded-2xl border border-white/10 bg-[#1A1D24] p-7">
            <h2 className="text-xl font-bold text-[#E6B72B]">
              Learn Texas Hold'em Rules
            </h2>

            <p className="text-white/55 leading-8 mt-4 text-sm">
              Texas Hold'em is played with two private cards and five
              community cards. A hand moves through the pre-flop,
              flop, turn, river, and showdown stages. Learning when
              to check, call, raise, or fold is an important first
              step for anyone starting to play poker. Our beginner
              guides explain these stages and common actions in
              straightforward language.
            </p>
          </article>

          <article className="rounded-2xl border border-white/10 bg-[#1A1D24] p-7">
            <h2 className="text-xl font-bold text-[#E6B72B]">
              Understand Poker Hand Rankings
            </h2>

            <p className="text-white/55 leading-8 mt-4 text-sm">
              Knowing which poker hands are stronger helps you
              understand the showdown. From a Royal Flush and
              Straight Flush to Four of a Kind, Full House, pairs,
              and High Card, each combination has a specific rank.
              You can explore examples and learn how kickers and
              matching cards determine the winner when hands have
              the same category.
            </p>
          </article>

          <article className="rounded-2xl border border-white/10 bg-[#1A1D24] p-7">
            <h2 className="text-xl font-bold text-[#E6B72B]">
              Improve Your Poker Strategy
            </h2>

            <p className="text-white/55 leading-8 mt-4 text-sm">
              Poker strategy involves more than having good cards.
              Your position, starting hands, community cards, and
              opponents' actions can all influence a decision.
              Beginner strategy articles introduce these concepts
              and explain why patience and thoughtful decisions
              matter during a game.
            </p>
          </article>

          <article className="rounded-2xl border border-white/10 bg-[#1A1D24] p-7">
            <h2 className="text-xl font-bold text-[#E6B72B]">
              Build Your Poker Vocabulary
            </h2>

            <p className="text-white/55 leading-8 mt-4 text-sm">
              Understanding common poker terms makes it easier to
              follow a game. Learn the meaning of blinds, dealer
              button, pot, call, raise, fold, flop, turn, river,
              and showdown. Knowing this vocabulary helps new
              players understand table conversations and follow
              each stage of a Texas Hold'em hand.
            </p>
          </article>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="rounded-3xl border border-white/10 bg-[#1A1D24] p-8 md:p-12 text-center">
          <p className="text-[#E6B72B] text-sm font-bold uppercase tracking-widest">
            Practice What You Learn
          </p>

          <h2 className="text-3xl font-extrabold mt-4">
            Ready for Your Next Hand?
          </h2>

          <p className="text-white/50 mt-4 max-w-xl mx-auto leading-7">
            Put your poker knowledge into practice and enjoy a game
            against bots on PIKORA. Practice recognizing hand
            combinations, follow the betting rounds, and become
            more familiar with the flow of Texas Hold'em.
          </p>

          <Link
            href="/bot"
            className="inline-flex mt-7 px-8 py-3.5 rounded-xl bg-[#E6B72B] text-black font-bold hover:bg-[#f0c94c] transition"
          >
            Play Poker
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/5 py-7 text-center text-white/30 text-sm">
        © 2026 PIKORA. All rights reserved.
      </footer>
    </main>
  );
}
