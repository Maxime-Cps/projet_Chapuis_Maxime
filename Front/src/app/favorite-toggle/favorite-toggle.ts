import { Component, computed, inject, input } from '@angular/core';
import { Store } from '@ngxs/store';
import { Pollution } from '../../interfaces/Pollution';
import { FavoritesState } from '../../states/favorites/favorites.state';
import { ToggleFavorite } from '../../states/favorites/favorites.actions';
import { Notifier } from '../../services/notifier';
import { FAVORITE_NOTICES } from '../../constants/messages';
import { Icon } from '../icon/icon';

/**
 * Star button pinning a pollution to the favorites, filled while pinned.
 * Placed on a `<button>` so the page styles it like its other icon buttons.
 *
 * @example <button [appFavoriteToggle]="pollution"></button>
 */
@Component({
  imports: [Icon],
  selector: 'button[appFavoriteToggle]',
  host: {
    type: 'button',
    class: 'icon-btn favorite-btn',
    '[attr.aria-pressed]': 'pinned()',
    '[attr.aria-label]': 'label()',
    '[title]': 'label()',
    '(click)': 'toggle()',
  },
  templateUrl: './favorite-toggle.html',
})
export class FavoriteToggle {
  private readonly store = inject(Store);
  private readonly notifier = inject(Notifier);
  private readonly ids = this.store.selectSignal(FavoritesState.favoriteIds);

  readonly pollution = input.required<Pollution>({ alias: 'appFavoriteToggle' });
  readonly pinned = computed(() => this.ids().has(this.pollution().id));
  readonly label = computed(() => {
    const action = this.pinned() ? 'Retirer des favoris' : 'Ajouter aux favoris';
    return `${action} : ${this.pollution().label}`;
  });

  toggle() {
    const pollution = this.pollution();
    const notice = this.pinned() ? FAVORITE_NOTICES.removed : FAVORITE_NOTICES.added;

    this.store.dispatch(new ToggleFavorite(pollution));
    this.notifier.show(notice(pollution.label));
  }
}
