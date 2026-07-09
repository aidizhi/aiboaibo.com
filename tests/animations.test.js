import { describe, it, expect } from 'vitest';

describe('Animations CSS', () => {
  it('should have fadeIn keyframe defined', () => {
    const css = require('fs').readFileSync('./styles/animations.css', 'utf8');
    expect(css).toContain('@keyframes fadeIn');
    expect(css).toContain('@keyframes slideUp');
    expect(css).toContain('@keyframes bounce');
  });

  it('should have utility classes', () => {
    const css = require('fs').readFileSync('./styles/utilities.css', 'utf8');
    expect(css).toContain('.flex');
    expect(css).toContain('.grid');
  });
});
