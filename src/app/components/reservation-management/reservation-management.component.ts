import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Subject, takeUntil } from 'rxjs';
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
export class ReservationManagementComponent implements OnInit, OnDestroy {
  displayedColumns: string[] = ['name', 'arrivalTime', 'tableSize', 'status', 'actions'];
  reservations: Reservation[] = [];
  private destroy$ = new Subject<void>();

  constructor(
    private reservationService: ReservationService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.reservationService.getReservations()
      .pipe(takeUntil(this.destroy$))
      .subscribe(reservations => {
        this.reservations = reservations;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(ReservationDialogComponent, {
      width: '400px',
      data: { isNew: true }
    });

    dialogRef.afterClosed().subscribe((result: Reservation | undefined) => {
      if (result) {
        console.log('Submitting reservation payload:', result);
        this.reservationService.addReservation(result)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: (newReservation) => {
              console.log('Reservation added successfully:', newReservation);
              // 刷新预订列表
              this.reservationService.getReservations()
                .pipe(takeUntil(this.destroy$))
                .subscribe(updatedReservations => {
                  this.reservations = updatedReservations;
                });
            },
            error: (err) => {
              console.error('Error adding reservation:', err);
              console.error('Server error details:', err.error);
            }
          });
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
        this.reservationService.updateReservation(result)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: () => {
              console.log('Reservation updated successfully');
              this.reservationService.getReservations()
                .pipe(takeUntil(this.destroy$))
                .subscribe(updatedReservations => {
                  this.reservations = updatedReservations;
                });
            },
            error: (err) => console.error('Error updating reservation:', err)
          });
      }
    });
  }

  deleteReservation(id: string): void {
    if (confirm('Are you sure you want to delete this reservation?')) {
      this.reservationService.deleteReservation(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            console.log('Reservation deleted successfully');
            this.reservationService.getReservations()
              .pipe(takeUntil(this.destroy$))
              .subscribe(updatedReservations => {
                this.reservations = updatedReservations;
              });
          },
          error: (err) => console.error('Error deleting reservation:', err)
        });
    }
  }

  viewReservation(reservation: Reservation): void {
    this.dialog.open(ReservationDialogComponent, {
      width: '400px',
      data: { ...reservation, isNew: false, viewOnly: true }
    });
  }
}