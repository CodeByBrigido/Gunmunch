/**
 * Keeps Gunmunch locked in portrait.
 *
 * Browsers can't reliably force orientation (the native app wrap will lock it
 * in its manifest). So when a phone rotates to landscape, the game root is
 * counter-rotated by exactly the screen angle: the game stays vertical on the
 * physical device, as if the rotation never happened. Where supported
 * (installed/fullscreen Android), the native Screen Orientation lock is also tried.
 *
 * Only applies to touch devices; desktop browsers show a phone-shaped column via CSS.
 */
export class OrientationLock {
  /** Rotation currently applied to the game root, in degrees (0, 90 or -90). */
  rotationDeg = 0;
  private readonly coarse = window.matchMedia('(pointer: coarse)');

  constructor(
    private readonly root: HTMLElement,
    private readonly onChange: () => void,
  ) {
    window.addEventListener('resize', this.apply);
    window.addEventListener('orientationchange', this.apply);
    screen.orientation?.addEventListener?.('change', this.apply);
    this.apply();
    this.tryNativeLock();
  }

  get rotationRad(): number {
    return (this.rotationDeg * Math.PI) / 180;
  }

  private tryNativeLock(): void {
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (o: string) => Promise<void>;
    };
    orientation?.lock?.('portrait').catch(() => {
      /* Not allowed outside fullscreen/installed apps: the CSS counter-rotation covers it. */
    });
  }

  /** Screen angle relative to the phone's natural portrait orientation. */
  private screenAngle(): number {
    const angle = screen.orientation?.angle;
    if (typeof angle === 'number') return angle;
    const legacy = (window as Window & { orientation?: number }).orientation;
    return typeof legacy === 'number' ? (legacy + 360) % 360 : 0;
  }

  private readonly apply = (): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    let rotation = 0;
    if (this.coarse.matches && w > h) {
      // Content rotated by the OS by `angle`; undo it so the game stays device-upright.
      rotation = this.screenAngle() === 270 ? 90 : -90;
    }
    const style = this.root.style;
    this.root.classList.toggle('lock-ccw', rotation === -90);
    this.root.classList.toggle('lock-cw', rotation === 90);
    if (rotation === 0) {
      style.removeProperty('width');
      style.removeProperty('height');
      style.removeProperty('transform');
    } else {
      style.width = `${h}px`;
      style.height = `${w}px`;
      style.transform = `translate(-50%, -50%) rotate(${rotation}deg)`;
    }
    if (rotation !== this.rotationDeg) {
      this.rotationDeg = rotation;
    }
    this.onChange();
  };
}
