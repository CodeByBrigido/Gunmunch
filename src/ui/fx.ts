/**
 * Small motion helpers for menus: number count-ups, toasts, flying icons
 * and a press "bump". All are cosmetic and respect reduced motion.
 */
const reduced = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 1234 → "1,234"; 12500 → "12.5K". */
export function fmt(n: number): string {
  const v = Math.floor(n);
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(v >= 10_000_000 ? 0 : 1).replace(/\.0$/, '')}M`;
  if (v >= 10_000) return `${(v / 1000).toFixed(v >= 100_000 ? 0 : 1).replace(/\.0$/, '')}K`;
  return v.toLocaleString('en-US');
}

/** Animates the number inside `el` from its current value to `to`. */
export function countUp(el: HTMLElement, to: number, ms = 700, from?: number): void {
  const start = from ?? Number(el.dataset.value ?? to);
  el.dataset.value = String(to);
  if (reduced() || start === to) {
    el.textContent = fmt(to);
    return;
  }
  const t0 = performance.now();
  const step = (now: number): void => {
    const k = Math.min(1, (now - t0) / ms);
    const e = 1 - (1 - k) ** 3;
    el.textContent = fmt(start + (to - start) * e);
    if (k < 1 && el.dataset.value === String(to)) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Restarts a CSS animation class (e.g. a bump on a currency pill). */
export function replay(el: Element | null, cls: string): void {
  if (!el) return;
  el.classList.remove(cls);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
}

let toastHost: HTMLElement | null = null;

/** Short message at the top that fades away. */
export function toast(root: HTMLElement, html: string, kind: 'info' | 'good' | 'bad' = 'info'): void {
  if (!toastHost || !toastHost.isConnected) {
    toastHost = document.createElement('div');
    toastHost.className = 'toast-host';
    root.appendChild(toastHost);
  }
  const t = document.createElement('div');
  t.className = `toast is-${kind}`;
  t.innerHTML = html;
  toastHost.appendChild(t);
  window.setTimeout(() => t.classList.add('is-out'), 1600);
  window.setTimeout(() => t.remove(), 2000);
}

/** Flies `count` copies of an icon from one element to another (coins to the wallet). */
export function flyIcons(root: HTMLElement, iconHtml: string, from: Element, to: Element | null, count = 6): void {
  if (!to || reduced()) return;
  const r = root.getBoundingClientRect();
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'fly-icon';
    el.innerHTML = iconHtml;
    const sx = a.left + a.width / 2 - r.left + (Math.random() - 0.5) * 60;
    const sy = a.top + a.height / 2 - r.top + (Math.random() - 0.5) * 40;
    const ex = b.left + b.width / 2 - r.left;
    const ey = b.top + b.height / 2 - r.top;
    el.style.left = `${sx}px`;
    el.style.top = `${sy}px`;
    root.appendChild(el);
    const delay = i * 55;
    el.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 0 },
        { transform: 'translate(-50%, -50%) scale(1.15)', opacity: 1, offset: 0.25 },
        { transform: `translate(calc(${ex - sx}px - 50%), calc(${ey - sy}px - 50%)) scale(0.6)`, opacity: 0.9 },
      ],
      { duration: 650, delay, easing: 'cubic-bezier(.5,-0.1,.7,1)', fill: 'forwards' },
    ).onfinish = () => el.remove();
  }
}

/** Escapes text for HTML templates (player-entered names). */
export function esc(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
