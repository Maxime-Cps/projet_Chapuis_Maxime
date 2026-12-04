const REPORT = '';
const LIST = 'pollutions';
const SIGN_UP = 'signup';
const LOGIN = 'login';
const EDIT = 'edit';
const USERS = 'users';
const FAVORITES = 'favoris';

/** Name of the route parameter holding a pollution id. */
export const ID_PARAM = 'id';

/** Query parameter holding the page to open once signed in, e.g. `/signup?redirect=%2Fusers`. */
export const REDIRECT_PARAM = 'redirect';

/** Path patterns for the router configuration. */
export const ROUTE_PATHS = {
  report: REPORT,
  list: LIST,
  detail: `${LIST}/:${ID_PARAM}`,
  edit: `${LIST}/:${ID_PARAM}/${EDIT}`,
  users: USERS,
  favorites: FAVORITES,
  signUp: SIGN_UP,
  login: LOGIN,
} as const;

/** Browser tab title of each page. */
export const PAGE_TITLES = {
  report: 'Signaler une pollution',
  list: 'Pollutions signalées',
  detail: 'Détail du signalement',
  edit: 'Modifier le signalement',
  users: 'Utilisateurs',
  favorites: 'Mes favoris',
  signUp: 'Créer un compte',
  login: 'Se connecter',
} as const;

/**
 * Absolute URLs for links and navigation, built from the same segments as {@link ROUTE_PATHS}.
 *
 * @example <a [routerLink]="links.detail(3)"> → /pollutions/3
 */
export const LINKS = {
  report: `/${REPORT}`,
  list: `/${LIST}`,
  users: `/${USERS}`,
  favorites: `/${FAVORITES}`,
  signUp: `/${SIGN_UP}`,
  login: `/${LOGIN}`,
  detail: (id: number) => `/${LIST}/${id}`,
  edit: (id: number) => `/${LIST}/${id}/${EDIT}`,
} as const;
