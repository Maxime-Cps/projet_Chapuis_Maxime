import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Decorative city map drawn behind the form.
 * Purely visual: hidden from assistive technologies.
 */
@Component({
  selector: 'app-map-backdrop',
  host: { 'aria-hidden': 'true' },
  styleUrl: './map-backdrop.scss',
  templateUrl: './map-backdrop.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapBackdrop {}
