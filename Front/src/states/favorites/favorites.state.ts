import { DestroyRef, effect, inject, Injectable, Injector, untracked } from '@angular/core';
import { Action, NgxsOnInit, Selector, State, StateContext, StateToken } from '@ngxs/store';
import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';
import { Pollution } from '../../interfaces/Pollution';
import { AuthSession } from '../../services/auth-session';
import { FavoritesStorage } from './favorites.storage';
import {
  AddFavorite,
  ClearFavorites,
  RefreshFavorites,
  RemoveFavorite,
  ToggleFavorite,
} from './favorites.actions';

export interface FavoritesStateModel {
  items: Pollution[];
}

/** Name of the state, also its storage key (see `withNgxsStoragePlugin` in `app.config.ts`). */
export const FAVORITES_STATE_TOKEN = new StateToken<FavoritesStateModel>('favorites');

const DEFAULTS: FavoritesStateModel = { items: [] };

/**
 * Pollutions pinned by the signed-in user, newest last. Every handler replaces `items` with a new array.
 * Images are left out: they are data URLs, and a few dozen would fill localStorage.
 *
 *   AddFavorite ───────> items + pollution   (unless its id is there)
 *   RemoveFavorite ────> items - id
 *   ClearFavorites ────> []
 *   ToggleFavorite ────> Remove if pinned, Add otherwise
 *   RefreshFavorites ──> items replaced by their API version, deleted ones dropped
 *
 * Each user has their own stored favorites ({@link FavoritesStorage}): the state reloads them when the user changes.
 */
@State<FavoritesStateModel>({
  name: FAVORITES_STATE_TOKEN,
  defaults: DEFAULTS,
})
@Injectable()
export class FavoritesState implements NgxsOnInit {
  private readonly session = inject(AuthSession);
  private readonly storage = inject(FavoritesStorage);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  @Selector()
  static favorites(state: FavoritesStateModel): Pollution[] {
    return state.items;
  }

  @Selector()
  static countFavorites(state: FavoritesStateModel): number {
    return state.items.length;
  }

  /** Ids of the favorites, to tell whether a pollution is pinned: `ids.has(pollution.id)`. */
  @Selector()
  static favoriteIds(state: FavoritesStateModel): ReadonlySet<number> {
    return new Set(state.items.map((item) => item.id));
  }

  /** Reloads the stored favorites when another user signs in, the user signs out, or another tab changes them. */
  ngxsOnInit(ctx: StateContext<FavoritesStateModel>) {
    const stopWatching = this.storage.watch(FAVORITES_STATE_TOKEN.getName(), () =>
      ctx.setState(this.readStored()),
    );
    this.destroyRef.onDestroy(stopWatching);

    let loadedFor = this.userId();

    effect(
      () => {
        const userId = this.userId();
        if (userId === loadedFor) {
          return;
        }

        loadedFor = userId;
        untracked(() => ctx.setState(this.readStored()));
      },
      { injector: this.injector },
    );
  }

  @Action(AddFavorite)
  add(ctx: StateContext<FavoritesStateModel>, { pollution }: AddFavorite) {
    const { items } = ctx.getState();
    if (items.some((item) => item.id === pollution.id)) {
      return;
    }

    ctx.setState({ items: [...items, withoutImage(pollution)] });
  }

  @Action(RemoveFavorite)
  remove(ctx: StateContext<FavoritesStateModel>, { pollutionId }: RemoveFavorite) {
    const id = String(pollutionId);
    const items = ctx.getState().items.filter((item) => String(item.id) !== id);
    ctx.setState({ items });
  }

  @Action(ClearFavorites)
  clear(ctx: StateContext<FavoritesStateModel>) {
    ctx.setState(DEFAULTS);
  }

  @Action(RefreshFavorites)
  refresh(ctx: StateContext<FavoritesStateModel>, { pollutions }: RefreshFavorites) {
    const current = new Map(pollutions.map((pollution) => [pollution.id, pollution]));
    const items = ctx.getState().items.flatMap((item) => {
      const fresh = current.get(item.id);
      return fresh ? [withoutImage(fresh)] : [];
    });

    ctx.setState({ items });
  }

  @Action(ToggleFavorite)
  toggle(ctx: StateContext<FavoritesStateModel>, { pollution }: ToggleFavorite) {
    const pinned = ctx.getState().items.some((item) => item.id === pollution.id);
    const action = pinned ? new RemoveFavorite(pollution.id) : new AddFavorite(pollution);
    return ctx.dispatch(action);
  }

  private userId(): number | null {
    return this.session.user()?.id ?? null;
  }

  /** Favorites stored for the signed-in user, none when signed out or unreadable. */
  private readStored(): FavoritesStateModel {
    const stored = this.storage.getItem(FAVORITES_STATE_TOKEN.getName());
    return stored === null ? DEFAULTS : parseFavorites(stored);
  }
}

/** Persists the favorites per user in localStorage. Malformed stored values load as no favorites. */
export function withFavoritesStorage() {
  return withNgxsStoragePlugin({
    keys: [{ key: FAVORITES_STATE_TOKEN, engine: FavoritesStorage }],
    deserialize: parseFavorites,
  });
}

/** Stored favorites, or none when `stored` is not valid JSON of the expected shape (e.g. `null`, `{}`). */
function parseFavorites(stored: string): FavoritesStateModel {
  try {
    const value: unknown = JSON.parse(stored);
    return isModel(value) ? value : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

function withoutImage(pollution: Pollution): Pollution {
  return { ...pollution, image: '' };
}

function isModel(value: unknown): value is FavoritesStateModel {
  return (
    typeof value === 'object' &&
    value !== null &&
    Array.isArray((value as FavoritesStateModel).items)
  );
}
