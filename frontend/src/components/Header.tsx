import { Link } from "react-router-dom";
import { Globe, HardDrive } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-gray-950/70 border-b border-gray-800/50">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 h-14">
        <Link
          to="/"
          className="flex items-center gap-2 text-lg font-semibold tracking-tight hover:text-cyan-400 transition-colors"
        >
          <HardDrive className="w-6 h-6 text-cyan-400" />
          <span>InternetStorage</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm text-gray-400">
          <Link to="/" className="hover:text-gray-200 transition-colors">
            Home
          </Link>
        </nav>
      </div>
    </header>
  );
}