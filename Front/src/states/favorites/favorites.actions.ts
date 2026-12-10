import { Pollution } from '../../interfaces/Pollution';

/** Pins a pollution to the favorites. Ignored when its id is already there. */
export class AddFavorite {
  static readonly type = '[Favorites] Add';

  constructor(readonly pollution: Pollution) {}
}

/** Unpins the pollution with this id, e.g. `7` or `'7'` from a route parameter. */
export class RemoveFavorite {
  static readonly type = '[Favorites] Remove';

  constructor(readonly pollutionId: number | string) {}
}

/** Unpins every pollution. */
export class ClearFavorites {
  static readonly type = '[Favorites] Clear';
}

/** Unpins the pollution if it is a favorite, pins it otherwise. */
export class ToggleFavorite {
  static readonly type = '[Favorites] Toggle';

  constructor(readonly pollution: Pollution) {}
}

/** Replaces each favorite by its current version among `pollutions`, and drops those missing (deleted). */
export class RefreshFavorites {
  static readonly type = '[Favorites] Refresh';

  constructor(readonly pollutions: Pollution[]) {}
}
