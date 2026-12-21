import { describe, expect, it } from 'vitest';
import { createUSFlagSVG, getStarCenters, starPolygonPoints, US_FLAG } from '../usFlag.js';

describe('US flag geometry', () => {
  it('places exactly 50 stars in the official 6-5 staggered rows', () => {
    const stars = getStarCenters();
    expect(stars).toHaveLength(US_FLAG.STAR_COUNT);

    const counts = Array.from(
      { length: US_FLAG.STAR_ROWS },
      (_, row) => stars.filter((star) => star.row === row).length
    );
    expect(counts).toEqual([6, 5, 6, 5, 6, 5, 6, 5, 6]);
  });

  it('keeps every star inside the union using Executive Order spacing', () => {
    const radius = US_FLAG.STAR_DIAMETER / 2;

    getStarCenters().forEach((star, index) => {
      expect(star.x - radius).toBeGreaterThanOrEqual(0);
      expect(star.y - radius).toBeGreaterThanOrEqual(0);
      expect(star.x + radius).toBeLessThanOrEqual(US_FLAG.UNION_FLY + 0.002);
      expect(star.y + radius).toBeLessThanOrEqual(US_FLAG.UNION_HOIST + 0.002);

      if (index === 0) {
        expect(star.x).toBeCloseTo(US_FLAG.STAR_COL_INSET, 5);
        expect(star.y).toBeCloseTo(US_FLAG.STAR_ROW_INSET, 5);
      }
    });
  });

  it('draws a five-point star with one point facing up', () => {
    const points = starPolygonPoints(0, 0, 1).split(' ');
    expect(points).toHaveLength(10);

    const [topX, topY] = points[0].split(',').map(Number);
    expect(topX).toBeCloseTo(0, 4);
    expect(topY).toBeCloseTo(-1, 4);
  });

  it('renders 13 stripes, a blue union, and 50 star polygons', () => {
    const svg = createUSFlagSVG();
    expect(svg.match(/class="us-flag__stripe"/g)).toHaveLength(13);
    expect(svg).toContain('class="us-flag__union"');
    expect(svg.match(/class="us-flag__star"/g)).toHaveLength(50);
    expect(svg).toContain('viewBox="0 0 1.9 1"');
  });
});
