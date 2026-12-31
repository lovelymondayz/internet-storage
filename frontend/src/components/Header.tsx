import { Link } from "react-router-dom";
import Mark from "./Mark";

export default function Header() {
  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center px-4 md:px-8">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2 text-lg font-semibold transition-colors duration-fast hover:text-primary"
        >
          <Mark className="size-8" />
          InternetStorage
        </Link>
      </div>
    </header>
  );
}
