import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, ValidationErrors } from '@angular/forms';
import { Reservation } from '../../interfaces/reservation';
import { MatDialogModule } from '@angular/material/dialog';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTimepickerModule } from '@angular/material/timepicker';
import { ReservationService } from '../../services/reservation.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ReservationStatus } from '../../interfaces/reservation';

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
    MatDialogModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatTimepickerModule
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
    @Inject(MAT_DIALOG_DATA) public data: Reservation & { isNew: boolean; reservation?: Reservation;viewOnly?: boolean },
    private reservationService: ReservationService,
    private snackBar: MatSnackBar
  ) {
    this.isNew = data.isNew;
    this.viewOnly = data.viewOnly || false;
    this.reservationForm = this.fb.group({
      guestName: ['', Validators.required],
      tableSize: [1, [Validators.required, Validators.min(1), Validators.max(20)]],
      arrivalDate: [null, Validators.required],
      arrivalTime: ['', Validators.required],
      contactInfo: this.fb.group({
        email: ['', [Validators.required, Validators.email]],
        phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9\s\-\(\)]{8,20}$/)]],
      }),
      status: [ReservationStatus.REQUESTED, Validators.required],
      specialRequests: ['']
    }, { validators: this.validateFutureDateTime });
    if (!this.isNew) {
      // 解析日期时间并拆分日期和时间字段
      let currentReservation = data.reservation;
      let arrivalDate: Date | null = new Date(currentReservation?.arrivalTime || '');
      let arrivalTime = '';
      
      if (!isNaN(arrivalDate.getTime())) {
        arrivalTime = arrivalDate.toTimeString().slice(0, 5);
      } else {
        arrivalDate = null;
      }
      // Transform old contact format to new contactInfo structure
      const transformedData = {
        ...currentReservation,
        arrivalDate: arrivalDate,
        arrivalTime: arrivalTime,
        contactInfo: currentReservation?.contactInfo || { email: '', phone: '' }
      };
      this.reservationForm.patchValue(transformedData);
      if (this.viewOnly) {
        this.reservationForm.disable();
      }
    }
  }

  onSubmit() {
    if (this.reservationForm.valid) {
      const formValue = this.reservationForm.value;
      
      // 验证表单数据完整性
      console.log('表单验证通过，原始值:', formValue);
      
      // 构建与API完全匹配的预订对象
      const reservation: Omit<Reservation, 'id' | 'createdAt' | 'updatedAt'> = {
        guestName: formValue.guestName,
        tableSize: formValue.tableSize,
        arrivalTime: new Date(`${new Date(formValue.arrivalDate).toISOString().split('T')[0]}T${formValue.arrivalTime}`).toISOString(),
        contactInfo: {
          email: formValue.contactInfo.email,
          phone: formValue.contactInfo.phone
        },
        status: formValue.status,
        specialRequests: formValue.specialRequests || ''
      };
      
      // 最终验证提交数据
      console.log('最终提交的预订数据:', JSON.stringify(reservation, null, 2));
      
      this.reservationService.addReservation(reservation).subscribe({
        next: () => {
          this.dialogRef.close(true);
          this.snackBar.open('预订成功！', '关闭', { duration: 3000 });
        },
        error: (err) => {
          console.error('预订失败详情:', JSON.stringify(err.error, null, 2));
          this.snackBar.open(`预订失败: ${err.error?.message || '请检查所有必填字段'}`, '关闭', { duration: 5000 });
        }
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  private validateFutureDateTime(group: FormGroup): ValidationErrors | null {
    const date = group.get('arrivalDate')?.value;
    const time = group.get('arrivalTime')?.value;
    
    // Validate date and time values before creating combined Date
    if (!(date instanceof Date) || isNaN(date.getTime()) || !time) {
      return null; // Let required validators handle empty/invalid fields
    }
    
    // Validate time format (HH:MM)
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    if (!timeRegex.test(time)) {
      return { invalidTime: true };
    }
    
    // Manually construct date string to avoid toISOString() issues
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateString = `${year}-${month}-${day}`;
    const combined = new Date(`${dateString}T${time}`);
    
    if (isNaN(combined.getTime())) {
      return { invalidDateTime: true };
    }
    
    return combined > new Date() ? null : { pastDateTime: true };
  }
}