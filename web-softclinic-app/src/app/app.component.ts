import { ChangeDetectionStrategy, Component } from "@angular/core";
import { ActivatedRoute, NavigationEnd, NavigationStart, Router } from '@angular/router';
import { UserIdleService } from 'angular-user-idle';
import { EnvironmentService } from 'pck-api';
import { ResourceTranslationService } from 'pck-general-components';
import { environment } from '../environments/environment';
import { LoginauthService } from './Service/Loginauth.service';
import { MessagingService } from './Service/messaging.service';
import { VersionCheckService } from './Service/version-check.service';
import { ThemeOptions } from './theme-options';
import jwt_decode from "jwt-decode";
declare const gtag: Function;

@Component({
  selector: "app-root",
  templateUrl: "./app.component.html",
})

export class AppComponent {
  message: any = '';
  public item: any;
  public isLoad: boolean = false;

  constructor(
    private authService: LoginauthService,
    private userIdle: UserIdleService,
    private router: Router,
    public globals: ThemeOptions,
    public translationService: ResourceTranslationService,
    private activatedRoute: ActivatedRoute,
    private versionCheckService: VersionCheckService,
    private environmentService: EnvironmentService,
    private messagingService: MessagingService,
  ) { }

  ngOnInit() {
    // Service Worker logic for forcing reload on new version
    /*   if('serviceWorker' in navigator) {
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          console.log("refresh forcefully",);

          window.location.reload();
        });
      } */

    // Bug #5572: drop legacy lastUserAccessTime from localStorage so it can't
    // leak across users on a shared workstation; canonical location is sessionStorage.
    if (localStorage.getItem('lastUserAccessTime') != null) {
      localStorage.removeItem('lastUserAccessTime');
    }

    var eventList = ['keydown', 'DOMMouseScroll', 'mousedown', 'scroll', 'keyup'];

    for(let event of eventList) {
      document.body.removeEventListener(event, () => null);
    }

    if (localStorage.getItem("RefreshToken") != null && localStorage.getItem("RefreshToken") != "") {
      var token, decoded;
      token = localStorage.getItem("access_token");
      decoded = jwt_decode(token);
      this.authService.idleTime = parseInt(decoded.IdleSessionTimeout) * 60;
      this.authService.StartUserActivity();
    } else {
      this.userIdle.stopTimer();
      this.userIdle.stopWatching();
    }

    this.router.events.subscribe((event) => {
      if(event instanceof NavigationStart) {
        if (event.url == "/" || event.url == "/login")
          if (localStorage.getItem("RefreshToken")) {
            this.router.navigate(["/dashboard/home"]);
          }
      }

      if(event instanceof NavigationEnd) {
        gtag('event', 'page_view', {
          page_path: event.urlAfterRedirects
        });
      }

      if(event instanceof NavigationEnd) {
        let child = this.activatedRoute.firstChild;
        while(child.firstChild) {
          child = child.firstChild;
        }

        const rawTitle = child.snapshot.data['title'];
        if (rawTitle) {
          if (child.snapshot.data['parent'] && this.translationService.translate(child.snapshot.data['parent']) === this.translationService.translate("SubMenu.Masters")) {
            this.globals.pageHeader = this.translationService.translate(rawTitle) + ' ' + this.translationService.translate("SubMenu.Master");
          } else {
            this.globals.pageHeader = this.translationService.translate(rawTitle);
          }
        }

        if(child.snapshot.data['icon']) {
          this.globals.moduleIcon = child.snapshot.data['icon'];
        }
      }
    });

    if(environment.production) {
      var versionCheckTimeIntervalInMinute = 5;
      this.versionCheckService.initVersionCheck(this.environmentService.getValue('versionCheckURL'), versionCheckTimeIntervalInMinute);
    }

  if(environment.staging) {
      var versionCheckTimeIntervalInMinute = 5;
      this.versionCheckService.initVersionCheck(this.environmentService.getValue('versionCheckURL'), versionCheckTimeIntervalInMinute);
    }

    this.messagingService.receiveMessage();
  }

}