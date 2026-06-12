import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { EntryComponent } from "./components/entry-component";
import { NotificationConfigurationComponent } from "./components/notification-configuration/notification-configuration.component";
import { NotificationComponent } from "./components/notification/notification.component";
import { ProviderDetailComponent } from "./components/provider-detail/provider-detail.component";
import { ProvidersComponent } from "./components/provider-detail/providers.component";
import { TemplateMasterComponent } from "./components/template-master/template-master.component";
import { TemplatesComponent } from "./components/template-master/templates.component";
import { TemplateSettingDetailComponent } from "./components/template-setting/template-setting-detail.component";
import { TemplateSettingComponent } from "./components/template-setting/template-setting.component";
import { NotificationChannelSettingComponent } from "./components/notification-channel-setting/notification-channel-setting.component";
import { VideoConsultationSettingComponent } from "./components/video-consultation-setting/video-consultation-setting.component";
import { VideoConsultationSettingDetailComponent } from "./components/video-consultation-setting/video-consultation-setting-detail.component";

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "provider-setting",
        component: NotificationComponent,
        data: { title: "SubMenu.ProviderSetting", icon: "vsm-icon pe-7s-lock" },
      },
      {
        path: "video-consultation-setting",
        component: VideoConsultationSettingComponent,
        data: {
          title: "SubMenu.VideoConsultationSetting",
          icon: "vsm-icon pe-7s-lock",
        },
      },
      {
        path: "video-consultation-setting/create",
        component: VideoConsultationSettingDetailComponent,
        data: {
          title: "SubMenu.VideoConsultationSetting",
          icon: "vsm-icon pe-7s-lock",
        },
      },
      {
        path: "video-consultation-setting/edit/:id",
        component: VideoConsultationSettingDetailComponent,
        data: {
          title: "SubMenu.VideoConsultationSetting",
          icon: "vsm-icon pe-7s-lock",
        },
      },
      {
        path: "notification-channel-setting",
        component: NotificationChannelSettingComponent,
        data: {
          title: "SubMenu.NotificationChannelSetting",
          icon: "vsm-icon pe-7s-lock",
          aclmodule: ["System Setup", "DR"],
        },
      },
      {
        path: "template",
        component: TemplatesComponent,
        data: {
          title: "SubMenu.NotificationTemplate",
          icon: "vsm-icon pe-7s-lock",
        },
      },
      {
        path: "notification-template/create",
        component: TemplateMasterComponent,
        data: {
          title: "SubMenu.NotificationTemplate",
          icon: "vsm-icon pe-7s-lock",
        },
      },
      {
        path: "notification-template/edit/:id",
        component: TemplateMasterComponent,
        data: {
          title: "SubMenu.NotificationTemplate",
          icon: "vsm-icon pe-7s-lock",
        },
      },
      {
        path: "template-setting",
        component: TemplateSettingComponent,
        data: { title: "SubMenu.TemplateSetting", icon: "vsm-icon pe-7s-lock" },
      },
      {
        path: "template-setting/create",
        component: TemplateSettingDetailComponent,
        data: { title: "SubMenu.TemplateSetting", icon: "vsm-icon pe-7s-lock" },
      },
      {
        path: "template-setting/edit/:id",
        component: TemplateSettingDetailComponent,
        data: { title: "SubMenu.TemplateSetting", icon: "vsm-icon pe-7s-lock" },
      },
      {
        path: "provider",
        component: ProvidersComponent,
        data: { title: "SubMenu.Provider", icon: "vsm-icon pe-7s-lock" },
      },
      {
        path: "provider/create",
        component: ProviderDetailComponent,
        data: { title: "SubMenu.Provider", icon: "vsm-icon pe-7s-lock" },
      },
      {
        path: "provider/edit/:id",
        component: ProviderDetailComponent,
        data: { title: "SubMenu.Provider", icon: "vsm-icon pe-7s-lock" },
      },
      {
        path: "notification-configuration",
        component: NotificationConfigurationComponent,
        data: {
          title: "SubMenu.NotificationConfiguration",
          icon: "vsm-icon pe-7s-lock",
        },
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class NotificationServiceAppRoutingModule {}
