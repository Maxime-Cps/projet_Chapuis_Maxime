import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Store } from '@ngxs/store';
import { FavoritesState } from '../../states/favorites/favorites.state';
import { LINKS } from '../../constants/routes';
import { Icon } from '../icon/icon';

/** Link to the favorites page, with the number of favorites in a badge. */
@Component({
  imports: [RouterLink, Icon],
  selector: 'app-favorites-link',
  styles: `
    .badge {
      min-width: 1.5rem;
      margin-left: 0.25rem;
      padding: 0 0.25rem;
      font-family: var(--font-mono);
      font-size: var(--text-caption);
      line-height: 1.5rem;
      text-align: center;
      color: var(--muted);
      border: 1px solid var(--border);
      border-radius: var(--radius);
    }

    .badge.has-favorites {
      color: var(--on-accent);
      background: var(--accent);
      border-color: var(--accent);
    }
  `,
  template: `
    <a id="favorites-link" class="back" [routerLink]="links.favorites">
      <app-icon name="star" />Favoris
      <span class="badge" [class.has-favorites]="count() > 0">
        {{ count() }}<span class="visually-hidden"> enregistré(s)</span>
      </span>
    </a>
  `,
})
export class FavoritesLink {
  readonly links = LINKS;
  readonly count = inject(Store).selectSignal(FavoritesState.countFavorites);
}
