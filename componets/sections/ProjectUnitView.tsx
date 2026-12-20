"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { Box, LayoutGrid } from "lucide-react";

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function isModelRequested() {
  return window.location.hash === "#building";
}

function showUnitsOnServer() {
  return false;
}

export default function ProjectUnitView({ children, model }: {
  children: ReactNode;
  model?: ReactNode;
}) {
  const showModel = useSyncExternalStore(subscribeToHash, isModelRequested, showUnitsOnServer);
  if (!model) return children;

  return (
    <>
      <div id="building" className="mb-5 scroll-mt-28">
        <button
          type="button"
          aria-expanded={showModel}
          aria-controls="project-model-panel"
          onClick={() => {
            window.history.pushState(null, "", showModel ? "#units" : "#building");
            window.dispatchEvent(new Event("hashchange"));
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#132431] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#254458]"
        >
          {showModel ? <LayoutGrid size={18} aria-hidden="true" /> : <Box size={18} aria-hidden="true" />}
          {showModel ? "العودة إلى عرض الشقق" : "استكشف المجسم التفاعلي"}
        </button>
      </div>
      {!showModel && children}
      <div id="project-model-panel" hidden={!showModel}>
        {showModel && model}
      </div>
    </>
  );
}
