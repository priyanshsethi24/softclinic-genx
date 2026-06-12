import { Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import {
  FormGroup,
  FormBuilder,
  Validators,
  FormControl,
} from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { LoginauthService } from "../../Service/Loginauth.service";
import { EnvironmentService } from "pck-api";
import {
  CommonMethod,
  FormValidationService,
  MatTextboxComponent,
  ResourceTranslationService,
  SharedService as PckSharedService,
} from "pck-general-components";
import Swal from "sweetalert2";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { UserIdleService } from "angular-user-idle";
import { SharedService } from "src/app/Service/shared.service";
import { MessagingService } from "src/app/Service/messaging.service";
import { DoctorNotificationModel } from "src/app/Modal/Notification";
import jwt_decode from "jwt-decode";
import { UserPreferencessModel } from "src/app/Modal/user-preferencess-model";
import { HttpClient } from "@angular/common/http";
import { MatCheckbox } from "@angular/material/checkbox";
import { productInfo } from "src/assets/product-info";

@Component({
  selector: "app-login",
  templateUrl: "./login.component.html",
  styleUrls: ["./login.component.scss"],
})
export class LoginComponent implements OnInit {
  @ViewChild("UserName", { static: true })
  private UserNameComponent: MatTextboxComponent;
  @ViewChild("PasswordControl", { static: true })
  private PasswordControlComponent: MatTextboxComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;

  @ViewChild("checkcontrol", { static: true }) private check: MatCheckbox;

  ErrorDescription: string;
  item: UserPreferencessModel;

  modalReference: NgbModalRef;
  staticData = [
    {
      title: "SoftClinic GenX",
      content:
        "A clinic and hospital management system that empowers the doctors and healthcare professionals to automate their day-to-day tasks. The system is geared to increase your productivity and provide you actionable intelligence.",
    },
  ];
  loginForm: FormGroup;
  clienttId: string;
  clienttSecret: string;
  grantTypePassWord: string;
  slideConfig2 = {
    className: "center",
    centerMode: true,
    infinite: true,
    centerPadding: "0",
    slidesToShow: 1,
    speed: 500,
    dots: true,
  };
  model: any = {};
  formGroup = new FormGroup({
    username: new FormControl("", [Validators.required, Validators.email]),
    password: new FormControl("", Validators.required),
  });
  submitted = false;
  noti: DoctorNotificationModel = new DoctorNotificationModel();
  ipAddress: string;
  isTermsChecked: boolean = true;
  isLoading: boolean = false;
  versionNo: string = "";

  constructor(private router: Router,
    private formBuilder: FormBuilder,
    private authService: LoginauthService,
    environmentData: EnvironmentService,
    public translationService: ResourceTranslationService,
    public formValidationService: FormValidationService,
    private modalService: NgbModal,
    private userIdle: UserIdleService,
    public sharedService: SharedService,
    public common: CommonMethod,
    private http: HttpClient,
    private route: ActivatedRoute,
    private messagingService: MessagingService,
    private pckSharedService: PckSharedService
  ) {
    this.clienttId = environmentData.ClientId;
    this.clienttSecret = environmentData.ClientSecret;
    this.grantTypePassWord = environmentData.GrantTypePassWord;
    this.ErrorDescription = "";
  }

  ngOnInit() {
    this.versionNo = productInfo.ProductVersion;

    // Default from the cached value so return-user / offline-LAN logins don't send
    // the literal string 'undefined' on the wire. Treat the string "undefined" as
    // missing — earlier builds wrote that via String(undefined) coercion (Bug #5604).
    const cachedIp = localStorage.getItem("ipadress");
    const validCachedIp = cachedIp && cachedIp !== "undefined" ? cachedIp : "";
    this.ipAddress = validCachedIp;

    // ipify is reachable only over the public internet; skip the call on
    // restricted LANs (gated by the connectivity probe in index.html) and
    // attach an error handler so a blocked request can't hang login.
    if (!validCachedIp && (window as any).__scgxOnline !== false) {
      this.http
        .get("https://api.ipify.org/?format=json")
        .subscribe({
          next: (res: any) => { this.ipAddress = res.ip; },
          error: () => { /* offline — leave ipAddress empty, backend tolerates it */ },
        });
    }

    if(this.sharedService.kikedout) {
      this.ErrorDescription =
        this.translationService.translate("Common.SessionOut");
    }
    this.loginForm = this.formBuilder.group({
      email: ["", Validators.required],
      password: ["", Validators.required],
    });
    // this.Modalpopup();
  }

  get loginform() {
    return this.formGroup.controls;
  }

  login() {
    if(this.isTermsChecked == false) {
      this.ErrorDescription = this.translationService.translate(
        "Common.TermsRequired"
      );
      return;
    }

    this.ErrorDescription = "";
    this.submitted = true;
    if(this.formGroup.invalid) {
      return;
    }
    
    this.isLoading = true;
    this.model.username = this.formGroup.get('username')?.value;
    this.model.password = this.formGroup.get('password')?.value;

    var formdata = new FormData();
    formdata.append("Username", this.model.username);
    formdata.append("password", this.model.password);
    formdata.append("grant_type", this.grantTypePassWord);
    //formdata.append("scope", "openid offline_access all");
    formdata.append("client_id", this.clienttId);
    formdata.append("client_secret", this.clienttSecret);

    formdata.append("ipaddress", this.ipAddress || "");

    this.authService.loginForm(formdata).subscribe(
      (response) => {
        this.item = new UserPreferencessModel();

        if (response.status.toLowerCase() === "success".toLowerCase()) {
          localStorage.setItem("name", response.Name);
          localStorage.setItem("access_token", response.Accesstoken);
          localStorage.setItem("RefreshToken", response.Refreshtoken);
          localStorage.setItem(
            "hasresetpassword",
            response.HasResetPassword ? "true" : "false"
          );

          localStorage.setItem("ipadress", this.ipAddress || "");
          var token, decoded;
          token = localStorage.getItem("access_token");
          decoded = jwt_decode(token);
          this.authService.idleTime = parseInt(decoded.IdleSessionTimeout) * 60;
          this.authService.StartUserActivity();
          this.noti.userId = decoded.UserId;
          this.noti.deviceId = "";
          this.noti.deviceType = "WEB";
          this.noti.deviceToken = decoded.UserId;
          this.noti.emailId = decoded.email;

          this.messagingService.requestPermission(this.noti);

          localStorage.setItem("isLoggedIn", "true");

          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          if(returnUrl && returnUrl !== '') {
            const redirectUrl = `${returnUrl}?code=${encodeURIComponent(response.Refreshtoken)}&username=${encodeURIComponent(this.model.username)}`;
            window.location.href = redirectUrl;
          }

          this.sharedService
            .getSystemSetting(this.noti.userId)
            .then((response) => {
              if(response == null || response == undefined) {
                // this.Modalpopup();
              }
              localStorage.setItem(
                this.translationService.translate(
                  "LocalStorageConstant.UserPreferences"
                ),
                JSON.stringify(response)
              );
              // Publish so Dashboard2's preferenceSubject subscriber wins the
              // race against HomePageComponent's async publish (#5735): users
              // who navigate straight to /dashboard from the sidebar (or land
              // there via deep-link / refresh) otherwise see the BehaviorSubject's
              // initial {} and fall through to the path-B branch which doesn't
              // apply Department/Clinic/Doctor preferences.
              if (response) {
                this.pckSharedService.preferenceSubject.next(response);
              }
            });

          this.sharedService
            .getLocationListExpan(
              "locationtypeId  eq 'ROOM' and status eq 'ACTIVE'",
              "id,name,displayName",
              false,
              "locationHierarchy"
            )
            .then((ward) => {
              if(ward) {
                localStorage.setItem(
                  this.translationService.translate(
                    "LocalStorageConstant.RoomMaster"
                  ),
                  JSON.stringify(ward)
                );
              }
            });

          this.sharedService
            .getLocationListExpan(
              "locationtypeId  eq 'WARD' and status eq 'ACTIVE'",
              "id,name,displayName",
              false,
              "locationHierarchy"
            )
            .then((response) => {
              if(response) {
                localStorage.setItem(
                  this.translationService.translate(
                    "LocalStorageConstant.WardMaster"
                  ),
                  JSON.stringify(response)
                );
              }
            });

          this.sharedService
            .getLocationListExpan(
              "locationtypeId  eq 'BED' and status eq 'ACTIVE'",
              "id,name,displayName",
              false,
              "locationHierarchy"
            )
            .then((bed) => {
              if(bed) {
                localStorage.setItem(
                  this.translationService.translate(
                    "LocalStorageConstant.BedMaster"
                  ),
                  JSON.stringify(bed)
                );
              }
            });

          this.sharedService.getUser(this.noti.userId).then((userData) => {
            if(userData != null || userData != undefined) {
              localStorage.setItem(
                this.translationService.translate(
                  "LocalStorageConstant.UserDataById"
                ),
                JSON.stringify(userData)
              );
            }
          });
          this.sharedService.geConsultingDoctorList().then((res) => {
            if(res != null || res != undefined) {
              localStorage.setItem(
                this.translationService.translate(
                  "LocalStorageConstant.AllDoctors"
                ),
                JSON.stringify(res)
              );
            }
          });
          this.sharedService.getStoreList("", "").then((storeData) => {
            if(storeData != null || storeData != undefined) {
              localStorage.setItem(
                this.translationService.translate(
                  "LocalStorageConstant.StoreMaster"
                ),
                JSON.stringify(storeData)
              );
            }
          });

          if(response.HasResetPassword) {
            if(returnUrl == null || returnUrl == '') {
              this.router.navigate(["/user/changepassword"]);
            }
          } else {
            if(returnUrl == null || returnUrl == '') {
              this.router.navigate(["/dashboard/home"]);
            }
          }
        } else {
          this.isLoading = false;
          this.ErrorDescription = response.ErrorDescription;
          if (
            response.ErrorDescription != undefined &&
            response.ErrorDescription.toLocaleLowerCase() ==
            "common.loggederror"
          ) {
            Swal.fire({
              title: this.translationService.translate("Common.Warning"),
              text: this.translationService.translate(
                response.ErrorDescription
              ),
              icon: "question",
              cancelButtonText:
                this.translationService.translate("Common.CancelLogin"),
              showCancelButton: true,
              confirmButtonColor: "#d33",
              cancelButtonColor: "#3085d6",
              confirmButtonText: this.translationService.translate(
                "Common.sessionremove"
              ),
            }).then((result) => {
              if(result.value) {
                ///this.onCancelSelect.emit();
                this.authService
                  .sessionLogout(this.model.username, this.clienttId)
                  .then(() => {
                    this.login();
                  });
              } else {
                this.ErrorDescription = "";
              }
            });
          } else {
            this.ErrorDescription = this.translationService.translate(
              response.ErrorDescription
            );
          }
        }
      },
      (error) => {
        console.error(error);
        this.isLoading = false;
        this.ErrorDescription = "Login failed. Please try again.";
      }
    );

  }
  loginWithGoogle(Provider: string) {
    //this.authService.socialSignIn(Provider);
    //localStorage.setItem("isLoggedIn", "true");
    //this.router.navigate(["/dashboards/product"]);
  }

  onTextValueChange(field) {
    this.model[field.text] = field.value;

    if(field.text == "username") {
      this.model.username = this.model.username.trim();
    }
  }
  ngAfterViewChecked() {
    if(this.ErrorDescription == undefined || this.ErrorDescription == "") {
      this.userIdle.resetTimer();
      Swal.close();
    }

    this.modalService.dismissAll();
  }

  Modalpopup() {
    this.modalReference = this.common.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  OnModalContentClose() {
    this.modalReference.close("modalsection");
  }

  onCheckedIt(event) {
    console.log((event.target as HTMLInputElement).checked);
  }
}
