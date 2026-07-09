/**
 * css-vars.js
 * =====================================================================
 * CSS 自定义属性（CSS Variables）管理器 · CSS Art Studio
 * ---------------------------------------------------------------------
 * 一个零依赖的轻量工具类，用于在 JavaScript 中读写、监听、动画化
 * CSS 自定义属性（即 CSS 变量），并支持明暗主题切换。
 *
 * 能力一览：
 *   - setVar(name, value)        设置 CSS 变量
 *   - getVar(name)              读取 CSS 变量的计算值
 *   - observeVar(name, cb)       监听 CSS 变量变化（基于 MutationObserver）
 *   - toggleTheme(themes)       在多套主题间循环切换并持久化
 *   - animateVar(name, to, opt) 用 requestAnimationFrame 平滑过渡变量
 *
 * 兼容性：ES2022+，依赖标准 DOM API（document / getComputedStyle /
 *         MutationObserver / requestAnimationFrame），现代浏览器全支持。
 *
 * 用法示例：
 *   <script type="module" src="lib/css-vars.js"></script>
 *   import { cssVars } from './lib/css-vars.js';
 *   cssVars.setVar('primary', '#7c3aed');
 *   cssVars.animateVar('--primary', '#ec4899', { duration: 600 });
 *   cssVars.toggleTheme();            // 明 <-> 暗
 *   const off = cssVars.observeVar('primary', v => console.log(v)); off();
 * =====================================================================
 */

/**
 * 将值解析为可动画的结构。
 * 支持：数字（带单位，如 40px / 1.5rem / 0.8）、颜色（#hex / rgb()）。
 * 无法解析的值退化为 'raw' 类型，仅在动画结束时直接赋值。
 *
 * @param {string} value 待解析的原始值
 * @returns {{type:'number',value:number,unit:string}|{type:'color',r:number,g:number,b:number,a:number}|{type:'raw',value:string}}
 */
function parseValue(value) {
  if (value == null) {
    return { type: 'raw', value: '' };
  }

  const str = String(value).trim();

  // 颜色：#hex
  const hexMatch = str.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) {
      // #abc -> #aabbcc
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    return {
      type: 'color',
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
      a: 1,
    };
  }

  // 颜色：rgb() / rgba()
  const rgbMatch = str.match(/^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,]+([\d.]+))?\s*\)$/i);
  if (rgbMatch) {
    return {
      type: 'color',
      r: parseFloat(rgbMatch[1]),
      g: parseFloat(rgbMatch[2]),
      b: parseFloat(rgbMatch[3]),
      a: rgbMatch[4] != null ? parseFloat(rgbMatch[4]) : 1,
    };
  }

  // 数字（可带单位）
  const numMatch = str.match(/^(-?[\d.]+)\s*(px|rem|em|%|vh|vw|deg|s|ms)?$/);
  if (numMatch) {
    return {
      type: 'number',
      value: parseFloat(numMatch[1]),
      unit: numMatch[2] || '',
    };
  }

  // 退化为原始值
  return { type: 'raw', value: str };
}

/**
 * 将解析结构还原为可赋值的字符串。
 *
 * @param {object} parsed parseValue 的返回值
 * @returns {string}
 */
function formatValue(parsed) {
  if (parsed.type === 'number') {
    return `${parsed.value}${parsed.unit}`;
  }
  if (parsed.type === 'color') {
    return `rgba(${Math.round(parsed.r)}, ${Math.round(parsed.g)}, ${Math.round(parsed.b)}, ${parsed.a})`;
  }
  return parsed.value;
}

/**
 * 缓动函数集合。
 * t 为归一化进度 [0, 1]，返回新的进度。
 */
const easings = {
  linear: (t) => t,
  easeIn: (t) => t * t,
  easeOut: (t) => t * (2 - t),
  easeInOut: (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
  // 带轻微回弹的缓动
  bounce: (t) => {
    const n1 = 7.5625;
    const d1 = 2.75;
    if (t < 1 / d1) {
      return n1 * t * t;
    }
    if (t < 2 / d1) {
      return n1 * (t -= 1.5 / d1) * t + 0.75;
    }
    if (t < 2.5 / d1) {
      return n1 * (t -= 2.25 / d1) * t + 0.9375;
    }
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  },
};

/**
 * CSSVarsManager · CSS 自定义属性管理器
 */
class CSSVarsManager {
  /**
   * @param {Element} [root=document.documentElement] 默认操作根节点（:root）
   */
  constructor(root) {
    // SSR 安全：在非浏览器环境中退化为空操作对象
    if (typeof document === 'undefined') {
      this.root = null;
      return;
    }
    this.root = root || document.documentElement;
    /** @type {Map<string, MutationObserver>} 观察器实例表 */
    this._observers = new Map();
    /** @type {Map<string, string>} 变量最近值缓存（用于变化比对） */
    this._cache = new Map();
  }

  /**
   * 规范化变量名，统一以 `--` 开头。
   * @param {string} name 变量名
   * @returns {string}
   * @private
   */
  _normalize(name) {
    return name.startsWith('--') ? name : `--${name}`;
  }

  /**
   * 设置 CSS 自定义属性。
   *
   * @param {string} name  变量名（带不带 `--` 前缀均可）
   * @param {string|number} value 变量值
   * @param {Element} [target] 目标元素，默认为根节点
   * @returns {CSSVarsManager} 返回 this，便于链式调用
   */
  setVar(name, value, target) {
    if (!this.root) return this;
    const el = target || this.root;
    el.style.setProperty(this._normalize(name), value);
    return this;
  }

  /**
   * 读取 CSS 自定义属性的计算值。
   *
   * @param {string} name 变量名
   * @param {Element} [target] 目标元素，默认为根节点
   * @returns {string} 变量的计算值；未定义时返回空字符串
   */
  getVar(name, target) {
    if (!this.root || typeof getComputedStyle === 'undefined') return '';
    const el = target || this.root;
    return getComputedStyle(el).getPropertyValue(this._normalize(name)).trim();
  }

  /**
   * 移除 CSS 自定义属性。
   *
   * @param {string} name 变量名
   * @param {Element} [target] 目标元素，默认为根节点
   * @returns {CSSVarsManager}
   */
  removeVar(name, target) {
    if (!this.root) return this;
    const el = target || this.root;
    el.style.removeProperty(this._normalize(name));
    return this;
  }

  /**
   * 监听 CSS 自定义属性的变化。
   * 基于对元素 style 属性及 data-theme 属性的 MutationObserver 实现。
   *
   * @param {string} name 变量名
   * @param {(newValue:string, oldValue:string)=>void} callback 变化回调
   * @param {Element} [target] 目标元素，默认为根节点
   * @returns {() => void} 取消监听函数，调用即停止观察
   */
  observeVar(name, callback, target) {
    if (!this.root || typeof MutationObserver === 'undefined') {
      return () => {};
    }
    const el = target || this.root;
    const prop = this._normalize(name);
    const key = `${prop}@${el.tagName}`;

    // 初始缓存
    let last = this.getVar(prop, el);
    this._cache.set(key, last);

    const observer = new MutationObserver(() => {
      const current = this.getVar(prop, el);
      if (current !== last) {
        const previous = last;
        last = current;
        this._cache.set(key, current);
        callback(current, previous);
      }
    });

    // 观察 style 属性与 data-theme 属性的变化
    observer.observe(el, {
      attributes: true,
      attributeFilter: ['style', 'data-theme'],
    });

    this._observers.set(key, observer);

    // 返回取消监听函数
    return () => {
      observer.disconnect();
      this._observers.delete(key);
      this._cache.delete(key);
    };
  }

  /**
   * 在多套主题间循环切换主题，并写入 localStorage 持久化。
   * 通过设置根元素的 `data-theme` 属性实现，CSS 中可用 [data-theme="dark"] 覆盖变量。
   *
   * @param {string[]} [themes=['light','dark']] 主题列表
   * @param {string} [persistKey='theme'] localStorage 存储键
   * @returns {string} 切换后的主题名
   */
  toggleTheme(themes = ['light', 'dark'], persistKey = 'theme') {
    if (!this.root) return '';
    const current = this.getTheme(persistKey);
    const idx = themes.indexOf(current);
    const next = themes[(idx + 1) % themes.length];
    this.setTheme(next, persistKey);
    return next;
  }

  /**
   * 直接设置主题。
   *
   * @param {string} theme 主题名
   * @param {string} [persistKey='theme'] localStorage 存储键
   * @returns {CSSVarsManager}
   */
  setTheme(theme, persistKey = 'theme') {
    if (!this.root) return this;
    this.root.setAttribute('data-theme', theme);
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(persistKey, theme);
      } catch {
        // 隐私模式下 localStorage 可能不可用，静默忽略
      }
    }
    return this;
  }

  /**
   * 读取当前主题（优先 localStorage，其次 data-theme，默认 'light'）。
   *
   * @param {string} [persistKey='theme'] localStorage 存储键
   * @returns {string}
   */
  getTheme(persistKey = 'theme') {
    if (typeof localStorage !== 'undefined') {
      try {
        const stored = localStorage.getItem(persistKey);
        if (stored) return stored;
      } catch {
        // 忽略
      }
    }
    if (this.root) {
      return this.root.getAttribute('data-theme') || 'light';
    }
    return 'light';
  }

  /**
   * 用 requestAnimationFrame 平滑过渡一个 CSS 自定义属性。
   * 支持数字（带单位）与颜色（#hex / rgb）的插值。
   *
   * @param {string} name 变量名
   * @param {string|number} to 目标值
   * @param {Object} [options]
   * @param {number} [options.duration=400] 动画时长（毫秒）
   * @param {string} [options.easing='easeOut'] 缓动函数名
   * @param {Element} [options.target] 目标元素，默认为根节点
   * @param {() => void} [options.onComplete] 动画完成回调
   * @returns {() => void} 取消动画函数
   */
  animateVar(name, to, options = {}) {
    if (!this.root || typeof requestAnimationFrame === 'undefined') {
      // 不支持动画时直接设置为目标值
      this.setVar(name, to, options.target);
      return () => {};
    }

    const { duration = 400, easing = 'easeOut', target, onComplete } = options;
    const el = target || this.root;
    const prop = this._normalize(name);

    const fromParsed = parseValue(this.getVar(prop, el));
    const toParsed = parseValue(String(to));

    // 类型不一致或为 raw：无法插值，直接跳变
    if (fromParsed.type !== toParsed.type || toParsed.type === 'raw') {
      el.style.setProperty(prop, String(to));
      if (typeof onComplete === 'function') onComplete();
      return () => {};
    }

    const easeFn = easings[easing] || easings.easeOut;
    const start = performance.now();
    let rafId = 0;

    const tick = (now) => {
      const elapsed = now - start;
      const progress = duration <= 0 ? 1 : Math.min(elapsed / duration, 1);
      const eased = easeFn(progress);
      let current;

      if (toParsed.type === 'number') {
        const value = fromParsed.value + (toParsed.value - fromParsed.value) * eased;
        current = { type: 'number', value, unit: toParsed.unit || fromParsed.unit };
      } else {
        // color
        current = {
          type: 'color',
          r: fromParsed.r + (toParsed.r - fromParsed.r) * eased,
          g: fromParsed.g + (toParsed.g - fromParsed.g) * eased,
          b: fromParsed.b + (toParsed.b - fromParsed.b) * eased,
          a: fromParsed.a + (toParsed.a - fromParsed.a) * eased,
        };
      }

      el.style.setProperty(prop, formatValue(current));

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else if (typeof onComplete === 'function') {
        onComplete();
      }
    };

    rafId = requestAnimationFrame(tick);

    // 返回取消函数
    return () => cancelAnimationFrame(rafId);
  }
}

// 导出默认单例（绑定到 :root），以及类本身与工具函数
const cssVars = new CSSVarsManager();

export { cssVars, CSSVarsManager, parseValue, formatValue, easings };
export default cssVars;
