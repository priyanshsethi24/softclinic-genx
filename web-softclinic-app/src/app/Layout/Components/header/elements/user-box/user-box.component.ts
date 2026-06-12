import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { JwtHelperService } from '@auth0/angular-jwt';
import { ThemeOptions } from '../../../../../theme-options';
import { LoginauthService } from 'src/app/Service/Loginauth.service';
import { productInfo } from 'src/assets/product-info';
import { UserPreferencessModel } from '../../../../../Modal/user-preferencess-model';
import { CommonMethod } from 'pck-general-components';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-user-box',
  templateUrl: './user-box.component.html',
  styles: [`
   .user-dropdown-btn {
      display: inline-flex;
      align-items: center;
      border-radius: 20px;
      border: 1px solid #ccc;
      background-color: #f9f9f9;
      padding: 5px 10px;
      cursor: pointer;
      height: 38px;
      box-shadow: none;
    }

    .user-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
    }

    .user-icon img {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      object-fit: cover;
      display: block;
    }

    .small-avatar {
      width: 34px;
      height: 34px;
      object-fit: cover;
    }

    .separator {
      width: 1px;
      height: 18px;
      margin: 0 4px;
      display: inline-block;
    }
    
    .dropdown-arrow {
      width: 8px;
      height: 8px;
      border-left: 2px solid #004080;
      border-bottom: 2px solid #004080;
      transform: rotate(-45deg);
      margin-left: auto;
      pointer-events: none;
    }
`]
})

export class UserBoxComponent implements OnInit {
  @ViewChild('modalContent', { static: true }) modalContent: TemplateRef<any>;

  fullName: string = "";
  email: string = "";
  EmployeeId: string = "";
  firstChar: string = "";
  userImagePath: string = "";
  versionNo: string = "";

  item: UserPreferencessModel;

  modalReference: NgbModalRef;

  constructor(public globals: ThemeOptions, public router: Router,
    public jwtHelperService: JwtHelperService,
    public common: CommonMethod,
    public authService: LoginauthService) {
  }

  create() {
    this.item = new UserPreferencessModel(); ////this.router.navigate(["generalmaster/locations/create"]);
    this.Modalpopup();
  }


  ngOnInit() {
    if (this.authService.isLoggedIn() && !this.jwtHelperService.isTokenExpired(localStorage.getItem('access_token'))) {
      var tokenValue = this.jwtHelperService.decodeToken(localStorage.getItem('access_token'));
      this.fullName = tokenValue.idp;
      this.firstChar = this.fullName.substr(0, 1);
      this.userImagePath = "./assets/images/avatars/" + this.firstChar.toLowerCase() + ".png";
      this.email = localStorage.getItem("name");
      this.EmployeeId = localStorage.getItem("EmployeeId");
      this.versionNo = productInfo.ProductVersion;
    }
  }

  logout() {
    this.authService.eventName = "Logout";
    this.authService.logoutCall();
    localStorage.clear();
    // window.location.reload();
    this.router.navigate(['/login']);
  }
  Modalpopup() {
    this.modalReference = this.common.OpenNgbModal(this.modalContent, false, true, null, 'lg', 'modal-fullscreen appointment-custom');
    this.modalReference.result.then(() => { }, (resolve) => {
    });
  }
  OnModalContentClose() {
    this.modalReference.close("modalsection");

  }

  createMywallet() {
    this.router.navigate(["/user/wallet"]);
  }





}
