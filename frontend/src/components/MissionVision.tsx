import { FadeIn, ScaleOnHover } from './motion';
import { SparklesIcon, GlobeAltIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';

export default function MissionVision() {
  return (
  <section aria-label="Mission and Vision" className="relative mx-auto max-w-7xl px-4 sm:px-6 -mt-10">
      {/* Ambient gradient orbs */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-16 -left-10 h-56 w-56 rounded-full bg-abilityPurple/20 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-72 w-72 rounded-full bg-abilityBlue/20 blur-3xl" />
      </div>

  <div className="grid gap-6 sm:gap-8 md:grid-cols-2">
        <FadeIn>
          <ScaleOnHover>
            <div className="group relative rounded-3xl p-[1px] bg-gradient-to-r from-abilityPurple via-abilityBlue to-emerald-400 shadow-xl">
              <div className="rounded-3xl bg-white/80 backdrop-blur-sm border border-white/50 p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-abilityPurple to-abilityBlue text-white grid place-items-center shadow-sm">
                    <SparklesIcon className="h-6 w-6" />
                  </div>
                  <h2 className="text-xl font-semibold">Our Mission</h2>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  Empower people with disabilities by giving voice, visibility, and direct support —
                  centering ability over limitation.
                </p>
                <ul className="mt-4 flex flex-wrap gap-2" aria-label="Mission pillars">
                  {['Voice','Visibility','Support','Dignity'].map(tag => (
                    <li key={tag} className="text-[11px] px-2.5 py-1 rounded-full bg-abilityPurple/10 text-abilityPurple border border-abilityPurple/20">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </ScaleOnHover>
        </FadeIn>

        <FadeIn delay={0.08}>
          <ScaleOnHover>
            <div className="group relative rounded-3xl p-[1px] bg-gradient-to-r from-cyan-400 via-abilityBlue to-abilityPurple shadow-xl">
              <div className="rounded-3xl bg-white/80 backdrop-blur-sm border border-white/50 p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-400 to-abilityBlue text-white grid place-items-center shadow-sm">
                    <GlobeAltIcon className="h-6 w-6" />
                  </div>
                  <h2 className="text-xl font-semibold">Our Vision</h2>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  A global movement where inclusive storytelling inspires compassion, drives awareness,
                  and unlocks transparent, impactful support.
                </p>
                <ul className="mt-4 flex flex-wrap gap-2" aria-label="Vision themes">
                  {['Inclusion','Transparency','Impact','Community'].map(tag => (
                    <li key={tag} className="text-[11px] px-2.5 py-1 rounded-full bg-abilityBlue/10 text-abilityBlue border border-abilityBlue/20">
                      {tag}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </ScaleOnHover>
        </FadeIn>
      </div>

      {/* CTAs */}
      <FadeIn delay={0.16}>
  <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href="/about" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-abilityPurple to-abilityBlue text-white px-5 py-2.5 shadow-sm focus:outline-none focus:ring-2 focus:ring-abilityBlue/50">
            Read our story
          </Link>
          <Link href="/community" className="inline-flex items-center gap-2 rounded-xl border border-abilityBlue/30 text-abilityBlue px-5 py-2.5 bg-white/70 backdrop-blur-sm hover:bg-white/90 focus:outline-none focus:ring-2 focus:ring-abilityBlue/40">
            Join the movement
          </Link>
        </div>
      </FadeIn>
    </section>
  );
}
