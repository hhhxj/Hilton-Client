import { Component, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ReservationManagementComponent } from './components/reservation-management/reservation-management.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterModule, ReservationManagementComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('client');
}
