import { useEffect, useState } from "react";

/** Live local time for the place in `timeZone`, so people know when a reply is likely. */
export function Clock({ timeZone }: { timeZone: string }) {
  const fmt = () =>
    new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone, hour12: false }).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = window.setInterval(() => setTime(fmt()), 15_000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeZone]);
  return (
    <time className="tabular-nums" suppressHydrationWarning>
      {time}
    </time>
  );
}
