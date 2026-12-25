const s = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const eyes = '<circle cx="9.4" cy="10.2" r="1" fill="currentColor" stroke="none"/><circle cx="14.6" cy="10.2" r="1" fill="currentColor" stroke="none"/>';
export const I = {
  vanphongai: s('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="4" r="1.8"/><circle cx="5" cy="17" r="1.8"/><circle cx="19" cy="17" r="1.8"/><path d="M12 5.8V9M6.6 16l2.8-2.3M17.4 16l-2.8-2.3"/>'),
  thuky: s('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2Z"/><path d="M9.5 8h5M9.5 12h5"/>'),
  trainai: s('<path d="M12 6.5C10 5 7 4.6 3.5 5v13.5c3.5-.4 6.5 0 8.5 1.5 2-1.5 5-1.9 8.5-1.5V5C17 4.6 14 5 12 6.5ZM12 6.5V20"/>'),
  projtt: s('<path d="M4 5h16v11H11l-4.5 4v-4H4Z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01"/>'),
  kurotsuki: s('<path d="M19.5 14.5A8.5 8.5 0 1 1 10 4a6.8 6.8 0 0 0 9.5 10.5Z"/><path d="M17 4v4M15 6h4"/>'),
  rofa: s('<rect x="3" y="7.5" width="18" height="12" rx="2"/><path d="M8.5 7.5V5h7v2.5M3 12.5h18M12 11.5v2"/>'), lock: s('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
  globe: s('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17"/>'),
  thu: s('<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m4 7.5 8 6 8-6"/>'), x: s('<path d="M6 6l12 12M18 6 6 18"/>'),
  sao: s('<path d="M5 18 9 9l7 3 3-7M9 9 5 5M16 12l1 7"/><circle cx="9" cy="9" r="1.7" fill="currentColor"/><circle cx="16" cy="12" r="1.7" fill="currentColor"/><circle cx="5" cy="18" r="1.3" fill="currentColor"/><circle cx="19" cy="5" r="1.3" fill="currentColor"/>'),
  sodo: s('<circle cx="6" cy="6.5" r="2.6"/><circle cx="18" cy="9" r="2.6"/><circle cx="9.5" cy="18" r="2.6"/><path d="m8.5 7 6.9 1.4M6.9 9l1.8 6.5M16.4 11.1l-5.1 5"/>'),
  home: s('<path d="M4 11.5 12 4l8 7.5M6 10v10h12V10"/>'), back: s('<path d="M19 12H5M11 6l-6 6 6 6"/>'), next: s('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  plus: s('<path d="M12 5v14M5 12h14"/>'), minus: s('<path d="M5 12h14"/>'), left: s('<path d="M4 5v5h5"/><path d="M4.6 10A8 8 0 1 1 4 13.5"/>'), right: s('<path d="M20 5v5h-5"/><path d="M19.4 10A8 8 0 1 0 20 13.5"/>'),
  gio: s('<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.2l3.4 2"/>'), sang: s('<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 4v5M9.5 6.3 12 4l2.5 2.3M4.6 11.6l1.6 1.2M19.4 11.6l-1.6 1.2"/>'), chieu: s('<path d="M7 15a5 5 0 0 1 10 0Z" fill="currentColor"/><path d="M3 15h18M7 18.5h10M10 21.5h4M12 4.5v2.5M4.9 7.9l1.7 1.6M19.1 7.9l-1.7 1.6"/>'),
  sun: s('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>'), moon: s('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 7 7 0 0 0 20 14.5Z"/>'),
  cat: s(`<path d="M4.8 9.2 5.6 3.8l4.1 2.9a7.6 7.6 0 0 1 4.6 0l4.1-2.9.8 5.4a7.3 7.3 0 0 1-14.4 0Z"/>${eyes}<path d="m12 15.8-1.9 2.9L12 21l1.9-2.3Z" fill="currentColor" stroke="none"/>`),
  play: s('<path d="M7 4.5v15l12-7.5Z"/>'), stop: s('<rect x="6" y="6" width="12" height="12" rx="1.5"/>'), screen: s('<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/>'),
  code: s('<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/>'), bag: s('<path d="M5 8h14l-1 12H6ZM9 8a3 3 0 0 1 6 0"/>'),
};
