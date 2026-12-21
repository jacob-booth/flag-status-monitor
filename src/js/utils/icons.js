/**
 * Hand-drawn line icons. Kept as inline SVG so the chrome stays quiet and specific.
 */

const svg = (body) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;

export const ICONS = Object.freeze({
  refresh: svg(
    '<path d="M20 12a8 8 0 1 1-2.2-5.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M20 4.8V9h-4.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
  ),
  bell: svg(
    '<path d="M6.2 16.4h11.6l-1.1-1.7V10a4.7 4.7 0 0 0-9.4 0v4.7z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M10 16.6a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'
  ),
  bellOff: svg(
    '<path d="M6.2 16.4h11.6l-1.1-1.7V10a4.7 4.7 0 0 0-7.7-3.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M10 16.6a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4.5 4.5 19.5 19.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'
  ),
  sun: svg(
    '<circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3.4v1.8M12 18.8v1.8M3.4 12h1.8M18.8 12h1.8M5.8 5.8l1.3 1.3M16.9 16.9l1.3 1.3M18.2 5.8l-1.3 1.3M7.1 16.9l-1.3 1.3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'
  ),
  moon: svg(
    '<path d="M15.6 4.8A7.4 7.4 0 1 0 19.2 15 6 6 0 0 1 15.6 4.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'
  ),
  auto: svg(
    '<rect x="4" y="5.5" width="16" height="11" rx="1.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 19.2h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'
  ),
  history: svg(
    '<path d="M5 18.5V10M10 18.5V6.5M15 18.5v-5M20 18.5V8.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'
  ),
  settings: svg(
    '<circle cx="12" cy="12" r="2.3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 4.2v1.7M12 18.1v1.7M4.2 12h1.7M18.1 12h1.7M6.4 6.4l1.2 1.2M16.4 16.4l1.2 1.2M17.6 6.4l-1.2 1.2M7.6 16.4l-1.2 1.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'
  )
});

export const WREATH_SVG = `
<svg class="wreath" viewBox="0 0 80 80" aria-hidden="true" focusable="false">
  <circle cx="40" cy="40" r="22" fill="none" stroke="#1f3d2c" stroke-width="7.5"/>
  <circle cx="40" cy="40" r="22" fill="none" stroke="#2f5a3c" stroke-width="3.2" stroke-dasharray="3.4 4.2"/>
  <ellipse cx="27" cy="28" rx="6.5" ry="3.4" transform="rotate(-38 27 28)" fill="#244833"/>
  <ellipse cx="52" cy="27" rx="6.2" ry="3.2" transform="rotate(34 52 27)" fill="#1b3a2a"/>
  <ellipse cx="24" cy="46" rx="6.4" ry="3.3" transform="rotate(28 24 46)" fill="#2a5136"/>
  <ellipse cx="55" cy="48" rx="6.6" ry="3.4" transform="rotate(-30 55 48)" fill="#244833"/>
  <ellipse cx="40" cy="18.5" rx="6" ry="3.1" fill="#315c3e"/>
  <ellipse cx="40" cy="61.5" rx="6.2" ry="3.2" fill="#1f3d2c"/>
  <circle cx="31" cy="24" r="2.1" fill="#8c2f39"/>
  <circle cx="50" cy="23.5" r="1.8" fill="#9a3840"/>
  <circle cx="22.5" cy="41" r="1.9" fill="#8c2f39"/>
  <circle cx="57" cy="42" r="2" fill="#7a2832"/>
  <circle cx="36" cy="58" r="1.7" fill="#9a3840"/>
  <path d="M36 62c2.4 4.8 6.2 4.8 8.4 0" fill="none" stroke="#8c2f39" stroke-width="1.6" stroke-linecap="round"/>
</svg>
`;
