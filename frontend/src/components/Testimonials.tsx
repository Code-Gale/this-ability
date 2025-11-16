import { FadeIn, ScaleOnHover } from './motion';

const quotes = [
  { name: 'Ada', text: 'Sharing my story here connected me to people who truly cared.', color: 'from-pink-200 to-pink-100' },
  { name: 'Sam', text: 'Donors funded my adaptive equipment within weeks.', color: 'from-amber-200 to-amber-100' },
  { name: 'Yemi', text: 'The awareness posts helped my community understand my needs.', color: 'from-sky-200 to-sky-100' },
];

export default function Testimonials() {
  return (
    <section aria-label="Testimonials" className="mx-auto max-w-7xl px-6">
      <FadeIn>
        <h2 className="text-2xl font-semibold mb-6">Stories of Hope</h2>
      </FadeIn>
      <div className="grid gap-6 md:grid-cols-3">
        {quotes.map((q, i) => (
          <FadeIn key={q.name} delay={i * 0.08}>
            <ScaleOnHover>
              <blockquote className={`rounded-2xl bg-gradient-to-b ${q.color} p-6 shadow-sm border border-white/50`}>
                <p className="text-sm mb-3">“{q.text}”</p>
                <footer className="text-xs text-gray-700">— {q.name}</footer>
              </blockquote>
            </ScaleOnHover>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
