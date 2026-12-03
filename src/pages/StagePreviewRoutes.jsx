import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function StagePlaceholderRoute({ stageNumber, title, description }) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
      <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 text-center shadow-xs">
        <span className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full">
          Scheduled Next • Stage {stageNumber}
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-4">
          {title}
        </h1>
        <p className="text-slate-600 mt-3 text-sm sm:text-base leading-relaxed max-w-xl mx-auto">
          {description}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/equipment"
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-sm px-6 py-3 rounded-xl transition"
          >
            <span>Browse Equipment Catalog</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-slate-950 hover:bg-slate-800 text-amber-400 font-bold text-sm px-6 py-3 rounded-xl transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
