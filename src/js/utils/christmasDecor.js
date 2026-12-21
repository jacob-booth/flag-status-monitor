/**
 * Christmas scene dressing: snow, frost, and practical light.
 * Decorations stay out of the accessibility tree.
 */

const SCENE_ID = 'christmas-scene';
const FLAKE_COUNT = 48;

/**
 * @param {number} index
 * @returns {string}
 */
function flakeMarkup(index) {
  const left = Math.min(98, ((index * 37) % 100) + (index % 7) * 0.35);
  const delay = ((index * 0.47) % 14).toFixed(2);
  const duration = (11 + (index % 9) * 1.25).toFixed(2);
  const size = (2.2 + (index % 6) * 1.15).toFixed(2);
  const drift = ((index % 2 === 0 ? 1 : -1) * (10 + (index % 5) * 6)).toFixed(1);
  const opacity = (0.28 + (index % 5) * 0.1).toFixed(2);
  const blur = index % 4 === 0 ? '1.4px' : '0.2px';

  return `<span class="christmas-flake" style="--flake-left:${left.toFixed(2)}%;--flake-delay:${delay}s;--flake-duration:${duration}s;--flake-size:${size}px;--flake-drift:${drift}px;--flake-opacity:${opacity};--flake-blur:${blur}"></span>`;
}

/**
 * Mount or remove Christmas decorations for the active season.
 * @param {HTMLElement} [root]
 * @param {'christmas'|'new-year'|'winter'|null} theme
 */
export function syncChristmasDecorations(root = document.body, theme = null) {
  if (!root) return;

  const existingScene = root.querySelector(`#${SCENE_ID}`);

  if (theme !== 'christmas') {
    existingScene?.remove();
    root.querySelector('.flag-section')?.classList.remove('flag-section--christmas');
    return;
  }

  if (!existingScene) {
    const scene = document.createElement('div');
    scene.id = SCENE_ID;
    scene.className = 'christmas-scene';
    scene.setAttribute('aria-hidden', 'true');
    scene.innerHTML = `
      <div class="christmas-frost"></div>
      <div class="christmas-snow">${Array.from({ length: FLAKE_COUNT }, (_, index) => flakeMarkup(index)).join('')}</div>
    `;
    root.prepend(scene);
  }

  root.querySelector('.flag-section')?.classList.add('flag-section--christmas');
}
