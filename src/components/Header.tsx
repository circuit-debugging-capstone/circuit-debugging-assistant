import logo from "../assets/logo.jpg";

export default function Header({
  user,
  onLogout,
}: {
  user: { username: string };
  onLogout: () => void;
}) {
  return (
    <header>
      <div className="flex items-center gap-4 p-4">
        <img src={logo} alt="logo" className="h-15 w-15 object-contain" />
        <h2 className="text-2xl font-bold">CircuitDebugger</h2>
        <h4 className="text-sm font-bold">Helps you debug your circuits</h4>
        <div className="flex flex-1 justify-end gap-4 items-center">
          <p>Let's debug, {user.username}!</p>
          <button onClick={onLogout} className="border px-4 py-2">
            Sign Out
          </button>
        </div>
      </div>
    </header>
  );
}
