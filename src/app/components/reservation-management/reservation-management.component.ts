import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ReservationService } from '../../services/reservation.service';
import { Reservation } from '../../interfaces/reservation';
import { ReservationDialogComponent } from '../reservation-dialog/reservation-dialog.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-reservation-management',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatMenuModule, MatTableModule, MatDialogModule, MatIconModule, ReservationDialogComponent],
  templateUrl: './reservation-management.component.html',
  styleUrls: ['./reservation-management.component.css']
})
export class ReservationManagementComponent implements OnInit {
  displayedColumns: string[] = ['name', 'date', 'time', 'guests', 'status', 'actions'];
  reservations: Reservation[] = [];

  constructor(
    private reservationService: ReservationService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.reservationService.reservations$.subscribe(reservations => {
      this.reservations = reservations;
    });
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(ReservationDialogComponent, {
      width: '400px',
      data: { isNew: true }
    });

    dialogRef.afterClosed().subscribe((result: Reservation | undefined) => {
      if (result) {
        this.reservationService.addReservation(result);
      }
    });
  }

  openEditDialog(reservation: Reservation): void {
    const dialogRef = this.dialog.open(ReservationDialogComponent, {
      width: '400px',
      data: { ...reservation, isNew: false }
    });

    dialogRef.afterClosed().subscribe((result: Reservation | undefined) => {
      if (result) {
        this.reservationService.updateReservation(result);
      }
    });
  }

  deleteReservation(id: string): void {
    if (confirm('Are you sure you want to delete this reservation?')) {
      this.reservationService.deleteReservation(id);
    }
  }

  viewReservation(reservation: Reservation): void {
    this.dialog.open(ReservationDialogComponent, {
      width: '400px',
      data: { ...reservation, isNew: false, viewOnly: true }
    });
  }
}