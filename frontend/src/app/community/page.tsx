import PageHero from '../../components/PageHero';
import { FadeIn, ScaleOnHover } from '../../components/motion';

export default function CommunityPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 space-y-10">
      <PageHero
        title="Community Hub"
        subtitle="Connect, learn, and lift together. Join mentorship circles, attend events, and spotlight abilities across our network."
        tag="Community"
        imageUrl="https://images.unsplash.com/photo-1520975922284-7b1a3ff90fb0?q=80&w=1200&auto=format&fit=crop"
      />

      <section aria-label="Mentorship" className="space-y-4">
        <FadeIn>
          <h2 className="text-2xl font-semibold">Mentorship Network</h2>
        </FadeIn>
        <div className="grid gap-4 md:grid-cols-3">
          {['Career Guidance','Accessibility in Tech','Advocacy & Policy'].map((t,i)=> (
            <FadeIn key={t} delay={i*0.05}>
              <ScaleOnHover>
                <div className="rounded-xl border bg-white p-4 shadow-sm">
                  <h3 className="font-medium">{t}</h3>
                  <p className="text-xs text-gray-600">Mentors available • Matching opens soon</p>
                </div>
              </ScaleOnHover>
            </FadeIn>
          ))}
        </div>
      </section>

      <section aria-label="Ability Spotlight" className="space-y-4">
        <FadeIn>
          <h2 className="text-2xl font-semibold">Ability of the Week</h2>
        </FadeIn>
        <FadeIn delay={0.06}>
          <div className="rounded-2xl border bg-white p-6 shadow-sm grid gap-6 md:grid-cols-2 items-center">
            <div className="h-48 rounded-xl bg-gray-100" style={{backgroundImage:'url(https://images.unsplash.com/photo-1551434678-e076c223a692?q=80&w=1200&auto=format&fit=crop)', backgroundSize:'cover', backgroundPosition:'center'}} />
            <div>
              <h3 className="font-semibold text-lg mb-2">Amina • Inclusive Design Advocate</h3>
              <p className="text-sm text-gray-700">Amina mentors early-career designers on building accessible products. Her story highlights how inclusive choices unlock independence and joy.</p>
            </div>
          </div>
        </FadeIn>
      </section>

      <section aria-label="Volunteer" className="space-y-4">
        <FadeIn>
          <h2 className="text-2xl font-semibold">Join as Volunteer</h2>
        </FadeIn>
        <div className="grid gap-4 md:grid-cols-3">
          {['Content Writing','Community Moderation','Fundraisers'].map((r,i)=> (
            <FadeIn key={r} delay={i*0.05}>
              <div className="rounded-xl border bg-white p-4 shadow-sm">
                <h3 className="font-medium">{r}</h3>
                <p className="text-xs text-gray-600">Sign-ups opening soon</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>
    </div>
  );
}
