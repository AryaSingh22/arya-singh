import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Project } from "@/content/site";
import { ProjectMedia } from "./ProjectMedia";

export function ProjectDetails({ project, onClose }: { project: Project; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} aria-labelledby="detail-title" className="details" data-lenis-prevent
      onClose={(event) => { if (!event.currentTarget.open) onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) ref.current?.close(); }}>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b-2 border-ink bg-paper py-3 pl-7 pr-4">
        <h3 id="detail-title" className="font-display text-2xl leading-tight">{project.name}</h3>
        <button type="button" className="grid h-11 w-11 shrink-0 place-items-center hover:bg-tint" aria-label="Close" onClick={() => ref.current?.close()}><X size={22} aria-hidden /></button>
      </div>
      <div className="flex flex-col gap-4 p-7">
        <p className="text-pretty">{project.summary}</p>
        <p className="font-mono text-sm leading-relaxed text-mute">{[...project.stack, project.status].filter(Boolean).join(", ")}</p>
        <ProjectMedia media={project.media} shots={project.shots} />
      </div>
    </dialog>
  );
}
