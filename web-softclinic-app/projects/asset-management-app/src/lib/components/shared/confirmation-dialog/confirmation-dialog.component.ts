import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface ConfirmationDialogData {
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  imageUrl?: string;
}

@Component({
  selector: 'app-confirmation-dialog',
  template: `
    <div class="dialog-container">
      <h2 mat-dialog-title>{{data.title}}</h2>
      <div mat-dialog-content>
        <img *ngIf="data.imageUrl" [src]="data.imageUrl" style="max-width: 100%; height: auto;" />
        <p *ngIf="data.message">{{data.message}}</p>
      </div>
      <div mat-dialog-actions align="end">
        <button *ngIf="data.cancelText" mat-button (click)="onCancel()">{{data.cancelText}}</button>
        <button mat-raised-button color="primary" (click)="onConfirm()">{{data.confirmText}}</button>
      </div>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: 20px;
    }
    mat-dialog-actions {
      margin-top: 20px;
    }
  `]
})
export class ConfirmationDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmationDialogData
  ) {}

  onConfirm(): void {
    this.dialogRef.close(true);
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}