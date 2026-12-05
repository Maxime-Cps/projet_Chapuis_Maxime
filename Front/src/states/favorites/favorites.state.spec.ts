import { TestBed } from '@angular/core/testing';
import { provideStore, Store } from '@ngxs/store';
import { FavoritesState, withFavoritesStorage } from './favorites.state';
import {
  AddFavorite,
  ClearFavorites,
  RefreshFavorites,
  RemoveFavorite,
  ToggleFavorite,
} from './favorites.actions';
import { AuthSession } from '../../services/auth-session';
import { User } from '../../interfaces/User';
import { Pollution } from '../../interfaces/Pollution';
import { POLLUTION_TYPES } from '../../interfaces/PollutionType';

describe('FavoritesState', () => {
  const PNEUS: Pollution = {
    id: 7,
    label: 'Pneus',
    type: POLLUTION_TYPES[2],
    description: '',
    date: '2026-10-01T10:00',
    place: 'Lyon',
    latitude: '45.76',
    longitude: '4.83',
    image: '',
    dangerLevel: 30,
  };
  const FUMEE: Pollution = { ...PNEUS, id: 8, label: 'Fumée' };

  let store: Store;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideStore([FavoritesState])] });
    store = TestBed.inject(Store);
  });

  const favorites = () => store.selectSnapshot(FavoritesState.favorites);

  it('should start empty', () => {
    expect(favorites()).toEqual([]);
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(0);
  });

  it('should add a pollution once', () => {
    store.dispatch(new AddFavorite(PNEUS));
    store.dispatch(new AddFavorite(PNEUS));

    expect(favorites()).toEqual([PNEUS]);
    expect(store.selectSnapshot(FavoritesState.countFavorites)).toBe(1);
  });

  it('should replace the array instead of mutating it', () => {
    store.dispatch(new AddFavorite(PNEUS));
    const before = favorites();

    store.dispatch(new AddFavorite(FUMEE));

    expect(before).toEqual([PNEUS]);
    expect(favorites()).toEqual([PNEUS, FUMEE]);
  });

  it('should remove a pollution by number or string id', () => {
    store.dispatch([new AddFavorite(PNEUS), new AddFavorite(FUMEE)]);

    store.dispatch(new RemoveFavorite(PNEUS.id));
    expect(favorites()).toEqual([FUMEE]);

    store.dispatch(new RemoveFavorite(String(FUMEE.id)));
    expect(favorites()).toEqual([]);
  });

  it('should clear every favorite', () => {
    store.dispatch([new AddFavorite(PNEUS), new AddFavorite(FUMEE)]);

    store.dispatch(new ClearFavorites());

    expect(favorites()).toEqual([]);
  });

  it('should keep pinned pollutions without their image', () => {
    store.dispatch(new AddFavorite({ ...PNEUS, image: 'data:image/jpeg;base64,AAAA' }));

    expect(favorites()).toEqual([PNEUS]);
  });

  it('should refresh favorites from the reports of the API and drop deleted ones', () => {
    store.dispatch([new AddFavorite(PNEUS), new AddFavorite(FUMEE)]);
    const renamed = { ...PNEUS, label: 'Pneus usés', image: 'data:image/jpeg;base64,AAAA' };

    store.dispatch(new RefreshFavorites([renamed]));

    expect(favorites()).toEqual([{ ...renamed, image: '' }]);
  });

  it('should toggle a pollution in and out', () => {
    store.dispatch(new ToggleFavorite(PNEUS));
    expect(store.selectSnapshot(FavoritesState.favoriteIds).has(PNEUS.id)).toBe(true);

    store.dispatch(new ToggleFavorite(PNEUS));
    expect(store.selectSnapshot(FavoritesState.favoriteIds).has(PNEUS.id)).toBe(false);
  });
});

describe('FavoritesState persistence', () => {
  const ADA: User = { id: 1, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' };
  const ALAN: User = { id: 2, firstName: 'Alan', lastName: 'Turing', email: 'alan@example.com' };
  const PNEUS: Pollution = {
    id: 7,
    label: 'Pneus',
    type: POLLUTION_TYPES[2],
    description: '',
    date: '2026-10-01T10:00',
    place: 'Lyon',
    latitude: '45.76',
    longitude: '4.83',
    image: '',
    dangerLevel: 30,
  };
  const FUMEE: Pollution = { ...PNEUS, id: 8, label: 'Fumée' };

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideStore([FavoritesState], withFavoritesStorage())],
    });
  });

  const favorites = () => TestBed.inject(Store).selectSnapshot(FavoritesState.favorites);

  /** Changes the signed-in user, then lets the state follow. */
  function signIn(user: User | null) {
    const session = TestBed.inject(AuthSession);
    if (user) {
      session.start({ user, token: 'signed-token' });
    } else {
      session.end();
    }

    TestBed.tick();
  }

  it('should store the favorites of the signed-in user under their own key', () => {
    signIn(ADA);

    TestBed.inject(Store).dispatch(new AddFavorite(PNEUS));

    expect(JSON.parse(localStorage.getItem('favorites.1')!)).toEqual({ items: [PNEUS] });
    expect(localStorage.getItem('favorites')).toBeNull();
  });

  it('should restore the favorites of the signed-in user on reload', () => {
    localStorage.setItem('favorites.1', JSON.stringify({ items: [PNEUS] }));
    sessionStorage.setItem('auth.session', JSON.stringify({ user: ADA, token: 'signed-token' }));

    expect(favorites()).toEqual([PNEUS]);
  });

  it('should show each user only their own favorites', () => {
    signIn(ADA);
    TestBed.inject(Store).dispatch(new AddFavorite(PNEUS));

    signIn(null);
    expect(favorites()).toEqual([]);

    signIn(ALAN);
    expect(favorites()).toEqual([]);
    TestBed.inject(Store).dispatch(new AddFavorite(FUMEE));

    signIn(ADA);
    expect(favorites()).toEqual([PNEUS]);
  });

  it.each(['null', '{}', '{', '{"items":7}'])('should start empty when %s is stored', (stored) => {
    localStorage.setItem('favorites.1', stored);
    sessionStorage.setItem('auth.session', JSON.stringify({ user: ADA, token: 'signed-token' }));

    expect(favorites()).toEqual([]);
    expect(TestBed.inject(Store).selectSnapshot(FavoritesState.countFavorites)).toBe(0);
  });

  it('should reload the favorites changed in another tab', () => {
    signIn(ADA);
    TestBed.inject(Store).dispatch(new AddFavorite(PNEUS));

    const otherTab = JSON.stringify({ items: [PNEUS, FUMEE] });
    localStorage.setItem('favorites.1', otherTab);
    window.dispatchEvent(new StorageEvent('storage', { key: 'favorites.1', newValue: otherTab }));

    expect(favorites()).toEqual([PNEUS, FUMEE]);
  });

  it('should ignore the favorites of another user changed in another tab', () => {
    signIn(ADA);
    TestBed.inject(Store).dispatch(new AddFavorite(PNEUS));

    const otherUser = JSON.stringify({ items: [FUMEE] });
    localStorage.setItem('favorites.2', otherUser);
    window.dispatchEvent(new StorageEvent('storage', { key: 'favorites.2', newValue: otherUser }));

    expect(favorites()).toEqual([PNEUS]);
  });
});
