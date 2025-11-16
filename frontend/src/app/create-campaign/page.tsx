export default function CreateCampaignPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-3xl font-bold mb-6">Start a Campaign</h1>
      <p className="text-sm text-gray-600 mb-6">Share your story and request support. Form submission & validation forthcoming.</p>
      <form className="space-y-4" aria-describedby="form-help">
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="title">Title</label>
          <input id="title" className="w-full border rounded px-3 py-2" placeholder="Campaign title" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="goal">Goal Amount (USD)</label>
          <input id="goal" type="number" min={1} className="w-full border rounded px-3 py-2" placeholder="5000" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="story">Story</label>
          <textarea id="story" className="w-full border rounded px-3 py-2 h-40" placeholder="Tell your story" />
        </div>
        <div className="flex items-center gap-2">
          <input id="consent" type="checkbox" aria-describedby="consent-desc" />
          <label htmlFor="consent" className="text-sm">I consent to publish my story publicly.</label>
        </div>
        <p id="consent-desc" className="text-[11px] text-gray-500">Your story will be reviewed by an admin before publication.</p>
        <button className="bg-abilityPurple text-white px-6 py-2 rounded">Submit (Stub)</button>
        <p id="form-help" className="text-[11px] text-gray-500">Submission sends for admin approval.</p>
      </form>
    </div>
  );
}
