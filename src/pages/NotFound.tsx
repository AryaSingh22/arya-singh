import { Link, useLocation } from "react-router";

const NotFound = () => {
  const { pathname } = useLocation();
  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col justify-center px-5 md:px-8">
      <p className="label">404</p>
      <h1 className="mt-4 text-[40px] font-medium tracking-[-0.025em] md:text-[54px]">Page not found</h1>
      <p className="mt-4 max-w-md text-[15px] text-dim">
        Nothing lives at <span className="break-all font-mono text-bone">{pathname}</span>.
      </p>
      <Link to="/" className="link mt-8 w-fit text-[15px]">
        ← Back home
      </Link>
    </main>
  );
};

export default NotFound;
