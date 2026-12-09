import React from 'react';
import { COLOURS, STATUS_STYLES } from '../constants/campusData';

export function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] || STATUS_STYLES.Open;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}
    >
      {status}
    </span>
  );
}

export function TypeBadge({ type }) {
  const isLost = type === 'Lost';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold ${
        isLost
          ? 'bg-rose-50 text-rose-700 border border-rose-200'
          : 'bg-teal-50 text-teal-700 border border-teal-200'
      }`}
    >
      {type}
    </span>
  );
}

export function ColourSwatch({ colourName }) {
  const match = COLOURS.find(
    (c) => c.name.toLowerCase() === (colourName || '').toLowerCase()
  );
  const bg = match ? match.hex : '#cbd5e1';
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 font-medium">
      <span
        className={`w-3 h-3 rounded-full shrink-0 ${match?.border ? 'border border-slate-300' : ''}`}
        style={{ background: bg }}
      />
      {colourName || 'Unspecified'}
    </span>
  );
}
