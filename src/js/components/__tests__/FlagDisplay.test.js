import { beforeAll, describe, expect, it } from 'vitest';
import { FlagDisplay } from '../FlagDisplay.js';

describe('FlagDisplay', () => {
  beforeAll(() => {
    window.matchMedia = () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {}
    });
  });

  it('renders an official 50-star flag', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);

    const display = new FlagDisplay(container);
    const stars = container.querySelectorAll('.us-flag__star');
    const stripes = container.querySelectorAll('.us-flag__stripe');

    expect(stars).toHaveLength(50);
    expect(stripes).toHaveLength(13);
    expect(container.querySelector('.us-flag__union')).not.toBeNull();
    expect(container.querySelector('.stars')).toBeNull();

    display.destroy();
    container.remove();
  });
});
