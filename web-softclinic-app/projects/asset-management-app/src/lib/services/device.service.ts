import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DeviceService {
  private mobilePattern = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;

  isMobile(): boolean {
    return this.mobilePattern.test(navigator.userAgent) || window.innerWidth < 768;
  }
}
