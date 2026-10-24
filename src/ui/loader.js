/**
 * loader.js — Animated loading screen controller with progress counter.
 */

export class Loader {
  constructor() {
    this._el    = document.getElementById('loader');
    this._bar   = document.getElementById('loader-bar');
    this._count = document.getElementById('loader-count');
    this._prog  = 0;
  }

  setProgress(val) {
    this._prog = Math.min(val, 100);
    this._bar.style.width = `${this._prog}%`;
    const n = Math.floor(this._prog);
    this._count.textContent = String(n).padStart(3, '0');
  }

  hide(onDone) {
    this.setProgress(100);
    setTimeout(() => {
      this._el.style.opacity = '0';
      this._el.style.transition = 'opacity 0.8s ease';
      setTimeout(() => {
        this._el.style.display = 'none';
        if (onDone) onDone();
      }, 850);
    }, 300);
  }

  /**
   * Simulates loading progress over durationMs using setInterval
   * (more reliable than requestAnimationFrame in all environments).
   */
  simulateProgress(durationMs = 2000) {
    return new Promise(resolve => {
      const steps = 80;
      const interval = durationMs / steps;
      let step = 0;

      const timer = setInterval(() => {
        step++;
        // Ease-out curve: fast start, slow end
        const t = step / steps;
        const eased = 1 - Math.pow(1 - t, 2);
        this.setProgress(eased * 92); // Goes to 92%, final 8% on hide()

        if (step >= steps) {
          clearInterval(timer);
          resolve();
        }
      }, interval);
    });
  }
}
