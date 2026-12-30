
const shapes = {
  home:'<path d="M3 11 12 3l9 8v8a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2Z"/>',
  film:'<rect x="2.5" y="5" width="19" height="15" rx="3"/><path d="M3 10h18M8 5l-3 5m9-5-3 5m9-5-3 5"/><path d="M11 13v4l3-2Z" fill="currentColor" stroke-width="1.4"/>',
  flask:'<path d="M9 3h6m-5 0v6L4 18.4A1.8 1.8 0 0 0 5.6 21h12.8a1.8 1.8 0 0 0 1.6-2.6L14 9V3M7 14c4-3 6 3 10 0"/><circle cx="10" cy="17" r="1" stroke="none" fill="currentColor"/>',
  heart:'<path d="M20 5.7a5.5 5.5 0 0 0-7.8 0l-.2.2-.2-.2A5.52 5.52 0 0 0 4 13.5L12 21l8-7.5a5.5 5.5 0 0 0 0-7.8Z"/>',
  search:'<circle cx="10.25" cy="10.25" r="7.2"/><path d="m15.7 15.7 5.3 5.3"/>',
  history:'<path d="M2.8 11a9 9 0 1 1 2 7.1M2.8 5.5V11H8M12 7v5l3 2"/>',
  play:'<path fill="currentColor" stroke="none" d="M5 4.15c0-1.64 1.65-2.55 3.04-1.75l13.1 7.86a2.04 2.04 0 0 1 0 3.48L8.04 21.6A2.01 2.01 0 0 1 5 19.85Z"/>',
  shuffle:'<path d="M3 6h2c6.4 0 7.5 12 14 12h2m-3.5-3.4L21 18l-3.5 3.4M3 18h2c2 0 3.2-.9 4.7-3M14 9c1.6-2.4 2.8-3 5-3h2m-3.5-3.4L21 6l-3.5 3.4"/>',
  refresh:'<path d="M3.2 10a9 9 0 0 1 15.3-4.2L21 8.3m0-5.6v5.6h-5.5m5.3 5.7a9 9 0 0 1-15.3 4.2L3 15.7m0 5.6v-5.6h5.5"/>',
  x:'<path d="m6 6 12 12M6 18 18 6"/>',
  stack:'<rect x="3" y="7.5" width="18" height="13.5" rx="2.8"/><path d="M7 3.5h10m-6.5 8v5l4-2.5Z"/>',
  time:'<circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 2"/>',
  skip:'<path d="m5 5 11 7L5 19zM19 5v14" fill="currentColor"/>',
  back:'<path d="M19 5 8 12l11 7ZM5 5v14" fill="currentColor"/>',
  share:'<rect x="3" y="8.5" width="12.5" height="12.5" rx="2.2"/><path d="M9 5V4a1 1 0 0 1 1-1h8.8A2.2 2.2 0 0 1 21 5.2V14a1 1 0 0 1-1 1h-1"/>',
  list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>',
  subs:'<rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="M6 11h2m4 0h6M6 15h6m4 0h2"/>',
  tick:'<path d="M4.5 12.5 10 18l10-12"/>',
  expand:'<path d="M3.5 9V3.5H9m6 0h5.5V9m0 6v5.5H15m-6 0H3.5V15"/>',
  shrink:'<path d="M9 3.5V9H3.5M20.5 9H15V3.5M15 20.5V15h5.5M3.5 15H9v5.5"/>',
  bin:'<path d="M3 6h18M9 6V3h6v3M6 6l1.1 14a1 1 0 0 0 1 1h7.8a1 1 0 0 0 1-1L18 6m-8 4v7m4-7v7"/>',
  star:'<path d="M10.2 3.4a2 2 0 0 1 3.6 0l2.13 4.2 4.63.7a1.93 1.93 0 0 1 1.1 3.35l-3.4 3.29.83 4.57a1.92 1.92 0 0 1-2.8 2.04L12 19.25l-4.29 2.3a1.92 1.92 0 0 1-2.8-2.04l.83-4.57-3.4-3.29a1.93 1.93 0 0 1 1.1-3.35l4.63-.7Z" fill="#ffbe30" stroke="#f69c19" stroke-width="1.3"/><path d="m6.1 10.8 3.4-.5 1.7-3.4" stroke="#ffea86" stroke-width="1.8"/>',
  paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.5" ry="3.3" transform="rotate(-30 4 10)"/><ellipse cx="9" cy="5.5" rx="2.5" ry="3.5"/><ellipse cx="15" cy="5.5" rx="2.5" ry="3.5"/><ellipse cx="20" cy="10" rx="2.5" ry="3.3" transform="rotate(30 20 10)"/><path d="M6 14q6-8.6 12 0c5 6.7.1 9.1-3.5 7.4a6 6 0 0 0-5 0C5.9 23.1 1 20.7 6 14"/></g>'
};
export const icon=(name,size=20)=>'<svg class="ic i-'+name+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(shapes[name]||'')+'</svg>';
