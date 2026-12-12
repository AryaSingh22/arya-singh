import { Link, useLocation } from "react-router";

const NotFound = () => {
  const { pathname } = useLocation();
  return (
    <main className="grain flex min-h-dvh items-center justify-center px-6">
      <div className="max-w-md">
        <p className="label">[404] Not found</p>
        <h1 className="mt-4 font-serif text-6xl leading-none tracking-[-0.02em]">
          No block at <em className="break-all text-signal">{pathname}</em>
        </h1>
        <Link to="/" className="link mt-8 inline-block font-mono text-[13px] text-dim hover:text-ink">
          ← Back to the index
        </Link>
      </div>
    </main>
  );
};

export default NotFound;
