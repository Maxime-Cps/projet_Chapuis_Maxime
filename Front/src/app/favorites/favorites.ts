import { Component, computed, inject, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Store } from '@ngxs/store';
import { FavoritesState } from '../../states/favorites/favorites.state';
import { ClearFavorites, RefreshFavorites } from '../../states/favorites/favorites.actions';
import { PollutionApi } from '../../services/pollution-api';
import { PollutionDeletion } from '../../services/pollution-deletion';
import { Notifier } from '../../services/notifier';
import { LINKS } from '../../constants/routes';
import { CLEAR_FAVORITES_CONFIRMATION, FAVORITE_NOTICES } from '../../constants/messages';
import { Icon } from '../icon/icon';
import { SignOut } from '../sign-out/sign-out';
import { FavoriteToggle } from '../favorite-toggle/favorite-toggle';
import { PollutionLevelPipe } from '../../pipes/pollution-level-pipe';
import { HighlightPollutionDirective } from '../../directives/highlight-pollution-directive';

/**
 * Pollutions pinned by the user, kept in localStorage by the favorites state.
 * Shown at once as saved, then updated from the API. Without the API, the saved version stays.
 */
@Component({
  imports: [
    DatePipe,
    RouterLink,
    Icon,
    SignOut,
    FavoriteToggle,
    PollutionLevelPipe,
    HighlightPollutionDirective,
  ],
  selector: 'app-favorites',
  styleUrl: './favorites.scss',
  templateUrl: './favorites.html',
})
export class Favorites implements OnInit {
  private readonly api = inject(PollutionApi);
  private readonly store = inject(Store);
  private readonly deletion = inject(PollutionDeletion);
  private readonly notifier = inject(Notifier);
  private readonly pinned = this.store.selectSignal(FavoritesState.favorites);

  readonly links = LINKS;

  /** Favorites not being deleted. */
  readonly favorites = computed(() => {
    const hidden = this.deletion.hiddenIds();
    return this.pinned().filter((p) => !hidden.has(p.id));
  });

  ngOnInit() {
    this.api.getAll().subscribe({
      next: (pollutions) => this.store.dispatch(new RefreshFavorites(pollutions)),
      error: () => undefined,
    });
  }

  clear() {
    if (!confirm(CLEAR_FAVORITES_CONFIRMATION)) {
      return;
    }

    this.store.dispatch(new ClearFavorites());
    this.notifier.show(FAVORITE_NOTICES.cleared);
  }
}
