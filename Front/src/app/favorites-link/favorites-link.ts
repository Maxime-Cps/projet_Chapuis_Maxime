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
  styleUrl: './favorites-link.scss',
  templateUrl: './favorites-link.html',
})
export class FavoritesLink {
  readonly links = LINKS;
  readonly count = inject(Store).selectSignal(FavoritesState.countFavorites);
}
