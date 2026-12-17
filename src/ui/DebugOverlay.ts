/** Debug modes, cycled with the small DBG button (no keyboard on mobile). */
export const DebugMode = { Off: 0, Readout: 1, ReadoutAndWorld: 2 } as const;
export type DebugMode = (typeof DebugMode)[keyof typeof DebugMode];

/**
 * Developer overlay: a text readout of performance and world metrics, plus a
 * flag the renderer uses to draw colliders and chunk borders.
 */
export class DebugOverlay {
  mode: DebugMode;
  /** Debug tools are invisible to players unless unlocked (?debug=1 or 5 taps on the timer). */
  private unlocked: boolean;
  private readonly readout: HTMLPreElement;
  private readonly button: HTMLButtonElement;
  private readonly stressButton: HTMLButtonElement;
  private readonly skipButton: HTMLButtonElement;
  private readonly evoButton: HTMLButtonElement;
  private readonly weaponButton: HTMLButtonElement;

  constructor(
    root: HTMLElement,
    startOn: boolean,
    /** Toggles the stress test; returns the new state. */
    onStress: () => boolean,
    /** Skips the mission clock forward (to test rushes and the boss quickly). */
    onSkip: () => void,
    /** Readies weapon evolutions and opens a level-up. */
    onEvolve: () => void,
    /** Adds the next weapon the run does not have (ignores the slot limit). */
    onAddWeapon: () => void,
  ) {
    this.unlocked = startOn;
    this.mode = startOn ? DebugMode.Readout : DebugMode.Off;

    this.readout = document.createElement('pre');
    this.readout.className = 'debug-readout';
    root.appendChild(this.readout);

    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.className = 'debug-button';
    this.button.textContent = 'DBG';
    this.button.setAttribute('aria-label', 'Cycle debug overlay');
    this.button.addEventListener('click', () => {
      this.mode = ((this.mode + 1) % 3) as DebugMode;
      this.applyVisibility();
    });
    root.appendChild(this.button);

    this.stressButton = document.createElement('button');
    this.stressButton.type = 'button';
    this.stressButton.className = 'debug-button debug-stress';
    this.stressButton.textContent = 'STRESS';
    this.stressButton.setAttribute('aria-label', 'Toggle enemy stress test');
    this.stressButton.addEventListener('click', () => {
      this.stressButton.classList.toggle('is-on', onStress());
    });
    root.appendChild(this.stressButton);

    this.skipButton = document.createElement('button');
    this.skipButton.type = 'button';
    this.skipButton.className = 'debug-button debug-skip';
    this.skipButton.textContent = '+30s';
    this.skipButton.setAttribute('aria-label', 'Skip 30 seconds of mission time');
    this.skipButton.addEventListener('click', onSkip);
    root.appendChild(this.skipButton);

    this.evoButton = document.createElement('button');
    this.evoButton.type = 'button';
    this.evoButton.className = 'debug-button debug-evo';
    this.evoButton.textContent = 'EVO';
    this.evoButton.setAttribute('aria-label', 'Ready weapon evolutions');
    this.evoButton.addEventListener('click', onEvolve);
    root.appendChild(this.evoButton);

    this.weaponButton = document.createElement('button');
    this.weaponButton.type = 'button';
    this.weaponButton.className = 'debug-button debug-weapon';
    this.weaponButton.textContent = 'W+';
    this.weaponButton.setAttribute('aria-label', 'Add a weapon');
    this.weaponButton.addEventListener('click', onAddWeapon);
    root.appendChild(this.weaponButton);
    this.applyVisibility();
  }

  get showWorld(): boolean {
    return this.mode === DebugMode.ReadoutAndWorld;
  }

  get showReadout(): boolean {
    return this.mode !== DebugMode.Off;
  }

  get isUnlocked(): boolean {
    return this.unlocked;
  }

  /** Secret toggle: shows or hides all debug tools. */
  toggleUnlocked(): void {
    this.unlocked = !this.unlocked;
    this.mode = this.unlocked ? DebugMode.Readout : DebugMode.Off;
    this.applyVisibility();
  }

  /** Called when a new run starts: the stress test is per run. */
  resetStress(): void {
    this.stressButton.classList.remove('is-on');
  }

  setText(text: string): void {
    if (this.showReadout) this.readout.textContent = text;
  }

  private applyVisibility(): void {
    this.readout.hidden = !this.showReadout;
    this.stressButton.hidden = !this.showReadout;
    this.skipButton.hidden = !this.showReadout;
    this.evoButton.hidden = !this.showReadout;
    this.weaponButton.hidden = !this.showReadout;
    this.button.classList.toggle('is-on', this.mode !== DebugMode.Off);
    this.button.hidden = !this.unlocked;
  }
}
