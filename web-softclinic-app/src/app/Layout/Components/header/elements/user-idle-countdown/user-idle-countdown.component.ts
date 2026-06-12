import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import jwt_decode from "jwt-decode";
import { ResourceTranslationService } from 'pck-general-components';
import { LoginauthService } from 'src/app/Service/Loginauth.service';

@Component({
  selector: 'app-user-idle-countdown',
  templateUrl: './user-idle-countdown.component.html',
  styleUrls: ['./user-idle-countdown.component.sass']
})
export class UserIdleCountdownComponent implements OnInit, OnDestroy {

  constructor(public translationService: ResourceTranslationService,
    private authService: LoginauthService,) { }

  idleTimeInSeconds: number;
  warningTimeInSeconds = 25;
  idleCountdown: number;
  warningCountdown: number;
  idleTimeout: any;
  warningTimeout: any;
  countdownInterval: any;
  showWarning = false;
  eventList = ['keydown', 'DOMMouseScroll', 'mousedown', 'scroll', 'keyup'];

  ngOnInit() {
    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    this.idleTimeInSeconds = parseInt(decoded.IdleSessionTimeout) * 60;
    this.startIdleCountdown();
  }

  ngOnDestroy() {
    clearTimeout(this.idleTimeout);
    clearTimeout(this.warningTimeout);
    clearInterval(this.countdownInterval);
  }

  // Track any user activity and reset idle timer

  @HostListener('document:mousemove')
  @HostListener('document:keydown')
  @HostListener('document:keyup')
  @HostListener('document:DOMMouseScroll')
  @HostListener('document:scroll')
  @HostListener('document:mousedown')

  onUserActivity() {
    // for(let event of this.eventList) {
    //   document.body.addEventListener(event, () => this.resetIdleTimer(););
    // }
    this.resetIdleTimer();
  }

  @HostListener('document:visibilitychange')
  onVisibilityChange() {
    if(document.visibilityState === 'visible') {
      this.resetIdleTimer(); // Reset timer when returning to the page
    }
  }

  startIdleCountdown() {
    this.idleCountdown = this.idleTimeInSeconds;
    this.resetIdleTimer(); // Start the countdown

    // Start interval to update the displayed idle countdown
    this.countdownInterval = setInterval(() => {
      if(this.idleCountdown > 0) {
        this.idleCountdown--; // Decrease idle time countdown
      }

      // Update warning countdown if warning is shown
      if(this.showWarning && this.warningCountdown > 0) {
        this.warningCountdown--;
      }
    }, 1000);
  }

  resetIdleTimer() {
    clearTimeout(this.idleTimeout);
    clearTimeout(this.warningTimeout);
    this.showWarning = false;
    this.idleCountdown = this.idleTimeInSeconds;

    // Set idle timeout for logout
    this.idleTimeout = setTimeout(() => {
      this.handleUserIdle();
    }, this.idleTimeInSeconds * 1000);

    // Set warning timeout for showing warning before timeout
    this.warningTimeout = setTimeout(() => {
      this.showWarning = true;
      this.warningCountdown = this.warningTimeInSeconds;
    }, (this.idleTimeInSeconds - this.warningTimeInSeconds) * 1000);
  }

  get isIdleTimeCritical(): boolean {
    return this.idleCountdown < 120;
  }

  formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${this.padZero(minutes)}:${this.padZero(remainingSeconds)}`;
  }

  padZero(value: number): string {
    return value < 10 ? '0' + value : value.toString();
  }

  handleUserIdle() {
    console.log('User is idle. Logging out...');
    clearInterval(this.countdownInterval);
  }
}


