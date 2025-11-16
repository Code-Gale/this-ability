"use client";
import Link from 'next/link';
import { FadeIn, ScaleOnHover } from './motion';
import { SparklesIcon, HeartIcon, PlusCircleIcon } from '@heroicons/react/24/solid';

export default function Hero() {
  return (
  <section aria-label="Hero" className="relative overflow-hidden text-white py-20 sm:py-24">
      {/* Gradient backdrop with floating orbs */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-abilityPurple via-abilityBlue to-indigo-600" />
      <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-white/10 blur-3xl animate-float" />
      <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-white/10 blur-3xl animate-float" />

  <div className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-12 md:gap-10 md:grid-cols-2 items-center">
        <FadeIn>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold leading-tight tracking-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-emerald-100 to-white/70">Empowering Every Story</span>
            <br />
            <span className="text-white/90">Celebrating Every Strength.</span>
          </h1>
          <p className="max-w-xl text-base sm:text-lg mt-6 text-white/80">
            A home for ability-centered storytelling, inclusive awareness, and transparent support.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <ScaleOnHover>
              <Link href="/create-campaign" className="inline-flex items-center gap-2 rounded-xl bg-white text-abilityBlue font-semibold px-6 py-3 shadow-lg shadow-black/10">
                <PlusCircleIcon className="h-5 w-5" /> Start a Campaign
              </Link>
            </ScaleOnHover>
            <ScaleOnHover>
              <Link href="/campaigns" className="inline-flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/30 px-6 py-3">
                <HeartIcon className="h-5 w-5" /> Donate Now
              </Link>
            </ScaleOnHover>
            <ScaleOnHover>
              <Link href="/awareness" className="inline-flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/30 px-6 py-3">
                <SparklesIcon className="h-5 w-5" /> Learn More
              </Link>
            </ScaleOnHover>
          </div>
          <div className="mt-10 grid grid-cols-3 gap-3 sm:gap-4 max-w-md sm:max-w-lg">
            {[
              { label: 'Raised', value: '$120k+' },
              { label: 'Stories', value: '320' },
              { label: 'Supporters', value: '5k+' },
            ].map((s, i) => (
              <FadeIn key={i} delay={0.1 * i}>
                <div className="rounded-2xl bg-white/10 p-4 text-center border border-white/20">
                  <div className="text-2xl font-bold">{s.value}</div>
                  <div className="text-xs text-white/70">{s.label}</div>
                </div>
              </FadeIn>
            ))}
          </div>
        </FadeIn>

        <FadeIn delay={0.15}>
          <div className="relative max-w-sm mx-auto md:mx-0 w-full">
            <div className="aspect-[4/3] rounded-3xl bg-white/10 border border-white/20 shadow-2xl overflow-hidden">
              <div className="h-full w-full bg-[url('https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center" />
            </div>
            <div className="absolute -bottom-6 left-4 sm:-left-6 bg-white text-abilityBlue rounded-2xl shadow-xl p-4 animate-fadeInUp w-[85%] sm:w-auto">
              <p className="text-xs sm:text-sm font-semibold">Real impact, real people.</p>
              <p className="text-[10px] sm:text-xs text-gray-600">Join a movement of compassion.</p>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
