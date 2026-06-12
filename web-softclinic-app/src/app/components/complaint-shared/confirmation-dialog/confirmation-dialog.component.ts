import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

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
        <img *ngIf="safeImageUrl" [src]="safeImageUrl" style="max-width: 100%; max-height: 70vh; height: auto; display: block; margin: 0 auto;" />
        <p *ngIf="data.message">{{data.message}}</p>
      </div>
      <div mat-dialog-actions align="end">
        <button *ngIf="data.cancelText" mat-button (click)="onCancel()">{{data.cancelText}}</button>
        <button mat-button color="warn" (click)="onConfirm()">{{data.confirmText}}</button>
      </div>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: 20px;
    }
    [mat-dialog-actions] {
      margin-top: 20px;
    }
  `]
})
export class ConfirmationDialogComponent {
  safeImageUrl: SafeUrl | null = null;

  constructor(
    public dialogRef: MatDialogRef<ConfirmationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmationDialogData,
    private sanitizer: DomSanitizer
  ) {
    if (data.imageUrl) {
      this.safeImageUrl = this.sanitizer.bypassSecurityTrustUrl(data.imageUrl);
    }
  }

  onConfirm(): void {
    this.dialogRef.close(true);
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}