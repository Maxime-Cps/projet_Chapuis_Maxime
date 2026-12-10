import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideStore, Store } from '@ngxs/store';
import { of, throwError } from 'rxjs';
import { Favorites } from './favorites';
import { routes } from '../app.routes';
import { FavoritesLink } from '../favorites-link/favorites-link';
import { Pollution } from '../../interfaces/Pollution';
import { POLLUTION_TYPES } from '../../interfaces/PollutionType';
import { FavoritesState } from '../../states/favorites/favorites.state';
import { AddFavorite } from '../../states/favorites/favorites.actions';
import { Notifier } from '../../services/notifier';
import { PollutionApi } from '../../services/pollution-api';

describe('Favorites', () => {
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
  let api: { getAll: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    api = { getAll: vi.fn().mockReturnValue(of([PNEUS, FUMEE])) };

    await TestBed.configureTestingModule({
      imports: [Favorites, FavoritesLink],
      providers: [
        provideStore([FavoritesState]),
        provideRouter(routes),
        { provide: PollutionApi, useValue: api },
      ],
    }).compileComponents();

    store = TestBed.inject(Store);
  });

  afterEach(() => vi.restoreAllMocks());

  async function render(): Promise<ComponentFixture<Favorites>> {
    const fixture = TestBed.createComponent(Favorites);
    await fixture.whenStable();
    return fixture;
  }

  function labels(fixture: ComponentFixture<Favorites>): string[] {
    const items = fixture.nativeElement.querySelectorAll('.item-label') as NodeListOf<HTMLElement>;
    return Array.from(items, (item) => item.textContent!.trim());
  }

  function query<T extends HTMLElement>(fixture: ComponentFixture<unknown>, selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  it('should explain that there is no favorite yet', async () => {
    const fixture = await render();

    expect(query(fixture, '#favorites-empty').textContent).toContain('Aucun favori enregistré');
    expect(query(fixture, '#clear-favorites')).toBeNull();
  });

  it('should list the favorites with a pressed star', async () => {
    store.dispatch([new AddFavorite(PNEUS), new AddFavorite(FUMEE)]);
    const fixture = await render();

    expect(labels(fixture)).toEqual(['Pneus', 'Fumée']);
    expect(query(fixture, '.favorite-btn').getAttribute('aria-pressed')).toBe('true');
  });

  it('should show the current version of each favorite and drop deleted ones', async () => {
    store.dispatch([new AddFavorite(PNEUS), new AddFavorite(FUMEE)]);
    api.getAll.mockReturnValue(of([{ ...PNEUS, label: 'Pneus usés' }]));

    const fixture = await render();

    expect(labels(fixture)).toEqual(['Pneus usés']);
  });

  it('should keep the saved favorites when the API cannot be reached', async () => {
    store.dispatch(new AddFavorite(PNEUS));
    api.getAll.mockReturnValue(throwError(() => new Error('down')));

    const fixture = await render();

    expect(labels(fixture)).toEqual(['Pneus']);
  });

  it('should unpin a favorite from its star and say so', async () => {
    store.dispatch([new AddFavorite(PNEUS), new AddFavorite(FUMEE)]);
    const fixture = await render();

    query(fixture, '.favorite-btn').click();
    await fixture.whenStable();

    expect(labels(fixture)).toEqual(['Fumée']);
    expect(TestBed.inject(Notifier).message()).toContain('retiré des favoris');
  });

  it('should clear every favorite once confirmed', async () => {
    store.dispatch([new AddFavorite(PNEUS), new AddFavorite(FUMEE)]);
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const fixture = await render();

    query(fixture, '#clear-favorites').click();
    await fixture.whenStable();

    expect(labels(fixture)).toEqual([]);
    expect(query(fixture, '#favorites-empty')).not.toBeNull();
  });

  it('should keep the favorites when the purge is cancelled', async () => {
    store.dispatch(new AddFavorite(PNEUS));
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const fixture = await render();

    query(fixture, '#clear-favorites').click();
    await fixture.whenStable();

    expect(labels(fixture)).toEqual(['Pneus']);
  });

  it('should count the favorites in the header badge', async () => {
    const link = TestBed.createComponent(FavoritesLink);
    await link.whenStable();
    expect(query(link, '.badge').textContent).toContain('0');

    store.dispatch([new AddFavorite(PNEUS), new AddFavorite(FUMEE)]);
    await link.whenStable();

    expect(query(link, '.badge').textContent).toContain('2');
  });
});
