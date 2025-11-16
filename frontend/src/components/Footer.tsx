export default function Footer() {
  return (
    <footer aria-label="Footer" className="bg-white border-t mt-16">
      <div className="mx-auto max-w-7xl px-4 py-10 grid gap-8 md:grid-cols-4 text-sm">
        <div>
          <h3 className="font-semibold mb-2">Mission</h3>
          <p>Empowering every story, celebrating every strength.</p>
        </div>
        <div>
          <h3 className="font-semibold mb-2">Explore</h3>
          <ul className="space-y-1">
            <li><a href="/campaigns">Campaigns</a></li>
            <li><a href="/awareness">Awareness</a></li>
            <li><a href="/community">Community</a></li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold mb-2">Transparency</h3>
          <ul className="space-y-1">
            <li><a href="/about">About</a></li>
            <li><a href="/transparency">Reports</a></li>
            <li><a href="/contact">Contact</a></li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold mb-2">Newsletter</h3>
          <p className="mb-2">Coming soon – stay informed.</p>
          <div className="text-xs text-gray-500">© {new Date().getFullYear()} This-Ability-of-Mine</div>
        </div>
      </div>
    </footer>
  );
}
