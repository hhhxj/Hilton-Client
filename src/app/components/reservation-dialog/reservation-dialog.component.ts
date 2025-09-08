import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Reservation } from '../../interfaces/reservation';
import { MatDialogModule } from '@angular/material/dialog';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'app-reservation-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDialogModule
  ],
  templateUrl: './reservation-dialog.component.html',
  styleUrls: ['./reservation-dialog.component.css']
})
export class ReservationDialogComponent {
  reservationForm: FormGroup;
  isNew: boolean;
  viewOnly: boolean = false;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<ReservationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Reservation & { isNew: boolean; viewOnly?: boolean }
  ) {
    this.isNew = data.isNew;
    this.viewOnly = data.viewOnly || false;
    this.reservationForm = this.fb.group({
      name: ['', Validators.required],
      date: ['', Validators.required],
      time: ['', Validators.required],
      guests: [1, [Validators.required, Validators.min(1)]],
      contact: ['', Validators.required],
      status: ['pending', Validators.required]
    });
    if (!this.isNew) {
      this.reservationForm.patchValue(data);
      if (this.viewOnly) {
        this.reservationForm.disable();
      }
    }
  }

  onSubmit(): void {
    if (this.reservationForm.valid) {
      const result = this.isNew
        ? this.reservationForm.value
        : { ...this.data, ...this.reservationForm.value };
      this.dialogRef.close(result);
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}