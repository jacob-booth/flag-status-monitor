/**
 * Official U.S. flag geometry from Executive Order 10834.
 * All measurements are fractions of the hoist (flag height).
 */

export const US_FLAG = Object.freeze({
  HOIST: 1,
  FLY: 1.9,
  UNION_HOIST: 7 / 13,
  UNION_FLY: 0.76,
  STAR_ROW_INSET: 0.054,
  STAR_ROW_GAP: 0.054,
  STAR_COL_INSET: 0.063,
  STAR_COL_GAP: 0.063,
  STAR_DIAMETER: 0.0616,
  STRIPE: 1 / 13,
  STAR_COUNT: 50,
  STRIPE_COUNT: 13,
  STAR_ROWS: 9,
  RED: '#B22234',
  WHITE: '#FFFFFF',
  BLUE: '#3C3B6E'
});

const STAR_INNER_RATIO = 0.38196601125;

/**
 * Regular five-point star, one point up, as SVG polygon points.
 * @param {number} cx
 * @param {number} cy
 * @param {number} outerRadius
 * @returns {string}
 */
export function starPolygonPoints(cx, cy, outerRadius) {
  const innerRadius = outerRadius * STAR_INNER_RATIO;
  const points = [];

  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    points.push(`${x.toFixed(4)},${y.toFixed(4)}`);
  }

  return points.join(' ');
}

/**
 * Centers of the 50 stars in hoist units, origin at the flag's top-left.
 * Rows alternate 6 and 5 stars, matching the official staggered field.
 * @returns {{ row: number, col: number, x: number, y: number }[]}
 */
export function getStarCenters() {
  const stars = [];

  for (let row = 0; row < US_FLAG.STAR_ROWS; row += 1) {
    const sixStarRow = row % 2 === 0;
    const count = sixStarRow ? 6 : 5;
    const y = US_FLAG.STAR_ROW_INSET + row * US_FLAG.STAR_ROW_GAP;
    const x0 = sixStarRow ? US_FLAG.STAR_COL_INSET : US_FLAG.STAR_COL_INSET + US_FLAG.STAR_COL_GAP;
    const step = US_FLAG.STAR_COL_GAP * 2;

    for (let col = 0; col < count; col += 1) {
      stars.push({ row, col, x: x0 + col * step, y });
    }
  }

  return stars;
}

/**
 * @param {number} value
 * @returns {string}
 */
function fmt(value) {
  return Number(value.toFixed(4)).toString();
}

/**
 * Full Stars and Stripes SVG using official proportions and 50 five-point stars.
 * @param {{ className?: string, title?: string }} [options]
 * @returns {string}
 */
export function createUSFlagSVG(options = {}) {
  const className = options.className ? ` class="${options.className}"` : '';
  const title = options.title ? `<title>${options.title}</title>` : '';
  const stars = getStarCenters()
    .map(
      ({ x, y }) =>
        `<polygon class="us-flag__star" points="${starPolygonPoints(x, y, US_FLAG.STAR_DIAMETER / 2)}" fill="${US_FLAG.WHITE}"/>`
    )
    .join('');

  const stripes = Array.from({ length: US_FLAG.STRIPE_COUNT }, (_, index) => {
    const fill = index % 2 === 0 ? US_FLAG.RED : US_FLAG.WHITE;
    return `<rect class="us-flag__stripe" x="0" y="${fmt(index * US_FLAG.STRIPE)}" width="${US_FLAG.FLY}" height="${fmt(US_FLAG.STRIPE)}" fill="${fill}"/>`;
  }).join('');

  return `<svg${className} viewBox="0 0 ${US_FLAG.FLY} ${US_FLAG.HOIST}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${title}${stripes}<rect class="us-flag__union" x="0" y="0" width="${US_FLAG.UNION_FLY}" height="${fmt(US_FLAG.UNION_HOIST)}" fill="${US_FLAG.BLUE}"/>${stars}</svg>`;
}

/**
 * Square app icon with the official flag centered on a navy field.
 * @param {number} size
 * @returns {string}
 */
export function createUSFlagIconSVG(size) {
  const padding = size * 0.1;
  const flagWidth = size - padding * 2;
  const flagHeight = (flagWidth / US_FLAG.FLY) * US_FLAG.HOIST;
  const x = padding;
  const y = (size - flagHeight) / 2;
  const inner = createUSFlagSVG();
  const flagBody = inner.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${size}" height="${size}" rx="${fmt(size * 0.18)}" fill="#0f172a"/>
  <svg x="${fmt(x)}" y="${fmt(y)}" width="${fmt(flagWidth)}" height="${fmt(flagHeight)}" viewBox="0 0 ${US_FLAG.FLY} ${US_FLAG.HOIST}">
    ${flagBody}
  </svg>
</svg>`;
}
