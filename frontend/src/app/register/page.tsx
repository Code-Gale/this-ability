export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-sm px-6 py-16">
      <h1 className="text-2xl font-bold mb-6">Create Account</h1>
      <form className="space-y-4" aria-describedby="register-help">
        <div>
          <label htmlFor="name" className="block text-sm font-medium mb-1">Name</label>
          <input id="name" className="w-full border rounded px-3 py-2" placeholder="Jane Doe" />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-1">Email</label>
          <input id="email" type="email" className="w-full border rounded px-3 py-2" placeholder="you@example.com" />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-1">Password</label>
          <input id="password" type="password" className="w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label htmlFor="role" className="block text-sm font-medium mb-1">Role</label>
          <select id="role" className="w-full border rounded px-3 py-2">
            <option value="donor">Donor</option>
            <option value="contributor">Contributor</option>
          </select>
        </div>
        <button className="bg-abilityPurple text-white px-6 py-2 rounded w-full">Register (Stub)</button>
        <p id="register-help" className="text-[11px] text-gray-500">Email verification & password rules forthcoming.</p>
      </form>
    </div>
  );
}
