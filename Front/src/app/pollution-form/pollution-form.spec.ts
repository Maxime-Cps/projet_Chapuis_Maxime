import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideStore } from '@ngxs/store';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { PollutionForm } from './pollution-form';
import { PollutionApi } from '../../services/pollution-api';
import { routes } from '../app.routes';
import { SignUp } from '../sign-up/sign-up';
import { AuthSession } from '../../services/auth-session';
import { PinMode } from '../../map/city-map';
import { FavoritesState } from '../../states/favorites/favorites.state';

describe('PollutionForm', () => {
  let component: PollutionForm;
  let fixture: ComponentFixture<PollutionForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PollutionForm],
      providers: [
        provideStore([FavoritesState]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter(routes),
      ],
    }).compileComponents();

    TestBed.inject(AuthSession).start({
      user: { id: 1, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' },
      token: 'signed-token',
    });
    fixture = TestBed.createComponent(PollutionForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should disable the submit button while saving', async () => {
    component.form.setValue({
      label: 'Bouteilles',
      type: component.pollutionTypeList[0],
      description: 'Sous le pont',
      date: '2026-01-01T10:00',
      place: 'Paris',
      latitude: 48.85,
      longitude: 2.34,
      image: '',
      dangerLevel: 42,
    });

    component.onSubmit();
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button[type=submit]') as HTMLButtonElement;
    expect(button.disabled).toBe(true);

    const req = TestBed.inject(HttpTestingController).expectOne(PollutionApi.URL);
    req.flush({ ...req.request.body, id: 1 });
    expect(component.isSubmitted()).toBe(true);
    expect(component.hasUnsavedChanges()).toBe(false);
  });

  it('should keep reporting unsaved changes while saving', () => {
    component.form.controls['label'].setValue('Bouteilles');
    component.form.markAsDirty();
    vi.spyOn(component.form, 'invalid', 'get').mockReturnValue(false);

    component.onSubmit();

    expect(component.saving()).toBe(true);
    expect(component.hasUnsavedChanges()).toBe(true);
  });

  it('should ask before signing out with unsaved changes', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const harness = await RouterTestingHarness.create('/');
    const form = harness.routeDebugElement!.componentInstance as PollutionForm;
    form.form.markAsDirty();

    (harness.routeNativeElement!.querySelector('app-sign-out button') as HTMLButtonElement).click();
    await harness.fixture.whenStable();

    expect(confirm).toHaveBeenCalled();
    expect(TestBed.inject(AuthSession).isSignedIn()).toBe(true);
    expect(TestBed.inject(Router).url).toBe('/');
    confirm.mockRestore();
  });

  it('should report unsaved changes once a field is edited', () => {
    component.form.controls['label'].setValue('Bouteilles');
    component.form.markAsDirty();

    expect(component.hasUnsavedChanges()).toBe(true);
  });

  it('should sign out and go to the sign-up page', async () => {
    const router = TestBed.inject(Router);
    const button = fixture.nativeElement.querySelector('app-sign-out button') as HTMLButtonElement;

    button.click();
    await fixture.whenStable();

    expect(TestBed.inject(AuthSession).isSignedIn()).toBe(false);
    expect(router.routerState.snapshot.root.firstChild?.component).toBe(SignUp);
  });

  describe('with a future observation date', () => {
    const FUTURE_DATE = '2999-01-01T10:00';

    beforeEach(async () => {
      const date = component.form.controls['date'];
      date.setValue(FUTURE_DATE);
      date.markAsTouched();
      fixture.detectChanges();
      await fixture.whenStable();
    });

    it('should invalidate the date', () => {
      expect(component.form.controls['date'].hasError('future')).toBe(true);
    });

    it('should show an error under the date field', () => {
      const hint = fixture.nativeElement.querySelector('#date-hint') as HTMLElement | null;

      expect(hint?.textContent).toContain('futur');
    });
  });

  describe('with a decimal danger level', () => {
    beforeEach(async () => {
      const dangerLevel = component.form.controls['dangerLevel'];
      dangerLevel.setValue(12.5);
      dangerLevel.markAsTouched();
      fixture.detectChanges();
      await fixture.whenStable();
    });

    it('should invalidate the danger level', () => {
      expect(component.form.controls['dangerLevel'].hasError('pattern')).toBe(true);
    });

    it('should show an error under the danger level field', () => {
      const hint = fixture.nativeElement.querySelector('#danger-level-hint') as HTMLElement | null;

      expect(hint?.textContent).toContain('entier');
    });

    it('should describe the danger level field by its error', () => {
      const input = fixture.nativeElement.querySelector('#pollutionDangerLevel') as HTMLInputElement;

      expect(input.getAttribute('aria-describedby')).toBe('danger-level-hint');
    });
  });

  describe('with a valid danger level', () => {
    beforeEach(async () => {
      const dangerLevel = component.form.controls['dangerLevel'];
      dangerLevel.setValue(42);
      dangerLevel.markAsTouched();
      fixture.detectChanges();
      await fixture.whenStable();
    });

    it('should not point the danger level field at a missing hint', () => {
      const input = fixture.nativeElement.querySelector('#pollutionDangerLevel') as HTMLInputElement;

      expect(input.hasAttribute('aria-describedby')).toBe(false);
    });
  });

  describe('with a danger level beyond what the API stores', () => {
    beforeEach(async () => {
      const dangerLevel = component.form.controls['dangerLevel'];
      dangerLevel.setValue(2_147_483_648);
      dangerLevel.markAsTouched();
      fixture.detectChanges();
      await fixture.whenStable();
    });

    it('should invalidate the danger level', () => {
      expect(component.form.controls['dangerLevel'].hasError('max')).toBe(true);
    });

    it('should show an error under the danger level field', () => {
      const hint = fixture.nativeElement.querySelector('#danger-level-hint') as HTMLElement | null;

      expect(hint).not.toBeNull();
    });
  });

  describe('location', () => {
    it('should fill the coordinates picked on the map', () => {
      component.pickLocation({ latitude: 48.886712, longitude: 2.375612 });

      expect(component.form.controls['latitude'].value).toBe(48.886712);
      expect(component.form.controls['longitude'].value).toBe(2.375612);
      expect(component.form.dirty).toBe(true);
    });

    it('should place the pin at typed coordinates', () => {
      component.form.patchValue({ latitude: 45.76, longitude: 4.83 });

      expect(component.position()).toEqual({ latitude: 45.76, longitude: 4.83 });
    });

    it('should move the pin only once a coordinate field is left', async () => {
      component.form.patchValue({ latitude: 48.85, longitude: 2.34 });
      const latitude = fixture.nativeElement.querySelector('#pollutionLatitude') as HTMLInputElement;

      latitude.value = '4';
      latitude.dispatchEvent(new Event('input'));
      expect(component.position()).toEqual({ latitude: 48.85, longitude: 2.34 });

      latitude.dispatchEvent(new Event('blur'));
      expect(component.position()).toEqual({ latitude: 4, longitude: 2.34 });
    });

    it('should lock the pin once the report is saved', () => {
      component.saved.set(component.form.getRawValue());

      expect(component.pinMode()).toBe(PinMode.Fixed);
    });

    it('should hide the pin while a coordinate is out of range', () => {
      component.form.patchValue({ latitude: 95, longitude: 4.83 });

      expect(component.position()).toBeNull();
    });
  });
});
