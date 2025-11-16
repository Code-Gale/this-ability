export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold mb-6">Your Dashboard</h1>
      <section className="mb-10" aria-label="Overview Stats">
        <h2 className="text-xl font-semibold mb-3">Overview</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="bg-white border rounded p-4 text-sm">Total Raised: $0 (Stub)</div>
          <div className="bg-white border rounded p-4 text-sm">Donations Made: 0</div>
          <div className="bg-white border rounded p-4 text-sm">Active Campaigns: 0</div>
        </div>
      </section>
      <section className="mb-10" aria-label="My Campaigns">
        <h2 className="text-xl font-semibold mb-3">My Campaigns</h2>
        <p className="text-sm text-gray-600">Campaign management tools forthcoming.</p>
      </section>
      <section className="mb-10" aria-label="My Donations">
        <h2 className="text-xl font-semibold mb-3">My Donations</h2>
        <p className="text-sm text-gray-600">Donation history & receipts coming soon.</p>
      </section>
      <section aria-label="Settings" className="mb-10">
        <h2 className="text-xl font-semibold mb-3">Settings</h2>
        <p className="text-sm text-gray-600">Profile editing & preferences coming.</p>
      </section>
    </div>
  );
}
