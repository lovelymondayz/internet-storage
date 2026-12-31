import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="max-w-xl">
      <span className="index-tab index-tab-front">404</span>
      <div className="sheet rounded-tr-xl p-4 md:p-8">
        <h1 className="text-3xl font-semibold">There is no page here</h1>
        <p className="mt-2 text-text-muted">
          The address is wrong, or the page has moved.
        </p>
        <Link to="/" className="btn btn-primary mt-6">
          Go to your links
        </Link>
      </div>
    </div>
  );
}
