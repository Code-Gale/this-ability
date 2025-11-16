import { FadeIn } from './motion';

export default function NewsletterCTA() {
  return (
    <section aria-label="Join Community" className="mx-auto max-w-7xl px-6 mb-20">
      <FadeIn>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-abilityPurple to-abilityBlue p-10 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(255,255,255,.15),45%,rgba(255,255,255,0),60%,rgba(255,255,255,.15))] bg-[length:200%_100%] animate-shimmer" />
          <div className="relative">
            <h2 className="text-2xl font-semibold mb-2">Join the Community</h2>
            <p className="text-sm max-w-md text-white/85">Get updates on new campaigns, awareness articles, and impact milestones.</p>
          </div>
          <div className="relative flex gap-3">
            <input aria-label="Email address" type="email" placeholder="you@example.com" className="px-4 py-3 rounded-xl text-gray-900 shadow" />
            <button className="bg-white text-abilityBlue font-semibold px-6 py-3 rounded-xl shadow">Subscribe</button>
          </div>
        </div>
      </FadeIn>
    </section>
  );
}
