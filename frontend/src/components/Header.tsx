import type { EngineStatus } from "../hooks/useEngineStatus";

interface HeaderProps {
  engineStatus: EngineStatus;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}

const STATUS_DOT: Record<EngineStatus, string> = {
  online: "bg-emerald-400",
  checking: "bg-amber-400 animate-pulse",
  offline: "bg-red-400",
};

const STATUS_LABEL: Record<EngineStatus, string> = {
  online: "RAG engine online",
  checking: "Waking up the engine…",
  offline: "Engine offline",
};

export function Header({ engineStatus, onToggleSidebar, sidebarOpen }: HeaderProps) {
  return (
    <header className="h-12 border-b border-white/[0.06] flex items-center justify-between px-4 shrink-0 bg-[#0f1117]">
      <div className="flex items-center gap-2.5">
        {/* Mobile menu toggle */}
        <button
          onClick={onToggleSidebar}
          className="md:hidden w-7 h-7 flex items-center justify-center text-white/40 hover:text-white/70 transition-colors"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          )}
        </button>

        <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
          </svg>
        </div>
        <span className="font-semibold text-[15px] tracking-tight">Docent</span>
        <span className="hidden sm:block text-white/30 text-xs">AI Documentation Assistant</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[engineStatus]}`} />
          <span className="hidden sm:block text-xs text-white/50">
            {STATUS_LABEL[engineStatus]}
          </span>
        </div>
        <a
          href="https://github.com/OzmaKa/docent"
          target="_blank"
          rel="noreferrer"
          className="text-white/30 hover:text-white/70 transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z"/>
          </svg>
        </a>
      </div>
    </header>
  );
}