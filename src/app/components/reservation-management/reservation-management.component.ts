import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ReservationService } from '../../services/reservation.service';
import { Reservation } from '../../interfaces/reservation';
import { ReservationDialogComponent } from '../reservation-dialog/reservation-dialog.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule } from '@angular/material/dialog';
import { MatMenuModule } from '@angular/material/menu';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-reservation-management',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatDialogModule, MatMenuModule],
  templateUrl: './reservation-management.component.html',
  styleUrl: './reservation-management.component.css'
})
export class ReservationManagementComponent implements OnInit {
  reservations: Reservation[] = [];
  displayedColumns: string[] = ['guestName', 'arrivalTime', 'tableSize', 'status', 'actions'];

  constructor(
    private reservationService: ReservationService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    this.reservationService.getReservations().subscribe({
      next: (data) => this.reservations = data,
      error: (err: any) => console.error('Error loading reservations:', err)
    });
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(ReservationDialogComponent, {
      width: '400px',
      data: { isNew: true }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.reservationService.addReservation(result).subscribe({
          next: () => {
            this.loadReservations();
            this.snackBar.open('Reservation added successfully', 'Close', { duration: 3000 });
          },
          error: (err: any) => console.error('Error adding reservation:', err)
        });
      }
    });
  }

  openEditDialog(reservation: Reservation): void {
    const dialogRef = this.dialog.open(ReservationDialogComponent, {
      width: '400px',
      data: { isNew: false, reservation }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.reservationService.updateReservation(result).subscribe({
          next: () => {
            this.loadReservations();
            this.snackBar.open('Reservation updated successfully', 'Close', { duration: 3000 });
          },
          error: (err: any) => console.error('Error updating reservation:', err)
        });
      }
    });
  }

  deleteReservation(id: string): void {
    if (confirm('Are you sure you want to delete this reservation?')) {
      this.reservationService.deleteReservation(id).subscribe({
        next: () => {
          this.loadReservations();
          this.snackBar.open('Reservation deleted successfully', 'Close', { duration: 3000 });
        },
        error: (err: any) => console.error('Error deleting reservation:', err)
      });
    }
  }

  viewReservation(reservation: Reservation): void {
    const dialogRef = this.dialog.open(ReservationDialogComponent, {
      width: '400px',
      data: { isNew: false, reservation, viewOnly: true }
    });
  }
}