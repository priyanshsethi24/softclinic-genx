import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule, Optional, SkipSelf } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PckApiModule } from 'pck-api';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { EntryComponent } from './components/entry-component';
import { NotificationComponent } from './components/notification/notification.component';
import { TemplateMasterComponent } from './components/template-master/template-master.component';
import { NotificationServiceAppRoutingModule } from './notification-service-app-routing.module';
import { NotificationService } from './services/notification-service';
import { TemplatesComponent } from './components/template-master/templates.component';
import { TemplateService } from './services/template-service';
import { TemplateSettingComponent } from './components/template-setting/template-setting.component';
import { TemplateSettingDetailComponent } from './components/template-setting/template-setting-detail.component';
import { TemplateSettingService } from './services/template-setting-service';
import { EmailComponent } from './components/template-setting/email/email.component';
import { SmsComponent } from './components/template-setting/sms/sms.component';
import { WhatsappComponent } from './components/template-setting/whatsapp/whatsapp.component';
import { WebComponent } from './components/template-setting/web/web.component';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { NgSelectModule } from '@ng-select/ng-select';
import { AngularEditorModule } from '@kolkov/angular-editor';
import { CdkTreeModule } from '@angular/cdk/tree';
import { CdkTableModule } from '@angular/cdk/table';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { DndModule } from "ngx-drag-drop";
import { ProviderDetailComponent } from './components/provider-detail/provider-detail.component';
import { EmailProviderComponent } from './components/provider-detail/email-provider/email-provider.component';
import { SmsProviderComponent } from './components/provider-detail/sms-provider/sms-provider.component';
import { ProvidersComponent } from './components/provider-detail/providers.component';
import { ProviderService } from './services/provider-service';
import { SharedService } from './services/shared.service';
import { SmsTableComponent } from './components/notification/sms-table/sms-table.component';
import { SmsDetailsComponent } from './components/notification/sms-details/sms-details.component';
import { NotificationEmailTableComponent } from './components/notification/notification-email-table/notification-email-table.component';
import { EmailDetailComponent } from './components/notification/email-detail/email-detail.component';
import { NotificationConfigurationComponent } from './components/notification-configuration/notification-configuration.component';
import { NotificationConfigService } from './services/notification-config-service';
import { NotificationSettingService } from './services/notification-setting-service';
import { NotificationChannelSettingComponent } from './components/notification-channel-setting/notification-channel-setting.component';
import { GenericSmsConfigurationComponent } from './components/generic-sms-configuration/generic-sms-configuration.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { WhatsappDetailsComponent } from './components/notification/whatsapp-details/whatsapp-details.component';
import { WhatsappTableComponent } from './components/notification/whatsapp-table/whatsapp-table.component';
import { WebTableComponent } from './components/notification/web-table/web-table.component';
import { WebDetailsComponent } from './components/notification/web-details/web-details.component';
import { VideoConsultationSettingComponent } from './components/video-consultation-setting/video-consultation-setting.component';
import { VideoConsultationSettingDetailComponent } from './components/video-consultation-setting/video-consultation-setting-detail.component';
import { VideoConsultationSettingService } from './services/video-consultation-setting-service';
import { CommunicationSettingService } from './services/communicationsetting-service';
import { JwBootstrapSwitchNg2Module } from 'jw-bootstrap-switch-ng2';
@NgModule({
  declarations: [
    EntryComponent,
    NotificationComponent,
    TemplateMasterComponent,
    TemplatesComponent,
    TemplateSettingComponent,
    TemplateSettingDetailComponent,
    EmailComponent,
    SmsComponent,
    WhatsappComponent,
    WebComponent,
    ProviderDetailComponent,
    ProvidersComponent,
    EmailProviderComponent,
    SmsProviderComponent,
    SmsTableComponent,
    SmsDetailsComponent,
    NotificationEmailTableComponent,
    EmailDetailComponent,
    NotificationConfigurationComponent,
    NotificationChannelSettingComponent,
    GenericSmsConfigurationComponent,
    WhatsappDetailsComponent,
    WhatsappTableComponent,
    WebTableComponent,
    WebDetailsComponent,
    VideoConsultationSettingComponent,
    VideoConsultationSettingDetailComponent,
  ],
  imports: [
    CommonModule,
    NotificationServiceAppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    NgMultiSelectDropDownModule.forRoot(),
    NgSelectModule,
    AngularEditorModule,
    CdkTableModule,
    CdkTreeModule,
    DragDropModule,
    DndModule,
    FontAwesomeModule,
    JwBootstrapSwitchNg2Module
  ],
  providers: [
    NotificationService,
    TemplateService,
    TemplateSettingService,
    ProviderService,
    SharedService,
    NotificationConfigService,
    NotificationSettingService,
    VideoConsultationSettingService,
    CommunicationSettingService
  ],
  exports: []
})
export class NotificationServiceAppModule {
  constructor(@Optional() @SkipSelf() parentModule: NotificationServiceAppModule) {
    if (parentModule) console.log("NotificationServiceAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<NotificationServiceAppModule> {
    return {
      ngModule: NotificationServiceAppModule,
      providers: [
        NotificationService,
        TemplateService,
        TemplateSettingService,
        ProviderService,
        SharedService,
        NotificationConfigService,
        VideoConsultationSettingService
      ],
    };
  }

  static forChild(): ModuleWithProviders<NotificationServiceAppModule> {
    return {
      ngModule: NotificationServiceAppModule,
      providers: [

      ]
    };
  }
}
