// Use this exact navigation code:

// In TypeScript component:
this.router.navigate(['/patient/aadhaar-scanner']);

// In HTML template:
<a [routerLink]="['/patient/aadhaar-scanner']">Scan Aadhaar</a>

// Or with button:
<button (click)="router.navigate(['/patient/aadhaar-scanner'])">Scan Aadhaar</button>

// Make sure to import Router:
import { Router } from '@angular/router';

constructor(private router: Router) {}