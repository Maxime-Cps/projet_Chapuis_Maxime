import { Component, computed, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import {
  lucideArrowLeft,
  lucideCheck,
  lucideChevronDown,
  lucideCopy,
  lucideFlame,
  lucideLayoutGrid,
  lucideList,
  lucideLogOut,
  lucideMapPin,
  lucideStar,
  lucideTrash2,
  lucideUpload,
  lucideUsers,
  lucideX,
} from '@ng-icons/lucide';

/** Lucide icons available in {@link Icon}, by their Lucide name. */
const ICONS = {
  'arrow-left': lucideArrowLeft,
  check: lucideCheck,
  'chevron-down': lucideChevronDown,
  copy: lucideCopy,
  flame: lucideFlame,
  'layout-grid': lucideLayoutGrid,
  list: lucideList,
  'log-out': lucideLogOut,
  'map-pin': lucideMapPin,
  star: lucideStar,
  'trash-2': lucideTrash2,
  upload: lucideUpload,
  users: lucideUsers,
  x: lucideX,
};

export type IconName = keyof typeof ICONS;

const ICON_SIZE = '18';
const ICON_STROKE = 2;

/**
 * Lucide icon at the site's single icon size and stroke.
 * Decorative: the parent control carries the accessible name.
 *
 * @example <app-icon name="trash-2" />
 */
@Component({
  imports: [NgIcon],
  selector: 'app-icon',
  host: { 'aria-hidden': 'true' },
  styles: `
    :host {
      display: inline-flex;
      flex: 0 0 auto;
    }
  `,
  template: `<ng-icon [svg]="svg()" [size]="size" [strokeWidth]="stroke" />`,
})
export class Icon {
  readonly name = input.required<IconName>();

  protected readonly svg = computed(() => ICONS[this.name()]);
  protected readonly size = ICON_SIZE;
  protected readonly stroke = ICON_STROKE;
}
