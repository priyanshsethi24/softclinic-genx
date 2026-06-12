import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginComponent } from './login.component';
import { ForgetPasswordComponent } from './forget-password.component';
import { ResetpasswordComponent } from '../resetpassword/resetpassword.component';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { SlickCarouselModule } from 'ngx-slick-carousel';
import { UserpreferencessComponent } from '../userpreferencess/userpreferencess.component';
import { HttpClientModule } from '@angular/common/http';
import { PckApiModule } from 'pck-api';
import { UserBoxComponent } from 'src/app/Layout/Components/header/elements/user-box/user-box.component';
import { HeaderComponent } from 'src/app/Layout/Components/header/header.component';
import { DotsComponent } from 'src/app/Layout/Components/header/elements/dots/dots.component';
import { MegamenuComponent } from 'src/app/Layout/Components/header/elements/mega-menu/mega-menu.component';
import { UserIdleCountdownComponent } from 'src/app/Layout/Components/header/elements/user-idle-countdown/user-idle-countdown.component';
import { SCLanguageSelectionComponent } from 'src/app/Translation/Components/language-selection.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { AppsLayoutComponent } from 'src/app/Layout/apps-layout/apps-layout.component';
import { SidebarComponent } from 'src/app/Layout/Components/sidebar/sidebar.component';
import { BaseLayoutComponent } from 'src/app/Layout/base-layout/base-layout.component';
import { FooterComponent } from 'src/app/Layout/Components/footer/footer.component';
import { OptionsDrawerComponent } from 'src/app/ThemeOptions/options-drawer/options-drawer.component';
import { AccordionComponent } from 'src/app/accordion/accordion.component';
import { L10nTranslationModule } from 'angular-l10n';

@NgModule({
  declarations: [
    LoginComponent,
    ForgetPasswordComponent,
    ResetpasswordComponent,
    UserpreferencessComponent,
    UserBoxComponent,
    HeaderComponent,
    DotsComponent,
    MegamenuComponent,
    UserIdleCountdownComponent,
    SCLanguageSelectionComponent,
    AppsLayoutComponent,
    SidebarComponent,
    BaseLayoutComponent,
    FooterComponent,
    OptionsDrawerComponent,
    AccordionComponent
  ],
  imports: [
    CommonModule,
    BrowserModule,
    FormsModule,
    ReactiveFormsModule,
    PckApiModule.forRoot(),
    PckGeneralComponentsModule.forRoot(),
    SlickCarouselModule,
    HttpClientModule,
    FontAwesomeModule,
    NgbDropdownModule,
    L10nTranslationModule,
  ],
  // entryComponents: [AccordionComponent],
})
export class LoginModule { }
