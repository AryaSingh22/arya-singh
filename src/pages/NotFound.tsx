import { Link, useLocation } from "react-router";

const NotFound = () => {
  const { pathname } = useLocation();
  return (
    <main className="grain flex min-h-dvh flex-col justify-between px-4 py-8 md:px-6">
      <p className="label">[404] Not found</p>
      <div>
        <h1 className="display text-[24vw] md:text-[17vw]">
          Orphan
          <br />
          <span className="outline-text">block</span>
        </h1>
        <p className="mt-6 max-w-md font-mono text-sm text-dim">
          Nothing points to <span className="break-all text-signal">{pathname}</span>. It isn&rsquo;t on this chain.
        </p>
      </div>
      <Link
        to="/"
        className="w-fit rounded-full bg-signal px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-void"
      >
        ← Back to genesis
      </Link>
    </main>
  );
};

export default NotFound;
