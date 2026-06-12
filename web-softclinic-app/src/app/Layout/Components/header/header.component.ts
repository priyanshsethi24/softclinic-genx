import { select } from '@angular-redux/store';
import { Component, HostBinding, OnInit, ChangeDetectorRef } from '@angular/core';
import { faEllipsisV } from '@fortawesome/free-solid-svg-icons';
import { Observable } from 'rxjs';
import { DefaultTemplateModel } from 'src/app/Modal/default-template-model';
import { ThemeOptions } from '../../../theme-options';
import { LoginauthService } from 'src/app/Service/Loginauth.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  public defaultItem = new DefaultTemplateModel();
  public item: any;
  public isSavAs: boolean = true;
  faEllipsisV = faEllipsisV;
  constructor(public globals: ThemeOptions, private cdr: ChangeDetectorRef, private loginAuthService: LoginauthService) {
    if(!this.globals.pageHeader) {
      this.globals.pageHeader = localStorage.getItem('pageHeader');
      console.log("this.globals.pageHeader", this.globals.pageHeader);


    }
  }

  ngOnInit(): void {
    if(!this.globals.pageHeader) {
      this.globals.pageHeader = localStorage.getItem('pageHeader');
      console.log("this.globals.pageHeader oninit", this.globals.pageHeader);
    }
    this.cdr.detectChanges();
  }

  get showTryBetaButton(): boolean {
    return window.location.origin === 'https://app.softclinicgenx.com';
  }

  @HostBinding('class.isActive')
  get isActiveAsGetter() {
    return this.isActive;
  }

  isActive: boolean;

  @select('config') public config$: Observable<any>;

  toggleSidebarMobile() {
    this.globals.toggleSidebarMobile = !this.globals.toggleSidebarMobile;
  }

  toggleHeaderMobile() {
    this.globals.toggleHeaderMobile = !this.globals.toggleHeaderMobile;
  }

  onTryBeta() {
    this.loginAuthService.logout(true);
    window.location.replace('https://beta.softclinicgenx.com/');
  }
}
