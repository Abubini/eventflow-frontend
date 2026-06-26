import { Link } from "react-router-dom";
import { Button } from "../components/common/Button";
import { Logo } from "../components/layout/Logo";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-bg px-4 text-center">
      <div className="mb-8">
        <Logo />
      </div>
      <p className="font-display text-6xl font-bold text-gold mb-3">404</p>
      <h1 className="font-display text-2xl font-bold text-text mb-2">Page not found</h1>
      <p className="text-text-secondary max-w-sm mb-8">
        This page doesn't exist, or the event you're looking for may have been removed.
      </p>
      <Link to="/">
        <Button>Back to home</Button>
      </Link>
    </div>
  );
}
