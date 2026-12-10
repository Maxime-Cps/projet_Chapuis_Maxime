import { DestroyRef, inject, Service, signal } from '@angular/core';

/** Time a notice stays on screen, in ms. */
export const NOTICE_DELAY_MS = 3000;

/** Short notice shown at the bottom of the screen, then cleared. A new notice replaces the current one. */
@Service()
export class Notifier {
  private timer: ReturnType<typeof setTimeout> | undefined;

  /** Notice on screen, null when none. */
  readonly message = signal<string | null>(null);

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  show(message: string) {
    clearTimeout(this.timer);
    this.message.set(message);
    this.timer = setTimeout(() => this.message.set(null), NOTICE_DELAY_MS);
  }
}
