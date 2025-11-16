import PageHero from '../../components/PageHero';
import { FadeIn, ScaleOnHover } from '../../components/motion';

export default function TransparencyPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 space-y-10">
      <PageHero
        title="Radical Transparency"
        subtitle="Every naira and dollar is tracked. See how funds flow from donation to impact with open reports and verifiable partners."
        tag="Accountability"
        imageUrl="https://images.unsplash.com/photo-1535016120720-40c646be5580?q=80&w=1200&auto=format&fit=crop"
      />

      <section aria-label="Allocation" className="space-y-4">
        <FadeIn>
          <h2 className="text-2xl font-semibold">Allocation Snapshot</h2>
        </FadeIn>
        <FadeIn delay={0.06}>
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              { label: 'Direct Support', value: '72%' },
              { label: 'Community Programs', value: '18%' },
              { label: 'Ops & Security', value: '10%' },
            ].map((d, i) => (
              <ScaleOnHover key={d.label}>
                <div className="rounded-2xl border bg-white p-6 shadow-sm text-center">
                  <div className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-abilityPurple to-abilityBlue">{d.value}</div>
                  <p className="text-sm text-gray-600 mt-1">{d.label}</p>
                </div>
              </ScaleOnHover>
            ))}
          </div>
        </FadeIn>
      </section>

      <section aria-label="Reports">
        <FadeIn>
          <h2 className="text-2xl font-semibold mb-4">Reports</h2>
        </FadeIn>
        <div className="grid gap-4 md:grid-cols-2">
          {['2025 Annual Report','Fund Allocation Overview','Quarterly Impact (Q3)','Security & Compliance Note'].map((r,i)=> (
            <FadeIn key={r} delay={i*0.05}>
              <div className="rounded-xl border bg-white p-4 shadow-sm flex items-center justify-between">
                <div>
                  <h3 className="font-medium">{r}</h3>
                  <p className="text-xs text-gray-600">PDF coming soon</p>
                </div>
                <button className="text-abilityBlue text-sm">Preview</button>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      <section aria-label="Partners" className="space-y-4">
        <FadeIn>
          <h2 className="text-2xl font-semibold">Verified Partners</h2>
        </FadeIn>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1,2,3,4].map((n,i)=>(
            <FadeIn key={n} delay={i*0.05}>
              <div className="rounded-xl border bg-white p-4 shadow-sm h-24 grid place-items-center text-gray-600">Partner {n}</div>
            </FadeIn>
          ))}
        </div>
      </section>
    </div>
  );
}
