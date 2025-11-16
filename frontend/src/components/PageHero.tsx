import { FadeIn } from './motion';

interface PageHeroProps {
  title: string;
  subtitle?: string;
  tag?: string;
  imageUrl?: string;
}

export default function PageHero({ title, subtitle, tag, imageUrl }: PageHeroProps) {
  return (
  <div className="relative overflow-hidden rounded-3xl border border-gray-100 bg-white/80 backdrop-blur-sm shadow-xl">
      {/* Ambient gradient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-10 -left-10 h-64 w-64 rounded-full bg-abilityPurple/20 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-72 w-72 rounded-full bg-abilityBlue/20 blur-3xl" />
      </div>
  <div className="grid gap-6 md:gap-10 md:grid-cols-2 items-center p-6 sm:p-8 md:p-10">
        <FadeIn>
          <div>
            {tag ? (
              <span className="inline-flex items-center text-[11px] px-2.5 py-1 rounded-full bg-abilityBlue/10 text-abilityBlue border border-abilityBlue/20 mb-3">
                {tag}
              </span>
            ) : null}
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 leading-tight tracking-tight">{title}</h1>
            {subtitle ? <p className="text-gray-700 leading-relaxed max-w-prose">{subtitle}</p> : null}
          </div>
        </FadeIn>
        {imageUrl ? (
          <FadeIn delay={0.08}>
            <div className="h-40 sm:h-48 md:h-56 rounded-2xl bg-gray-100 overflow-hidden">
              <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url(${imageUrl})` }} />
            </div>
          </FadeIn>
        ) : null}
      </div>
    </div>
  );
}
