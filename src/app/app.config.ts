import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, Routes } from '@angular/router';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import ReservationListComponent from './components/reservation-list/reservation-list';

const routes: Routes = [
  { path: 'reservations', component: ReservationListComponent },
  { path: '', redirectTo: '/reservations', pathMatch: 'full' as const },
  { path: '**', redirectTo: '/reservations' }
];

export const appConfig: ApplicationConfig = {
  providers: [
  provideZoneChangeDetection({ eventCoalescing: true }),
  provideRouter(routes), provideHttpClient(), provideClientHydration(withEventReplay())
]
};
