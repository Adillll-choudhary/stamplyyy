import React from "react";

export function SiteFooter({ className = "" }: { className?: string }) {
  return (
    <footer
      className={`border-t border-slate-900/[0.06] py-7 text-center text-[12px] text-slate-600 ${className}`}
    >
      <p>
        Built by{" "}
        <a
          href="https://coldunestudio.com"
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-ink hover:text-cobalt transition-colors"
        >
          Coldune Studio
        </a>{" "}
        <span className="text-slate-400 mx-1">·</span>{" "}
        <a
          href="https://coldunestudio.com"
          target="_blank"
          rel="noreferrer"
          className="text-slate-500 hover:text-ink transition-colors"
        >
          coldunestudio.com
        </a>
      </p>
    </footer>
  );
}
