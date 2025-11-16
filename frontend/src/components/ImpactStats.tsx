import { FadeIn } from './motion';

function Stat({ label, value, colorClass }: { label: string; value: string; colorClass: string }) {
  return (
    <div className="rounded-2xl bg-gradient-to-b from-white to-white/60 p-6 border border-gray-100 shadow-sm">
      <div className={`text-4xl font-extrabold ${colorClass}`}>{value}</div>
      <div className="text-sm text-gray-600 mt-1">{label}</div>
    </div>
  );
}

export default function ImpactStats() {
  return (
    <section aria-label="Impact Stats" className="mx-auto max-w-7xl px-6">
      <FadeIn>
        <div className="rounded-3xl bg-white/70 backdrop-blur p-10 shadow-xl grid gap-6 md:grid-cols-3">
          <FadeIn delay={0.05}><Stat label="Funds Raised" value="$120K+" colorClass="text-abilityBlue" /></FadeIn>
          <FadeIn delay={0.1}><Stat label="Stories Shared" value="320" colorClass="text-abilityPurple" /></FadeIn>
          <FadeIn delay={0.15}><Stat label="Supporters" value="5,000+" colorClass="text-abilityBlue" /></FadeIn>
        </div>
      </FadeIn>
    </section>
  );
}
