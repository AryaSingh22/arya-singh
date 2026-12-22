import { Link, useLocation } from "react-router";

const NotFound = () => {
  const { pathname } = useLocation();
  return (
    <main className="wrap flex min-h-dvh flex-col items-start justify-center gap-5">
      <h1 className="font-display text-[clamp(40px,7vw,84px)] leading-none">Page not found</h1>
      <p className="max-w-md">Nothing lives at <span className="break-all font-mono text-gold">{pathname}</span>.</p>
      <Link to="/" className="call min-h-[52px] px-[26px]">Back home</Link>
    </main>
  );
};

export default NotFound;
