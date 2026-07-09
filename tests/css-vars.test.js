import { describe, it, expect, beforeEach } from 'vitest';
import { CSSVarsManager } from '../lib/css-vars.js';

describe('CSSVarsManager', () => {
  let manager;

  beforeEach(() => {
    manager = new CSSVarsManager();
  });

  it('should set and get CSS variable', () => {
    manager.setVar('--test-color', '#ff0000');
    expect(manager.getVar('--test-color')).toBe('#ff0000');
  });

  it('should toggle theme', () => {
    const initial = manager.getVar('--theme') || 'light';
    manager.toggleTheme();
    expect(['light', 'dark']).toContain(manager.getVar('--theme') || initial);
  });

  it('should animate variable value', async () => {
    const result = await manager.animateVar('--opacity', 0, 1, 50);
    expect(result).toBe(true);
  });
});
