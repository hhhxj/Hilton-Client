import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, Routes } from '@angular/router';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { ReservationManagementComponent } from './components/reservation-management/reservation-management.component';

const routes: Routes = [
  { path: 'reservations', component: ReservationManagementComponent },
  { path: '', redirectTo: '/reservations', pathMatch: 'full' as const },
  { path: '**', redirectTo: '/reservations' }
];

export const appConfig: ApplicationConfig = {
  providers: [
  provideZoneChangeDetection({ eventCoalescing: true }),
  provideRouter(routes), provideHttpClient(), provideClientHydration(withEventReplay())
]
};
