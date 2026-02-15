"use client";

import { useState } from "react";
import { Correction } from "@/types";

interface CorrectionCardProps {
  corrections: Correction[];
}

export default function CorrectionCard({ corrections }: CorrectionCardProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2 flex items-center justify-between text-sm font-medium text-amber-800 hover:bg-amber-100 transition-colors"
      >
        <span>
          {corrections.length} correction{corrections.length !== 1 ? "s" : ""}
        </span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {isOpen && (
        <div className="px-3 pb-3 space-y-2">
          {corrections.map((c, i) => (
            <div key={i} className="text-sm">
              <div>
                <span className="text-red-600 line-through">{c.original}</span>
                {" → "}
                <span className="text-green-700 font-medium">{c.corrected}</span>
              </div>
              <p className="text-amber-700 text-xs mt-0.5">{c.explanation}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
