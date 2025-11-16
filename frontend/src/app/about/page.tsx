import PageHero from '../../components/PageHero';
import { FadeIn, ScaleOnHover } from '../../components/motion';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 space-y-10">
      <PageHero
        title="About This-Ability-of-Mine"
        subtitle="We celebrate ability over limitation through inclusive storytelling, transparent giving, and a community that rallies behind real people."
        tag="About"
        imageUrl="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1200&auto=format&fit=crop"
      />

      <div className="grid gap-6 md:grid-cols-2">
        <FadeIn>
          <div className="rounded-2xl bg-white p-6 border shadow-sm">
            <h2 className="text-xl font-semibold mb-2">Mission</h2>
            <p className="text-gray-700">Empowering every story, celebrating every strength. We uplift voices, remove barriers, and fund real needs with compassion and accountability.</p>
          </div>
        </FadeIn>
        <FadeIn delay={0.06}>
          <div className="rounded-2xl bg-white p-6 border shadow-sm">
            <h2 className="text-xl font-semibold mb-2">Vision</h2>
            <p className="text-gray-700">A global movement that reframes disability, centers dignity, and unlocks support where it matters most—together, transparently.</p>
          </div>
        </FadeIn>
      </div>

      <section aria-label="Founding Story" className="space-y-4">
        <FadeIn>
          <h2 className="text-2xl font-semibold">Our Story</h2>
        </FadeIn>
        <FadeIn delay={0.06}>
          <p className="text-gray-700 max-w-prose">Born from lived experiences and the belief that stories change hearts, we built a platform where representation meets action. We highlight journeys, needs, and wins—then channel community energy into direct, meaningful support.</p>
        </FadeIn>
      </section>

      <section aria-label="Core Values">
        <FadeIn>
          <h2 className="text-2xl font-semibold mb-4">Core Values</h2>
        </FadeIn>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {['Dignity','Inclusion','Transparency','Impact'].map((v, i) => (
            <FadeIn key={v} delay={i*0.05}>
              <ScaleOnHover>
                <div className="rounded-xl border bg-white p-4 shadow-sm text-center">{v}</div>
              </ScaleOnHover>
            </FadeIn>
          ))}
        </div>
      </section>

      <section aria-label="Team">
        <FadeIn>
          <h2 className="text-2xl font-semibold mb-4">Core Team</h2>
        </FadeIn>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1,2,3].map((n,i) => (
            <FadeIn key={n} delay={i*0.05}>
              <div className="rounded-2xl border bg-white p-4 shadow-sm">
                <div className="h-32 rounded-xl bg-gray-100 mb-3" style={{backgroundImage: 'url(https://images.unsplash.com/photo-1544723795-3fb6469f5b39?q=80&w=800&auto=format&fit=crop)', backgroundSize: 'cover', backgroundPosition: 'center'}} />
                <h3 className="font-semibold">Teammate {n}</h3>
                <p className="text-xs text-gray-600">Role • Advocate</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>
    </div>
  );
}
