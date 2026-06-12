import { BrowserModule } from "@angular/platform-browser";
import { NgModule } from "@angular/core";
import { BrowserAnimationsModule } from "@angular/platform-browser/animations";
import { NgRedux, DevToolsExtension } from "@angular-redux/store";
//import { CommonModule } from "@angular/common";
import { CommonModule, DatePipe } from "@angular/common";

import { AppRoutingModule } from "./app-routing.module";
import { AppComponent } from "./app.component";
import { SlickCarouselModule } from "ngx-slick-carousel";
import { PERFECT_SCROLLBAR_CONFIG } from "ngx-perfect-scrollbar";
import { PerfectScrollbarConfigInterface } from "ngx-perfect-scrollbar";
import { RoundProgressModule } from "angular-svg-round-progressbar";

// LAYOUT
// import { BaseLayoutComponent } from "./Layout/base-layout/base-layout.component";
// import { AppsLayoutComponent } from "./Layout/apps-layout/apps-layout.component";
import { PagesLayoutComponent } from "./Layout/pages-layout/pages-layout.component";
import { PageTitleComponent } from "./Layout/Components/page-title/page-title.component";

// HEADER
// import { HeaderComponent } from "./Layout/Components/header/header.component";
// import { DotsComponent } from "./Layout/Components/header/elements/dots/dots.component";
import { SearchBoxComponent } from "./Layout/Components/header/elements/search-box/search-box.component";
// import { MegamenuComponent } from "./Layout/Components/header/elements/mega-menu/mega-menu.component";
import { MegapopoverComponent } from "./Layout/Components/header/elements/mega-menu/elements/megapopover/megapopover.component";
// import { UserBoxComponent } from "./Layout/Components/header/elements/user-box/user-box.component";

// SIDEBAR
// import { SidebarComponent } from "./Layout/Components/sidebar/sidebar.component";
// import { LogoComponent } from "./Layout/Components/sidebar/elements/logo/logo.component";
// import { AccordionComponent } from "./accordion/accordion.component";

// FOOTER
// import { FooterComponent } from "./Layout/Components/footer/footer.component";
import { FooterDotsComponent } from "./Layout/Components/footer/elements/footer-dots/footer-dots.component";
import { FooterMenuComponent } from "./Layout/Components/footer/elements/footer-menu/footer-menu.component";

// Theme
import { rootReducer, ArchitectUIState } from "./ThemeOptions/store";
import { ConfigActions } from "./ThemeOptions/store/config.actions";
import { ThemeOptions } from "./theme-options";
// import { OptionsDrawerComponent } from "./ThemeOptions/options-drawer/options-drawer.component";

//For Jwt

import { TokenInterceptor } from "./Interceptor/AuthInterceptor";

import { UserIdleModule } from "angular-user-idle";

import { NgxQRCodeModule } from "ngx-qrcode2";

import { ColorPickerModule } from "ngx-color-picker";

export function tokenGetter() {
  return localStorage.getItem("access_token");
}
// export function socialConfigs()
// {
//   const config = new AuthServiceConfig(
//     [

//       {
//         id: GoogleLoginProvider.PROVIDER_ID,
//         provider: new GoogleLoginProvider('626337487880-92o93fpid1ldtulf3j8746uocht7m7h5.apps.googleusercontent.com')
//       }
//     ]
//   );
//   return config;
// }
//   return config;
var jwtConf = {
  config: {
    tokenGetter: tokenGetter,
  },
};
// import { SCLanguageSelectionComponent } from "./Translation/Components/language-selection.component";

import { L10nTranslationModule } from "angular-l10n";

import { environment } from "../environments/environment";
import { appL10nConfig } from "./l10n-app.config";
import { AppL10nMissingTranslationHandler } from "./services/app-l10n-missing-translation.handler";
import { AppL10nTranslationLoader } from "./services/app-l10n-translation.loader";
// import { LoginComponent } from "./components/login/login.component";

import { JwtModule, JwtHelperService } from "@auth0/angular-jwt";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { RecaptchaModule, RecaptchaFormsModule } from "ng-recaptcha";

import {
  HttpClientModule,
  HTTP_INTERCEPTORS,
  HttpClientXsrfModule,
} from "@angular/common/http";
// import {
//   AuthServiceConfig,
//   AuthService,
// } from "angular-6-social-login";
import { LoginauthService } from "./Service/Loginauth.service";
import { MyLoaderComponent } from "./components/my-loader/my-loader.component";
import { LoaderService } from "./Service/loader.service";
import { LoaderInterceptor } from "./Interceptor/loader-interceptor.service";
import { RequestDedupInterceptor } from "./Interceptor/request-dedup-interceptor.service";
import { TimeoutRetryInterceptor } from "./Interceptor/timeout-retry-interceptor.service";
// import { TestMatTableComponent } from './testing/test-mat-table.component/test-mat-table.component';
// import { TestMatInlineEditableTableComponent } from './testing/test-mat-inline-editable-table.component/test-mat-inline-editable-table.component';
import { NgxDocViewerModule } from "ngx-doc-viewer";

// Projects
import { PckApiModule, EnvironmentService } from "pck-api";
import { PckGeneralComponentsModule } from "pck-general-components";
import { PckCalendarviewAppModule } from "pck-calendarview-app";

import { UserMastersService } from "user-service-app";
import { ChangePasswordComponent } from "./components/change-password/change-password.component";
import { BusinessAccountRegistrationComponent } from "./components/business-account-registration/business-account-registration.component";
// import { TestCalendarComponent } from './testing/test-calendar.component/test-calendar.component';
// import { ForgetPasswordComponent } from './components/login/forget-password.component';
// import { ResetpasswordComponent } from './components/resetpassword/resetpassword.component';
import { VersionCheckService } from "./Service/version-check.service";
import { FontAwesomeModule } from "@fortawesome/angular-fontawesome";
import {
  AppointmentDetailService,
  ResourceCalendarService,
} from "cpoe-service-app";
// import { AppointmentOutPatientDetailComponent } from 'cpoe-service-app';
import { LicenseAccountRegistrationComponent } from "./components/license-account-registration/license-account-registration.component";
import { SharedService } from "./Service/shared.service";
import { ToastrModule } from "ngx-toastr";

import { AngularFireMessagingModule } from "@angular/fire/compat/messaging";
import { AngularFireModule } from "@angular/fire/compat";
import { MessagingService } from "./Service/messaging.service";

import { HomeComponent } from "./components/video/home/home.component";
import { RoomsComponent } from "./components/video/rooms/rooms.component";
import { ParticipantsComponent } from "./components/video/participants/participants.component";
import { CameraComponent } from "./components/video/camera/camera.component";
import { SettingsComponent } from "./components/video/settings/settings.component";
import { DeviceSelectComponent } from "./components/video/settings/device-select.component";
import { ActivityIndicatorComponent } from "./components/video/activity-indicator/activity-indicator.component";

import { VideoChatService } from "./components/video/services/videochat.service";
import { DeviceService } from "./components/video/services/device.service";
import { StorageService } from "./components/video/services/storage.service";
// import { UserpreferencessComponent } from './components/userpreferencess/userpreferencess.component';
import { UserssService } from "projects/user-service-app/src/lib/service/userss-service";
import { CanvasWhiteboardModule } from "ng2-canvas-whiteboard";
// import { UserIdleCountdownComponent } from './Layout/Components/header/elements/user-idle-countdown/user-idle-countdown.component';
import { LoginModule } from "./components/login/login.module";
import { NgbAccordionModule } from "@ng-bootstrap/ng-bootstrap";
import { SharedModule } from "./shared/shared.module";
import { MatIconModule } from "@angular/material/icon";
import * as pdfjsLib from "pdfjs-dist";
import { AssetQRComponent } from "./components/asset-qr/asset-qr.component";
import { KeyboardShortcutsHelpComponent } from "./components/keyboard-shortcuts-help/keyboard-shortcuts-help.component";
import { AssetQRComplainComponent } from "./components/asset-qr-complain/asset-qr-complain.component";
import { PageNotFoundComponent } from "./components/page-not-found/page-not-found.component";
import { QueueManagementAppModule } from '../../projects/queue-management-app/src/lib/queue-management-app.module';

const DEFAULT_PERFECT_SCROLLBAR_CONFIG: PerfectScrollbarConfigInterface = {
  suppressScrollX: true,
};

var firebaseConfig = {
  messagingSenderId: "544366568049",
  apiKey: "AIzaSyDyJfBch9CWoNTcqM2R509xDPKqmbE6Bkg",
  authDomain: "softclinic-genx.firebaseapp.com",
  projectId: "softclinic-genx",
  storageBucket: "softclinic-genx.appspot.com",
  appId: "1:544366568049:web:7d0c1a46b27c31f7aa31d0",
  measurementId: "G-PF6BPC6NZ7",
};
@NgModule({
  declarations: [
    // LAYOUT
    AppComponent,
    // BaseLayoutComponent,
    // AppsLayoutComponent,
    PagesLayoutComponent,
    // OptionsDrawerComponent,
    PageTitleComponent,

    // HEADER
    // HeaderComponent,
    // DotsComponent,
    SearchBoxComponent,
    // MegamenuComponent,
    MegapopoverComponent,
    // UserBoxComponent,

    // SIDEBAR
    // SidebarComponent,
    // LogoComponent,

    // FOOTER
    // FooterComponent,
    FooterDotsComponent,
    FooterMenuComponent,

    // Components
    // SCLanguageSelectionComponent,
    // AccordionComponent,
    // LoginComponent,
    MyLoaderComponent,
    ChangePasswordComponent,
    BusinessAccountRegistrationComponent,
    // ForgetPasswordComponent,
    // ResetpasswordComponent,
    LicenseAccountRegistrationComponent,
    HomeComponent,
    RoomsComponent,
    ParticipantsComponent,
    CameraComponent,
    SettingsComponent,
    DeviceSelectComponent,
    ActivityIndicatorComponent,
    AssetQRComponent,
    KeyboardShortcutsHelpComponent,
    AssetQRComplainComponent,
    PageNotFoundComponent,

    // UserpreferencessComponent,
    // UserIdleCountdownComponent,
  ],
  imports: [
    PckApiModule.forRoot(),
    PckGeneralComponentsModule.forRoot(),
    PckCalendarviewAppModule.forRoot(),
    BrowserModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    SlickCarouselModule,
    RoundProgressModule,
    ToastrModule.forRoot(),
    HttpClientModule,
    NgxQRCodeModule,
    ColorPickerModule,
    NgbAccordionModule,
    HttpClientXsrfModule.withOptions({
      cookieName: "XSRF-TOKEN",
      headerName: "X-XSRF-TOKEN",
    }),
    L10nTranslationModule.forRoot(appL10nConfig, {
      translationLoader: AppL10nTranslationLoader,
      missingTranslationHandler: AppL10nMissingTranslationHandler,
    }),
    JwtModule.forRoot(jwtConf),
    UserIdleModule.forRoot({}),
    NgxDocViewerModule,
    RecaptchaModule,
    RecaptchaFormsModule,
    FontAwesomeModule,
    AngularFireMessagingModule,
    AngularFireModule.initializeApp(firebaseConfig),
    CanvasWhiteboardModule,
    LoginModule,
    SharedModule,
    MatIconModule,
    QueueManagementAppModule,
    //ServiceWorkerModule.register('ngsw-worker.js', { enabled: environment.production }),
  ],
  providers: [
    LoaderService,
    UserMastersService,
    UserssService,
    ResourceCalendarService,
    SharedService,
    AppointmentDetailService,
    { provide: HTTP_INTERCEPTORS, useClass: TimeoutRetryInterceptor, multi: true },
    { provide: HTTP_INTERCEPTORS, useClass: LoaderInterceptor, multi: true },
    { provide: "Window", useValue: window },
    {
      provide: PERFECT_SCROLLBAR_CONFIG,
      useValue: DEFAULT_PERFECT_SCROLLBAR_CONFIG,
    },
    LoginauthService,
    // AuthService,
    // {
    //   provide: AuthServiceConfig,
    //   // useFactory: socialConfigs
    // },
    JwtHelperService,
    SharedService,
    {
      provide: HTTP_INTERCEPTORS,
      useClass: TokenInterceptor,
      multi: true,
    },
    { provide: HTTP_INTERCEPTORS, useClass: RequestDedupInterceptor, multi: true },
    EnvironmentService,
    ConfigActions,
    ThemeOptions,
    DatePipe,
    VersionCheckService,
    MessagingService,
    DeviceService,
    VideoChatService,
    StorageService,
  ],
  exports: [ColorPickerModule],
  bootstrap: [AppComponent],
  // entryComponents: [AccordionComponent],
})
export class AppModule {
  constructor(
    private ngRedux: NgRedux<ArchitectUIState>,
    devTool: DevToolsExtension,
  ) {
    this.ngRedux.configureStore(
      rootReducer,
      {} as ArchitectUIState,
      [],
      [devTool.isEnabled() ? devTool.enhancer() : (f) => f],
    );

    (window as any).pdfWorkerSrc = "./assets/pdfjs/pdf.worker.js";
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc =
      "./assets/pdfjs/pdf.worker.min.js";
    console.log(
      "PDF worker set to:",
      (pdfjsLib as any).GlobalWorkerOptions.workerSrc,
    );
  }
}
