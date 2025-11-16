import PageHero from '../../components/PageHero';
import { FadeIn } from '../../components/motion';

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-12 space-y-10">
      <PageHero
        title="Get in touch"
        subtitle="Have a question, idea, or partnership in mind? We’d love to hear from you."
        tag="Contact"
        imageUrl="https://images.unsplash.com/photo-1501556466850-7c9fa1fccb4a?q=80&w=1200&auto=format&fit=crop"
      />

      <FadeIn>
        <form className="rounded-2xl border bg-white p-6 shadow-sm space-y-4" aria-label="Contact form">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-1">Name</label>
              <input id="name" className="w-full border rounded px-3 py-2" placeholder="Jane Doe" />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
              <input id="email" type="email" className="w-full border rounded px-3 py-2" placeholder="you@example.com" />
            </div>
          </div>
          <div>
            <label htmlFor="subject" className="block text-sm font-medium mb-1">Subject</label>
            <input id="subject" className="w-full border rounded px-3 py-2" placeholder="How can we help?" />
          </div>
          <div>
            <label htmlFor="message" className="block text-sm font-medium mb-1">Message</label>
            <textarea id="message" className="w-full border rounded px-3 py-2 h-40" placeholder="Your message" />
          </div>
          <button className="bg-gradient-to-r from-abilityPurple to-abilityBlue text-white px-6 py-2 rounded-xl">Send (Stub)</button>
        </form>
      </FadeIn>
    </div>
  );
}
