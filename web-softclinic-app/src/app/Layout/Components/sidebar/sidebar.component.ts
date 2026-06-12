import { select } from "@angular-redux/store";
import { DOCUMENT } from "@angular/common";
import {
  Component,
  ComponentFactoryResolver,
  Inject,
  OnDestroy,
  OnInit,
  ViewChild,
  ViewContainerRef,
} from "@angular/core";
import { BreakpointObserver } from "@angular/cdk/layout";
import { ActivatedRoute, Router } from "@angular/router";
import { JwtHelperService } from "@auth0/angular-jwt";
import { CommonMethod, ResourceTranslationService, control } from "pck-general-components";
import { Observable } from "rxjs";
import { AccordionComponent } from "src/app/accordion/accordion.component";

import { ThemeOptions } from "../../../theme-options";
import { SharedService as PckSharedService } from "pck-general-components";
import { SharedService } from "src/app/Service/shared.service";
import { NgbPanelChangeEvent } from "@ng-bootstrap/ng-bootstrap";
import jwt_decode from "jwt-decode";
import { Subject } from "rxjs";
import { distinctUntilChanged, map, takeUntil } from "rxjs/operators";

@Component({
  selector: "app-sidebar",
  templateUrl: "./sidebar.component.html",
  styles: [
    `
      .vsm-arrow {
        transition: transform 0.3s ease;
        transform: rotate(0deg);
      }
      .vsm-arrow.vsm-arrow-open {
        transform: rotate(180deg) !important;
      }
    `,
  ],
})
export class SidebarComponent implements OnInit, OnDestroy {
  @ViewChild("viewContainerRef", { static: true, read: ViewContainerRef })
  VCR: ViewContainerRef;

  activePanelId: string | null = null;
  setStyle: string = "";
  public extraParameter: any;
  public selectmenu: string;
  public permissionMenu: Array<control> = [];
  public permissionSubMenu: Array<control> = [];
  public mainMenu: Array<control> = [
    {
      icon: "vsm-icon pe-7s-home",
      id: "0",
      parentid: "0",
      title: "Menu.Home",
      url: "/dashboard/home",
      aclmodule: ["Dashboard", "Home"],
    },
    {
      icon: "vsm-icon pe-7s-portfolio",
      id: "1",
      parentid: "1",
      title: "Menu.QuickDashboard",
      url: "",
      aclmodule: ["Dashboard", "AF", "IX", "Laboratory POS", "FD", "Pharmacy Setup", "IY", "InDoor Patient", "JU"],
    },
    {
      icon: "vsm-icon lnr-chart-bars",
      id: "2",
      parentid: "2",
      title: "Menu.InfoPanel",
      url: "/dashboard/Dashboard3",
      aclmodule: ["Dashboard", "GX"],
    },
    {
      icon: "vsm-icon pe-7s-id",
      id: "3",
      parentid: "3",
      title: "Menu.PatientRegistration",
      url: "",
      aclmodule: [
        "Patient Registration",
        "Patient ServiceMaster",
        "AA",
        "AB",
        "AC",
        "AD",
        "AE",
        "IL",
      ],
    },
    {
      icon: "vsm-icon pe-7s-date",
      id: "4",
      parentid: "4",
      title: "Menu.AppointmentScheduling",
      url: "",
      aclmodule: [
        "Appointment Masters",
        "Appointment Scheduling",
        "AG",
        "Billing Setup",
        "AH",
        "AI",
        "AJ",
        "AK",
        "AL",
      ],
    },
    {
      icon: "vsm-icon pe-7s-monitor",
      id: "5",
      parentid: "5",
      title: "Menu.BayManagement",
      url: "",
      aclmodule: ["CPOE", "CA"],
    },
    {
      icon: "vsm-icon pe-7s-monitor",
      id: "6",
      parentid: "6",
      title: "Menu.InDoorManagement",
      url: "",
      aclmodule: [
        "Admission",
        "Admission List",
        "BE",
        "Bed Chart",
        "BF",
        "Operation Theater Schedule",
        "BG",
        "Discharge",
        "Patient Discharge",
        "BH",
        "Admission",
        "Patient Transfer",
        "BI",
        "ADT Masters",
        "Bed Master",
        "Admission Type Profile",
        "Reasons for Admission Request",
        "Rejection Comments Profile",
        "Bed Specifications",
        "Bed Class",
        "Bed Masters",
        "IPD Billing Lis",
        "IPD Receipt List",
        "BJ",
        "BK",
        "BL",
        "BM",
        "BN",
        "GD",
        "GG",
        "GJ",
        "GK",
        "GN",
        "GO",
        "GQ",
        "GE",
        "GF",
        "BO",
        "GB",
        "GP",
        "HX",
        "HY",
      ],
    },
    {
      icon: "vsm-icon pe-7s-culture",
      id: "7",
      parentid: "7",
      title: "Menu.NursingWorkBench",
      url: "",
      aclmodule: ["CPOE", "DX", "DW"],
    },
    {
      icon: "vsm-icon pe-7s-user-female",
      id: "8",
      parentid: "8",
      title: "Menu.DoctorWorkBench",
      url: "",
      aclmodule: [
        "Doctor Work bench",
        "CPOE",
        "AP",
        "AQ",
        "AR",
        "AS",
        "AT",
        "AU",
        "AV",
        "AW",
        "AX",
        "AY",
        "AZ",
        "BA",
        "BB",
        "BC",
        "Frequency",
      ],
    },
    {
      icon: "vsm-icon pe-7s-note2",
      id: "9",
      parentid: "9",
      title: "Menu.PatientAccountingandBilling",
      url: "",
      aclmodule: [
        "Billing & Sattlements",
        "Billing Dashboard",
        "CB",
        "GY",
        "FG",
        "Billing Setup",
        "Bill List",
        "Receipt List",
        "OPD Transaction",
        "IPD Transaction",
        "GV",
        "CC",
        "GW",
        "GU",
        "FF",
        "CD",
        "IV",
        "EY",
        "EZ",
        "FB",
        "FC",
        "Billing Setup",
        "Bank",
        "Service",
        "Tax",
        "Tax Configuration",
        "Package Master",
        "Organisation Master",
        "Base-Rate-Tariffs",
        "Doctor Share or Rewards",
        "CE",
        "CF",
        "CG",
        "CH",
        "CI",
        "CJ",
        "CK",
        "CL",
        "FJ",
        "ED",
        "EE",
        "JA",
        "EF",
      ],
    },
    {
      icon: "vsm-icon pe-7s-science",
      id: "10",
      parentid: "10",
      title: "Menu.Laboratory",
      url: "",
      aclmodule: [
        "Laboratory POS",
        "FD",
        "BP",
        "Laboratory Master",
        "Lab Receipt List",
        "Lab Billing List",
        "BR",
        "BS",
        "BT",
        "BU",
        "BV",
        "BW",
        "BX",
        "BY",
        "BZ",
        "HZ",
        "IA",
        "Laboratory Setup",
      ],
    },

    {
      icon: "vsm-icon pe-7s-config",
      id: "20",
      parentid: "20",
      title: "Menu.Radiology",
      url: "",
      aclmodule: ["Laboratory POS", "BQ", "HB", "HC", "HD"],
    },
    // {
    //   icon: "vsm-icon fa fa-medkit",
    //   id: "20",
    //   parentid: "20",
    //   title: "Menu.Radiology",
    //   url: "",
    //   aclmodule: ["Laboratory POS", "BQ"],
    // },
    {
      icon: "vsm-icon pe-7s-plugin",
      id: "11",
      parentid: "11",
      title: "Menu.PharmacyManagement",
      url: "",
      aclmodule: ["Pharmacy Setup", "HA", "AM", "AN", "AO", "IB", "IC", "IN"],
    },
    {
      icon: "vsm-icon pe-7s-albums",
      id: "12",
      parentid: "12",
      title: "Menu.InventoryManagement",
      url: "",
      aclmodule: [
        "Inventory Setup",
        "CM",
        "CN",
        "FV",
        "CO",
        "CP",
        "Current Stock Summary Report",
        "Current Stock Details Report",
        "Gst Report",
        "Item Ledger",
        "Stock Expiry Report",
        "CU",
        "CV",
        "CW",
        "FA",
        "IT",
        "IU",
        "IZ",
        "FL",
        "Purchase Return",
        "CQ",
        "Stock Adjustment",
        "CR",
        "Stock Transfer",
        "CS",
        "Stock Consumption",
        "CT",
        "FE",
        "FT",
        "FU",
        "Inventory Setup",
        "Item",
        "Item Category",
        "Supplier",
        "Store Master",
        "Sale GST Report",
        "Purchase GST Report",
        "CX",
        "CY",
        "CZ",
        "DA",
        "FQ",
        "FR",
        "FW",
        "FX",
        "FZ",
        "GA",
        "GC",
        "FN",
        "FO",
        "HE",
        "HF",
        "IK",
        "IM",
      ],
    },
    {
      icon: "vsm-icon pe-7s-box2",
      id: "21",
      parentid: "21",
      title: "Menu.AssetManagment",
      url: "",
      aclmodule: [
        "Asset Management",
        "HG",
        "HH",
        "HI",
        "HJ",
        "HK",
        "HL",
        "HM",
        "HN",
        "HO",
        "HP",
      ],
    },
    {
      icon: "vsm-icon pe-7s-tools",
      id: "22",
      parentid: "22",
      title: "Menu.MaintenanceManagement",
      url: "",
      aclmodule: [
        "Maintenance Management",
        "HQ",
        "HR",
        "HS",
        "HT",
        "HU",
        "HV",
        "HW",
      ],
    },
    {
      icon: "vsm-icon pe-7s-box2",
      id: "23",
      parentid: "23",
      title: "Menu.ComplaintManagement",
      url: "",
      aclmodule: ["Complaint Management", "Complaint Dashboard", "IH", "II", "IJ", "IR"],
    },
    {
      icon: "vsm-icon pe-7s-display2",
      id: "24",
      parentid: "24",
      title: "Menu.QueueManagement",
      url: "",
      aclmodule: ["Queue Management System", "JI", "JN", "JO", "JP", "JQ"],
    },
    {
      icon: "vsm-icon pe-7s-shield",
      id: "13",
      parentid: "13",
      title: "Menu.Insurance",
      url: "",
      aclmodule: [
        "Pre-Authorizations",
        "EG",
        "EH",
        "Claim Management",
        "EL",
        "EM",
        "Insurance Master",
        "EQ",
        "ER",
        "ES",
        "ET",
        "EU",
        "EV",
        "EX",
        "EW",
      ],
    },
    {
      icon: "vsm-icon pe-7s-safe",
      id: "14",
      parentid: "14",
      title: "Menu.FileManager",
      url: "",
      aclmodule: ["File Manager", "DY", "DZ"],
    },
    {
      icon: "vsm-icon pe-7s-medal",
      id: "15",
      parentid: "15",
      title: "Menu.Certificate",
      url: "",
      aclmodule: ["CPOE", "GL", "GM"],
    },
    {
      icon: "vsm-icon pe-7s-graph2",
      id: "26",
      parentid: "26",
      title: "Menu.AccountModule",
      url: "",
      aclmodule: ["Account Module", "IS"],
    },
    {
      icon: "vsm-icon pe-7s-graph2",
      id: "25",
      parentid: "25",
      title: "Menu.MISReport",
      url: "",
      aclmodule: ["MIS Report", "ID"],
    },
    {
      icon: "vsm-icon pe-7s-comment",
      id: "28",
      parentid: "28",
      title: "Menu.PatientRelationshipManagement",
      url: "",
      aclmodule: ["Patient Relationship Management", "JB", "JC", "JD", "JE", "JF", "JG", "JH", "JJ", "JK", "JL", "JM", "JV", "JW", "JX", "JY", "JZ", "KA"],
    },
    {
      icon: "vsm-icon pe-7s-notebook",
      id: "16",
      parentid: "16",
      title: "Menu.GeneralMasters",
      url: "",
      aclmodule: [
        "System Setup",
        "City",
        "Department",
        "Facility",
        "Location",
        "DB",
        "DC",
        "DD",
        "DE",
        "DJ",
        "DI",
        "DF",
        "DG",
        "DH",
      ],
    },
    {
      icon: "vsm-icon pe-7s-users",
      id: "17",
      parentid: "17",
      title: "Menu.HumanResource",
      url: "",
      aclmodule: [
        "System Setup",
        "Employee",
        "Pay Scaletype Master",
        "Pay Scale Master",
        "Leavetype Master",
        "Employee Leave Master",
        "Leave Reason Master",
        "Employee Leave Request",
        "Employee Leave Approval",
        "Shift Master",
        "Holiday Master",
        "Attendance",
        "FI",
        "DK",
        "DL",
        "FH",
        "FK",
        "FP",
        "FM",
        "FS",
        "FY",
        "GH",
        "GI",
        "GR",
      ],
    },
    {
      icon: "vsm-icon pe-7s-config",
      id: "18",
      parentid: "18",
      title: "Menu.Configurations",
      url: "",
      aclmodule: [
        "User Management",
        "DM",
        "DN",
        "System Setup",
        "System Settings",
        "Widget Setting",
        "Notification Channel Setting",
        "License Detail",
        "My Wallet",
        "DO",
        "DP",
        "DR",
        "DT",
        "DU",
        "DQ",
        "DS",
        "DV",
      ],
    },

    {
      icon: "vsm-icon pe-7s-config",
      id: "19",
      parentid: "19",
      title: "Menu.Softcath",
      url: "",
      aclmodule: ["Softcath"],
    },
    {
      icon: "vsm-icon pe-7s-display1",
      id: "27",
      parentid: "27",
      title: "Menu.OverallDashboard",
      url: "",
      aclmodule: ["Complaint Management", "Complaint Dashboard", "IH"],
    },
  ];

  public submenu: Array<control> = [
    {
      icon: "",
      title: "SubMenu.Dashboard",
      id: "1",
      parentid: "1",
      url: "/dashboard",
      aclmodule: ["Dashboard", "AF"],
    },
    {
      icon: "",
      title: "SubMenu.Reception",
      id: "2",
      parentid: "1",
      url: "external",
      aclmodule: ["Dashboard", "IX"],
    },
    {
      icon: "",
      title: "SubMenu.Lab",
      id: "3",
      parentid: "1",
      url: "external",
      aclmodule: ["Laboratory POS", "FD"],
    },
    {
      icon: "",
      title: "SubMenu.Pharmacy",
      id: "4",
      parentid: "1",
      url: "external",
      aclmodule: ["Pharmacy Setup", "IY"],
    },
    {
      icon: "",
      title: "SubMenu.IndoorPatient",
      id: "5",
      parentid: "1",
      url: "external",
      aclmodule: ["InDoor Patient", "JU"],
    },
    {
      icon: "",
      title: "SubMenu.PatientRegistraion",
      id: "",
      parentid: "3",
      url: "/patient/patientregistration/create",
      aclmodule: ["Patient ServiceMaster", "AA"],
    },
    /*   {
      icon: "",
      title: "SubMenu.AadhaarScanner",
      id: "3",
      parentid: "3",
      url: "/patient/aadhaar-scanner",
      aclmodule: ["Patient ServiceMaster", "AA"],
    }, */
    {
      icon: "",
      title: "SubMenu.Views",
      id: "3",
      parentid: "3",
      url: "",
      aclmodule: ["Patient ServiceMaster", "AB"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.PatientsList",
          id: "3",
          parentid: "3",
          url: "/patient/patientregistration",
          aclmodule: ["Patient ServiceMaster", "AB"],
        },
        {
          icon: "",
          title: "SubMenu.PatientDetailsReport",
          id: "3",
          parentid: "3",
          url: "/patient/patientdetails-report",
          aclmodule: ["Patient Details Report", "IL"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "3",
      parentid: "3",
      url: "",
      aclmodule: ["Patient ServiceMaster", "AC", "AD", "AE"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.PatientPrefix",
          id: "3",
          parentid: "3",
          url: "/patient/patient-prefix",
          aclmodule: ["Patient ServiceMaster", "AE"],
        },
        {
          icon: "",
          title: "SubMenu.PatientType",
          id: "3",
          parentid: "3",
          url: "/patient/patient-types",
          aclmodule: ["Patient ServiceMaster", "AC"],
        },
        {
          icon: "",
          title: "SubMenu.RegistrationType",
          id: "3",
          parentid: "3",
          url: "/patient/registration-types",
          aclmodule: ["Patient ServiceMaster", "AD"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.OutPatientScheduling",
      id: "5.1",
      parentid: "4",
      url: "/appointment/appointment-outpatient/create",
      aclmodule: ["Appointment Scheduling", "AG"],
    },
    {
      icon: "",
      title: "SubMenu.Views",
      id: "25",
      parentid: "4",
      url: "",
      aclmodule: ["Billing Setup", "AH"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.AppointmentList",
          id: "5.2",
          parentid: "4",
          url: "/appointment/appointment",
          aclmodule: ["Appointment Masters", "AH"],
        },
        {
          icon: "",
          title: "SubMenu.FollowupPatientList",
          id: "5.3",
          parentid: "4",
          url: "/appointment/followup-patient",
          aclmodule: ["Followup Patient List", "IW"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "6",
      parentid: "4",
      url: "",
      aclmodule: ["Appointment Masters", "AI", "AJ", "AK", "AL"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.AppointmentCategory",
          id: "6.1",
          parentid: "4",
          url: "/appointment/appointment-category",
          aclmodule: ["Appointment Masters", "AI"],
        },
        {
          icon: "",
          title: "SubMenu.AppointmentSlotTypes",
          id: "6.2",
          parentid: "4",
          url: "/appointment/appointment-slot-type",
          aclmodule: ["Appointment Masters", "AJ"],
        },
        {
          icon: "",
          title: "SubMenu.Clinic",
          id: "6.3",
          parentid: "4",
          url: "/appointment/clinic",
          aclmodule: ["Appointment Masters", "AK"],
        },
        {
          icon: "",
          title: "SubMenu.ResourceCalendar",
          id: "5.1",
          parentid: "4",
          url: "/appointment/resource-calendar",
          aclmodule: ["Appointment Masters", "AL"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.BayDashboard",
      id: "5",
      parentid: "5",
      url: "/cpoe/bay-management",
      aclmodule: ["CPOE", "CA"],
    },
    {
      icon: "",
      title: "SubMenu.DoctorDashboard",
      id: "6",
      parentid: "8",
      url: "/cpoe/dwb-list",
      aclmodule: ["CPOE", "AP"],
    },
    {
      icon: "",
      title: "SubMenu.NursingWorkBench",
      id: "7",
      parentid: "7",
      url: "/cpoe/nursingworkbench",
      aclmodule: ["CPOE", "DW"],
    },
    {
      icon: "",
      title: "SubMenu.WardManagement",
      id: "7",
      parentid: "7",
      url: "/cpoe/wardmanagement",
      aclmodule: ["CPOE", "DX"],
    },
    /*{
        icon: "",
        title: "SubMenu.BayDashboard",
        id: "30",
        parentid: "5",
        url: "/cpoe/bay-management",
        aclmodule: ["CPOE"],
      },*/
    // {
    //   icon: "",
    //   title: "SubMenu.SoapNotes",
    //   id: "",
    //   parentid: "6",
    //   url: "/cpoe/patient-soap-notes",
    //   aclmodule: ["Doctor Work bench"],
    // },
    // {
    //   icon: "",
    //   title: "SubMenu.PatientAllergyMaster",
    //   id: "",
    //   parentid: "6",
    //   url: "/cpoe/patientallergymaster/create",
    //   aclmodule: ["CPOE"]
    // },
    // {
    //   icon: "",
    //   title: "SubMenu.PatientVitalSignRecording",
    //   id: "",
    //   parentid: "6",
    //   url: "/cpoe/vital-sign-recording/create",
    //   aclmodule: ["CPOE"],
    // },
    // {
    //   icon: "",
    //   title: "SubMenu.DiagnosisProblemRecordning",
    //   id: "",
    //   parentid: "6",
    //   url: "/cpoe/diagnosisproblemrecording",
    //   aclmodule: ["CPOE"],
    // },
    {
      icon: "",
      title: "SubMenu.Views",
      id: "",
      parentid: "8",
      url: "",
      aclmodule: ["CPOE", "AQ", "AR"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.SoapNotesList",
          id: "",
          parentid: "8",
          url: "/cpoe/soapnote-list",
          aclmodule: ["CPOE", "AQ"],
        },
        {
          icon: "",
          title: "SubMenu.PateintOrderList",
          id: "25.01",
          parentid: "8",
          url: "/cpoe/pateintorderlist",
          aclmodule: ["CPOE", "AR"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "",
      parentid: "8",
      url: "",
      aclmodule: [
        "CPOE",
        "AS",
        "AT",
        "AU",
        "AV",
        "AW",
        "AX",
        "AY",
        "AZ",
        "BA",
        "BB",
        "BC",
        "FG",
        "Billing Estimate",
        "Frequency",
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.AllergenMaster",
          id: "",
          parentid: "8",
          url: "/cpoe/allergenmaster",
          aclmodule: ["CPOE", "AS"],
        },
        // {
        //   icon: "",
        //   title: "SubMenu.Dynemic",
        //   id: "",
        //   parentid: "6",
        //   url: "/cpoe/dynemic",
        //   aclmodule: ["CPOE"],
        // },
        {
          icon: "",
          title: "SubMenu.AllergyCategory",
          id: "",
          parentid: "8",
          url: "/cpoe/allergycategory",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.ChiefComplaintsProblems",
          id: "",
          parentid: "8",
          url: "/cpoe/chiefcomplaints",
          aclmodule: ["CPOE", "AT"],
        },
        {
          icon: "",
          title: "SubMenu.Diagnosis",
          id: "",
          parentid: "8",
          url: "/cpoe/diagnosis/create",
          aclmodule: ["CPOE", "AU"],
        },
        {
          icon: "",
          title: "SubMenu.DignosisStage",
          id: "",
          parentid: "8",
          url: "/cpoe/diagnosisstage",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.ReactionMaster",
          id: "",
          parentid: "8",
          url: "/cpoe/reactionmaster",
          aclmodule: ["CPOE", "AV"],
        },
        {
          icon: "",
          title: "SubMenu.SentenceBuilder",
          id: "",
          parentid: "8",
          url: "/cpoe/sentencebuilder",
          aclmodule: ["CPOE", "AW"],
        },
        {
          icon: "",
          title: "SubMenu.Severity",
          id: "",
          parentid: "8",
          url: "/cpoe/severity",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.SoapNoteTamplate",
          id: "",
          parentid: "8",
          url: "/cpoe/soapnotestemplate",
          aclmodule: ["CPOE", "AX"],
        },
        {
          icon: "",
          title: "SubMenu.NotesQuestionnaire",
          id: "",
          parentid: "8",
          url: "/cpoe/notesquestionnaires",
          aclmodule: ["CPOE", "AY"],
        },
        {
          icon: "",
          title: "SubMenu.TempateSection",
          id: "",
          parentid: "8",
          url: "/cpoe/tempatesectionmaster",
          aclmodule: ["CPOE", "AZ"],
        },
        {
          icon: "",
          title: "SubMenu.VitalMaster",
          id: "",
          parentid: "8",
          url: "/cpoe/vitalmaster",
          aclmodule: ["CPOE", "BA"],
        },
        {
          icon: "",
          title: "SubMenu.VitalSignChartConfiguration",
          id: "",
          parentid: "8",
          url: "/cpoe/vitalsignchartconfiguration",
          aclmodule: ["CPOE", "BB"],
        },
        {
          icon: "",
          title: "SubMenu.VitalSignChartSection",
          id: "",
          parentid: "8",
          url: "/cpoe/vitalsignchartsection",
          aclmodule: ["CPOE", "BC"],
        },
        {
          icon: "",
          title: "SubMenu.FrequencyMaster",
          id: "",
          parentid: "8",
          url: "/cpoe/frequencymaster",
          aclmodule: ["CPOE", "BD"],
        },

        // {
        //   icon: "",
        //   title: "SubMenu.Mediacations",
        //   id: "",
        //   parentid: "6",
        //   url: "/cpoe/addMediacations",
        //   aclmodule: ["CPOE"],
        // },
      ],
    },
    {
      icon: "",
      title: "SubMenu.BillingMain",
      id: "",
      parentid: "9",
      url: "/accounts/billing-main",
      aclmodule: ["Billing & Sattlements", "Billing Dashboard", "CB"],
    },
    {
      icon: "",
      title: "SubMenu.invoiceCancellation",
      id: "",
      parentid: "9",
      url: "/accounts/invoice-cancellation",
      aclmodule: ["Billing & Sattlements", "GY"],
    },
    {
      icon: "",
      title: "SubMenu.BillingEstimateMain",
      id: "",
      parentid: "9",
      url: "/accounts/billing-estimate-main",
      aclmodule: ["Billing & Sattlements", "FG"],
    },
    // {
    //   icon: "",
    //   title: "SubMenu.OutPatientInvoicing",
    //   id: "",
    //   parentid: "7",
    //   url: "/accounts/invoice/create",
    //   aclmodule: ["Billing & Sattlements"],
    // },
    // {
    //   icon: "",
    //   title: "SubMenu.PrintInvoice",
    //   id: "15.3",
    //   parentid: "7",
    //   url: "/accounts/print",
    //   aclmodule: ["Billing & Sattlements"],
    // },
    // {
    //   icon: "",
    //   title: "SubMenu.Settlement",
    //   id: "",
    //   parentid: "7",
    //   url: "/accounts/settlement/create",
    //   aclmodule: ["Billing & Sattlements"],
    // },
    // {
    //   icon: "",
    //   title: "SubMenu.Cancellations",
    //   id: "15.4",
    //   parentid: "7",
    //   url: "/accounts/cancellation",
    //   aclmodule: ["Billing & Sattlements"],
    // },
    {
      icon: "",
      title: "SubMenu.Views",
      id: "",
      parentid: "9",
      url: "",
      aclmodule: [
        "Billing Setup",
        "Bill List",
        "Receipt List",
        "OPD Transaction",
        "IPD Transaction",
        "Deposit Report",
        "Patient Ledger",
        "Patient Os",
        "CC",
        "CD",
        "IV",
        "EY",
        "EZ",
        "FB",
        "FC",
        "GU",
        "GV",
        "GW",
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.InvoiceList",
          id: "",
          parentid: "9",
          url: "/accounts/mainbilling",
          aclmodule: ["Billing & Sattlements", "Bill List", "CC"],
        },
        {
          icon: "",
          title: "SubMenu.ReceiptList",
          id: "",
          parentid: "9",
          url: "/accounts/receiptlist",
          aclmodule: ["Billing & Sattlements", "Receipt List", "CD"],
        },
        {
          icon: "",
          title: "SubMenu.DepositeList",
          id: "",
          parentid: "9",
          url: "/accounts/depositList",
          aclmodule: ["Billing & Sattlements", "Deposit List", "IV"],
        },
        {
          icon: "",
          title: "SubMenu.RefundList",
          id: "",
          parentid: "9",
          url: "/accounts/refundList",
          aclmodule: ["Billing Setup", "Refund List", "IQ"],
        },
        {
          icon: "",
          title: "SubMenu.PatientOs",
          id: "",
          parentid: "9",
          url: "/accounts/patient-os",
          aclmodule: ["Billing & Sattlements", "Patient Os", "GW"],
        },
        {
          icon: "",
          title: "SubMenu.DepositReport",
          id: "",
          parentid: "9",
          url: "/accounts/deposit-report",
          aclmodule: ["Billing & Sattlements", "Deposit Report", "GU"],
        },
        {
          icon: "",
          title: "SubMenu.patientledger",
          id: "",
          parentid: "9",
          url: "/accounts/patientledger",
          aclmodule: ["Billing & Sattlements", "Patient Ledger", "GV"],
        },
        {
          icon: "",
          title: "SubMenu.OPDTransaction",
          id: "",
          parentid: "9",
          url: "/accounts/opdtransactionlist",
          aclmodule: ["Billing & Sattlements", "OPD Transaction", "EY"],
        },
        {
          icon: "",
          title: "SubMenu.IPDTransaction",
          id: "",
          parentid: "9",
          url: "/accounts/ipdtransactionlist",
          aclmodule: ["Billing & Sattlements", "IPD Transaction", "EZ"],
        },
        {
          icon: "",
          title: "SubMenu.CashManagement",
          id: "",
          parentid: "9",
          url: "/accounts/cash-management",
          aclmodule: ["Billing & Sattlements", "FB"],
        },
        {
          icon: "",
          title: "SubMenu.OperatorPaymentsReport",
          id: "",
          parentid: "9",
          url: "/accounts/cash-management-user-wise",
          aclmodule: ["Billing & Sattlements", "FC"],
        },
        {
          icon: "",
          title: "SubMenu.GroupwiseBillingReport",
          id: "",
          parentid: "10",
          url: "/accounts/groupwise-billing-report",
          aclmodule: ["Billing & Sattlements", "IO"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "",
      parentid: "9",
      url: "",
      aclmodule: [
        "Billing Setup",
        "Bank",
        "Service",
        "Tax",
        "Tax Configuration",
        "Package Master",
        "Organisation Master",
        "Base-Rate-Tariffs",
        "Doctor Share or Rewards",
        "CE",
        "CF",
        "CG",
        "CH",
        "CI",
        "CJ",
        "CK",
        "CL",
        "FJ",
        "ED",
        "EE",
        "JA",
        "EF",
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.Bank",
          id: "",
          parentid: "9",
          url: "/accounts/bank",
          aclmodule: ["Billing Setup", "Bank", "CE"],
        },
        {
          icon: "",
          title: "SubMenu.Services",
          id: "",
          parentid: "9",
          url: "/generalmaster/services",
          aclmodule: ["Billing Setup", "Service", "CF"],
        },
        {
          icon: "",
          title: "SubMenu.ServiceGroups",
          id: "",
          parentid: "90",
          url: "/generalmaster/service-group",
          aclmodule: ["Billing Setup"],
        },
        {
          icon: "",
          title: "SubMenu.SectionMaster",
          id: "",
          parentid: "90",
          url: "/generalmaster/section-master",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Tax",
          id: "",
          parentid: "9",
          url: "/accounts/tax",
          aclmodule: ["Billing Setup", "Tax", "CG"],
        },
        {
          icon: "",
          title: "SubMenu.TaxConfiguration",
          id: "",
          parentid: "9",
          url: "/accounts/tax-configuration",
          aclmodule: ["Billing Setup", "Tax Configuration", "CH"],
        },
        {
          icon: "",
          title: "SubMenu.Packages",
          id: "",
          parentid: "9",
          url: "/generalmaster/packages",
          aclmodule: ["Billing Setup", "Package Master", "CI"],
        },
        {
          icon: "",
          title: "SubMenu.OrganizationList",
          id: "",
          parentid: "9",
          url: "/accounts/organisationlist",
          aclmodule: ["Billing Setup", "Organisation Master", "CJ"],
        },
        // {
        //   icon: "",
        //   title: "SubMenu.RateTariffs",
        //   id: "",
        //   parentid: "7",
        //   url: "/accounts/rate-tariffs",
        //   aclmodule: ["Billing Setup"],
        // },
        {
          icon: "",
          title: "SubMenu.DoctorShareReward",
          id: "",
          parentid: "9",
          url: "/accounts/doctor-share-reward",
          aclmodule: ["Billing Setup", "Doctor Share or Rewards", "CL"],
        },
        {
          icon: "",
          title: "SubMenu.DoctorSharePosting",
          id: "",
          parentid: "9",
          url: "/accounts/doctor-share-posting",
          aclmodule: ["Billing Setup", "EE"],
        },
        {
          icon: "",
          title: "SubMenu.DoctorShareReport",
          id: "",
          parentid: "9",
          url: "/accounts/doctor-share-report",
          aclmodule: ["Billing Setup", "JA"],
        },
        {
          icon: "",
          title: "SubMenu.PackageTypeMaster",
          id: "",
          parentid: "9",
          url: "/accounts/package-type-master",
          aclmodule: ["Billing Setup", "FJ"],
        },
        {
          icon: "",
          title: "SubMenu.ContractRatePlans",
          id: "",
          parentid: "9",
          url: "/accounts/organisation-rateplan-list",
          aclmodule: ["Billing Setup", "ED"],
        },

        {
          icon: "",
          title: "SubMenu.ClassMaster",
          id: "",
          parentid: "9",
          url: "/accounts/classmaster",
          aclmodule: ["Billing Setup", "EF"],
        },
        {
          icon: "",
          title: "SubMenu.DiscountMaster",
          id: "",
          parentid: "9",
          url: "/accounts/discount-master",
          aclmodule: ["Billing Setup", "FF"],
        },
        // {
        //   icon: "",
        //   title: "SubMenu.Currency",
        //   id: "16.3",
        //   parentid: "7",
        //   url: "/generalmaster/currency",
        //   aclmodule: ["Billing Setup"],
        // },
        // {
        //   icon: "",
        //   title: "SubMenu.CurrencyConversionRate",
        //   id: "16.4",
        //   parentid: "7",
        //   url: "/accounts/curremcy-conversation-rate",
        //   aclmodule: ["Billing Setup"],
        // },
      ],
    },
    {
      icon: "",
      title: "SubMenu.DocumentEntry",
      id: "",
      parentid: "14",
      url: "/patient/filemanager",
      aclmodule: ["File Manager", "DY"],
    },
    {
      icon: "",
      title: "SubMenu.Views",
      id: "",
      parentid: "14",
      url: "",
      aclmodule: ["File Manager", "DZ"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.DocumentList",
          id: "",
          parentid: "14",
          url: "/patient/document-list",
          aclmodule: ["File Manager", "DZ"],
        },
      ],
    },
    /*  {
       icon: "",
       title: "SubMenu.CertificateDataMaster",
       id: "",
       parentid: "15",
       url: "",
       aclmodule: ["Sy", "EA"],
     }, */
    // {
    //   icon: "",
    //   title: "SubMenu.Views",
    //   id: "",
    //   parentid: "4",
    //   url: "",
    //   aclmodule: ["CPOE"],
    //   Subcontrol: [
    //     {
    //       icon: "",
    //       title: "SubMenu.CertificateList",
    //       id: "",
    //       parentid: "4",
    //       url: "/generalmaster/comingsoon",
    //       aclmodule: ["CPOE"],
    //     },
    //   ],
    // },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "",
      parentid: "15",
      url: "",
      aclmodule: ["CPOE", "GL", "GM"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.CertificateDataMaster",
          id: "",
          parentid: "15",
          url: "/generalmaster/certificatemaster",
          aclmodule: ["CPOE", "GL"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Reports",
      id: "",
      parentid: "15",
      url: "",
      aclmodule: ["CPOE", "GL", "GM"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.CertificateReport",
          id: "",
          parentid: "15",
          url: "/generalmaster/certificatereport",
          aclmodule: ["CPOE", "GM"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.FeedbackDashboard",
      id: "",
      parentid: "28",
      url: "/patient-relationship-management/feedback-dashboard",
      aclmodule: ["Patient Relationship Management", "JB"],
    },
    {
      icon: "",
      title: "SubMenu.FeedbackSentList",
      id: "",
      parentid: "28",
      url: "/patient-relationship-management/feedback-sent-list",
      aclmodule: ["Patient Relationship Management", "JC"],
    },
    {
      icon: "",
      title: "SubMenu.CampaignManagement",
      id: "",
      parentid: "28",
      url: "/patient-relationship-management/campaign-management",
      aclmodule: ["Patient Relationship Management", "JD"],
    },
    {
      icon: "",
      title: "SubMenu.FollowUpManagement",
      id: "",
      parentid: "28",
      url: "/patient-relationship-management/follow-up-management",
      aclmodule: ["Patient Relationship Management", "JE"],
    },
    {
      icon: "",
      title: "SubMenu.PatientEngagementMessages",
      id: "",
      parentid: "28",
      url: "/patient-relationship-management/patient-engagement-messages",
      aclmodule: ["Patient Relationship Management", "JF"],
    },
    {
      icon: "",
      title: "SubMenu.PatientComplaints",
      id: "",
      parentid: "28",
      url: "/patient-relationship-management/complaint-management",
      aclmodule: ["Patient Relationship Management", "JJ"],
    },
    {
      icon: "",
      title: "SubMenu.PatientComplaintReports",
      id: "",
      parentid: "28",
      url: "/patient-relationship-management/complaint-reports",
      aclmodule: ["Patient Relationship Management", "JK"],
    },
    {
      icon: "",
      title: "SubMenu.DoctorFeedback",
      id: "",
      parentid: "28",
      url: "/patient-relationship-management/doctor-feedback",
      aclmodule: ["Patient Relationship Management", "JL"],
    },
    {
      icon: "",
      title: "SubMenu.SatisfactionTrends",
      id: "",
      parentid: "28",
      url: "/patient-relationship-management/satisfaction-trends",
      aclmodule: ["Patient Relationship Management", "JM"],
    },
    {
      icon: "",
      title: "SubMenu.InteractionManagement",
      id: "",
      parentid: "28",
      url: "/patient-relationship-management/interaction-management",
      aclmodule: ["Patient Relationship Management", "JW"],
    },
    {
      icon: "",
      title: "SubMenu.LeadManagement",
      id: "",
      parentid: "28",
      url: "/patient-relationship-management/lead-management",
      aclmodule: ["Patient Relationship Management", "JX"],
    },
    {
      icon: "",
      title: "SubMenu.Patient360",
      id: "",
      parentid: "28",
      url: "/patient-relationship-management/patient-360",
      aclmodule: ["Patient Relationship Management", "JV"],
    },
    {
      icon: "",
      title: "SubMenu.MembershipManagement",
      id: "",
      parentid: "28",
      url: "/patient-relationship-management/membership-management",
      aclmodule: ["Patient Relationship Management", "JY"],
    },
    {
      icon: "",
      title: "SubMenu.CorporateManagement",
      id: "",
      parentid: "28",
      url: "/patient-relationship-management/corporate-management",
      aclmodule: ["Patient Relationship Management", "JZ"],
    },
    {
      icon: "",
      title: "SubMenu.Segmentation",
      id: "",
      parentid: "28",
      url: "/patient-relationship-management/segmentation",
      aclmodule: ["Patient Relationship Management", "KA"],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "",
      parentid: "28",
      url: "",
      aclmodule: ["Patient Relationship Management", "JG", "JH"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.FormBuilder",
          id: "",
          parentid: "28",
          url: "/patient-relationship-management/form-builder",
          aclmodule: ["Patient Relationship Management", "JG"],
        },
        {
          icon: "",
          title: "SubMenu.TriggerEvent",
          id: "",
          parentid: "28",
          url: "/patient-relationship-management/trigger-event",
          aclmodule: ["Patient Relationship Management", "JH"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.LocationMasters",
      id: "",
      parentid: "16",
      url: "",
      aclmodule: [
        "System Setup",
        "City",
        "Department",
        "Facility",
        "Location",
        "DB",
        "DC",
        "DD",
        "DE",
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.City",
          id: "",
          parentid: "16",
          url: "/generalmaster/cities",
          aclmodule: ["System Setup", "City", "DB"],
        },
        {
          icon: "",
          title: "SubMenu.Country",
          id: "",
          parentid: "16",
          url: "/generalmaster/countries",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Nationality",
          id: "",
          parentid: "16",
          url: "/generalmaster/nationalitys",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Department",
          id: "",
          parentid: "16",
          url: "/generalmaster/departments",
          aclmodule: ["System Setup", "Department", "DC"],
        },
        {
          icon: "",
          title: "SubMenu.District",
          id: "18.5",
          parentid: "16",
          url: "/generalmaster/districts",
          aclmodule: ["System Setup"],
        },

        {
          icon: "",
          title: "SubMenu.Facility",
          id: "",
          parentid: "16",
          url: "/generalmaster/facilities",
          aclmodule: ["System Setup", "Facility", "DD"],
        },
        {
          icon: "",
          title: "SubMenu.Locations",
          id: "",
          parentid: "8",
          url: "/generalmaster/locations",
          aclmodule: ["System Setup", "Location", "DE"],
        },
        {
          icon: "",
          title: "SubMenu.State",
          id: "",
          parentid: "8",
          url: "/generalmaster/states",
          aclmodule: ["System Setup"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.EmployeeMasters",
      id: "",
      parentid: "17",
      url: "",
      aclmodule: [
        "System Setup",
        "Employee",
        "Pay Scaletype Master",
        "Pay Scale Master",
        "Leavetype Master",
        "Employee Leave Master",
        "Leave Reason Master",
        "Employee Leave Request",
        "Employee Leave Approval",
        "Shift Master",
        "Holiday Master",
        "Attendance",
        "FI",
        "DK",
        "DL",
        "FH",
        "FK",
        "FP",
        "FM",
        "FS",
        "FY",
        "GH",
        "GI",
        "GR",
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.Employee",
          id: "",
          parentid: "17",
          url: "/hr/employee",
          aclmodule: ["System Setup", "Employee", "DK"],
        },
        // {
        //   icon: "",
        //   title: "SubMenu.NewEmployee",
        //   id: "",
        //   parentid: "17",
        //   url: "/hr/newemployee",
        //   aclmodule: ["System Setup", "Employee", "GF"],
        // },
        {
          icon: "",
          title: "SubMenu.EmployeeDesignation",
          id: "",
          parentid: "17",
          url: "/hr/employee-designation",
          aclmodule: ["System Setup", "ZZ"],
        },

        {
          icon: "",
          title: "SubMenu.EmployeeSpeciality",
          id: "",
          parentid: "17",
          url: "/generalmaster/employee-speciality",
          aclmodule: ["System Setup", "DL"],
        },
        {
          icon: "",
          title: "SubMenu.EmployeeType",
          id: "",
          parentid: "17",
          url: "/hr/employee-type",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.PayScaletypeMaster",
          id: "",
          parentid: "17",
          url: "/hr/pay-scaletype-master",
          aclmodule: ["System Setup", "Pay Scaletype Master", "FH"],
        },
        // {
        //   icon: "",
        //   title: "SubMenu.PayScaleMaster",
        //   id: "",
        //   parentid: "17",
        //   url: "/hr/pay-scale-master",
        //   aclmodule: ["System Setup", "Pay Scale Master", "FI"],
        // },
        {
          icon: "",
          title: "SubMenu.LeavetypeMaster",
          id: "",
          parentid: "17",
          url: "/hr/leavetype-master",
          aclmodule: ["System Setup", "Leavetype Master", "FK"],
        },
        {
          icon: "",
          title: "SubMenu.LeaveReasonMaster",
          id: "",
          parentid: "17",
          url: "/hr/leave-reason-master",
          aclmodule: ["System Setup", "Leave Reason Master", "FM"],
        },
        {
          icon: "",
          title: "SubMenu.EmployeeLeaveMaster",
          id: "",
          parentid: "17",
          url: "/hr/employee-leave-master",
          aclmodule: ["System Setup", "Employee Leave Master", "FP"],
        },
        {
          icon: "",
          title: "SubMenu.EmployeeLeaveRequest",
          id: "",
          parentid: "17",
          url: "/hr/employee-leave-request",
          aclmodule: ["System Setup", "Employee Leave Request", "FS"],
        },
        {
          icon: "",
          title: "SubMenu.EmployeeLeaveApproval",
          id: "",
          parentid: "9",
          url: "/hr/employee-leave-approval",
          aclmodule: ["System Setup", "Employee Leave Approval", "FY"],
        },
        {
          icon: "",
          title: "SubMenu.ShiftMaster",
          id: "",
          parentid: "9",
          url: "/hr/shift-master",
          aclmodule: ["System Setup", "Shift Master", "GH"],
        },
        {
          icon: "",
          title: "SubMenu.HolidayMaster",
          id: "",
          parentid: "9",
          url: "/hr/holiday-master",
          aclmodule: ["System Setup", "Holiday Master", "GI"],
        },
        {
          icon: "",
          title: "SubMenu.Attendance",
          id: "",
          parentid: "9",
          url: "/hr/attendance",
          aclmodule: ["System Setup", "Attendance", "GR"],
        },
      ],
    },
    // {
    //   icon: "",
    //   title: "SubMenu.InventoryMasters",
    //   id: "",
    //   parentid: "8",
    //   url: "",
    //   aclmodule: ["Inventory Setup"],
    //   Subcontrol: [
    //     {
    //       icon: "",
    //       title: "SubMenu.Item",
    //       id: "",
    //       parentid: "8",
    //       url: "/inventory/item",
    //       aclmodule: ["Inventory Setup"],
    //     },
    //     {
    //       icon: "",
    //       title: "SubMenu.ItemCategory",
    //       id: "",
    //       parentid: "8",
    //       url: "/inventory/item-categorys",
    //       aclmodule: ["Inventory Setup"],
    //     },
    //     {
    //       icon: "",
    //       title: "SubMenu.Manufacturer/Vendor/Supplier",
    //       id: "",
    //       parentid: "8",
    //       url: "/inventory/manufacturevendors",
    //       aclmodule: ["Inventory Setup"],
    //     },
    //     {
    //       icon: "",
    //       title: "SubMenu.StorageCondition",
    //       id: "",
    //       parentid: "8",
    //       url: "/inventory/storagecondition",
    //       aclmodule: ["Inventory Setup"],
    //     },
    //     {
    //       icon: "",
    //       title: "SubMenu.UOM",
    //       id: "",
    //       parentid: "8",
    //       url: "/generalmaster/uommaster",
    //       aclmodule: ["Inventory Setup"],
    //     },
    //     {
    //       icon: "",
    //       title: "SubMenu.StoreMaster",
    //       id: "",
    //       parentid: "8",
    //       url: "/inventory/storemaster",
    //       aclmodule: ["Inventory Setup"],
    //     },
    //   ],
    // },
    {
      icon: "",
      title: "SubMenu.DrugMasters",
      id: "",
      parentid: "16",
      url: "",
      aclmodule: [
        "Pharmacy Setup",
        "Drug",
        "Drug Classification",
        "Drug Generic",
        "DF",
        "DG",
        "DH",
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.Drug",
          id: "",
          parentid: "16",
          url: "/pharmacy/drug",
          aclmodule: ["Pharmacy Setup", "Drug", "DF"],
        },
        {
          icon: "",
          title: "SubMenu.DrugClass",
          id: "",
          parentid: "16",
          url: "/pharmacy/drugclass",
          aclmodule: ["Pharmacy Setup"],
        },
        {
          icon: "",
          title: "SubMenu.DrugClassification",
          id: "",
          parentid: "16",
          url: "/pharmacy/drugclassification",
          aclmodule: ["Pharmacy Setup", "Drug Classification", "DG"],
        },
        {
          icon: "",
          title: "SubMenu.DrugForm",
          id: "",
          parentid: "16",
          url: "/pharmacy/drugforms",
          aclmodule: ["Pharmacy Setup"],
        },
        {
          icon: "",
          title: "SubMenu.DrugGenerics",
          id: "21.1",
          parentid: "16",
          url: "/pharmacy/druggenerics",
          aclmodule: ["Pharmacy Setup", "Drug Generic", "DH"],
        },
        {
          icon: "",
          title: "SubMenu.DrugRouteofAdministration",
          id: "21.5",
          parentid: "16",
          url: "/pharmacy/routeofadministration",
          aclmodule: ["Pharmacy Setup"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.OtherMasters",
      id: "",
      parentid: "16",
      url: "",
      aclmodule: [
        "System Setup",
        "Referral Hospital or Doctor",
        "Service Centre",
        "DI",
        "DJ",
      ],
      Subcontrol: [
        // {
        //   icon: "",
        //   title: "SubMenu.Equipment",
        //   id: "",
        //   parentid: "8",
        //   url: "/generalmaster/equipment",
        //   aclmodule: ["System Setup"],
        // },
        // {
        //   icon: "",
        //   title: "SubMenu.EquipmentGroup",
        //   id: "",
        //   parentid: "8",
        //   url: "/generalmaster/equipment-group",
        //   aclmodule: ["System Setup"],
        // },

        {
          icon: "",
          title: "SubMenu.IdentificationTypes",
          id: "",
          parentid: "16",
          url: "/generalmaster/identification-types",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.MandatoryInformation",
          id: "",
          parentid: "8",
          url: "/generalmaster/mandatory-questionnaire",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Occupations",
          id: "",
          parentid: "8",
          url: "/generalmaster/occupation",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.ReferralByHospital/Doctor",
          id: "",
          parentid: "16",
          url: "/generalmaster/referrals",
          aclmodule: ["System Setup", "Referral Hospital or Doctor", "DI"],
        },
        {
          icon: "",
          title: "SubMenu.Relationship",
          id: "",
          parentid: "16",
          url: "/generalmaster/relationships",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Religion",
          id: "",
          parentid: "8",
          url: "/generalmaster/religions",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.ServiceCenter",
          id: "",
          parentid: "8",
          url: "/generalmaster/service-center",
          aclmodule: ["System Setup", "Service Centre", "DJ"],
        },
        {
          icon: "",
          title: "SubMenu.Terminologies",
          id: "",
          parentid: "8",
          url: "/generalmaster/terminology-codification",
          aclmodule: ["System Setup"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Admission",
      id: "6",
      parentid: "6",
      url: "/ipdservice/directadmission",
      aclmodule: ["Admission", "Admission List", "BE"],
    },
    /*   {
        icon: "",
        title: "SubMenu.BedChart",
        id: "6",
        parentid: "6",
        url: "/ipdservice/bed-browser",
        aclmodule: ["Admission", "Bed Chart", "BF"],
      }, comment by heena as per discussion with bijal */
    {
      icon: "",
      title: "SubMenu.OperationTheatre",
      id: "6",
      parentid: "6",
      url: "/ipdservice/operation-theatre",
      aclmodule: ["Admission", "Operation Theater Schedule", "BG"],
    },
    {
      icon: "",
      title: "SubMenu.Discharge",
      id: "6",
      parentid: "6",
      url: "/ipdservice/discharge",
      aclmodule: ["Discharge", "Patient Discharge", "BH"],
    },
    {
      icon: "",
      title: "SubMenu.PatientTransfer",
      id: "6",
      parentid: "6",
      url: "/ipdservice/bed-transfer",
      aclmodule: ["Admission", "Patient Transfer", "BI"],
    },
    {
      icon: "",
      title: "SubMenu.Views",
      id: "6",
      parentid: "6",
      url: "",
      aclmodule: ["Admission", "IPD Billing List", "HX", "HY"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.IPDBillingList",
          id: "",
          parentid: "6",
          url: "/ipdservice/IPDBillingList",
          aclmodule: ["Admission", "IPD Billing List", "HX"],
        },
        {
          icon: "",
          title: "SubMenu.IPDReceiptList",
          id: "",
          parentid: "6",
          url: "/ipdservice/IPDReceiptList",
          aclmodule: ["Admission", "HY"],
        },
      ],
    },

    {
      icon: "",
      title: "SubMenu.Masters",
      id: "6",
      parentid: "6",
      url: "",
      aclmodule: [
        "ADT Masters",
        "Bed Master",
        "Admission Type Profile",
        "Reasons for Admission Request",
        "Rejection Comments Profile",
        "Bed Specifications",
        "Bed Class",
        "Bed Masters",
        "BJ",
        "BK",
        "BL",
        "BM",
        "BN",
        "BO",
        "GB",
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.BedSpecifications",
          id: "",
          parentid: "6",
          url: "/ipdservice/bedspecification",
          aclmodule: ["Bed Master", "Bed Specifications", "BM"],
        },
        {
          icon: "",
          title: "SubMenu.BedClass",
          id: "",
          parentid: "6",
          url: "/ipdservice/bedclass",
          aclmodule: ["Bed Master", "Bed Class", "BN"],
        },
        {
          icon: "",
          title: "SubMenu.BedMasters",
          id: "",
          parentid: "6",
          url: "/ipdservice/bedmaster",
          aclmodule: ["Bed Master", "Bed Class", "BO"],
        },
        {
          icon: "",
          title: "SubMenu.BedTypeMaster",
          id: "",
          parentid: "6",
          url: "/ipdservice/bedtypemaster",
          aclmodule: ["Bed Master", "GB"],
        },
        {
          icon: "",
          title: "SubMenu.AdmissionTypeMaster",
          id: "",
          parentid: "6",
          url: "/ipdservice/admissiontypemasterdetail",
          aclmodule: ["ADT Masters", "Admission Type Profile", "BJ"],
        },
        {
          icon: "",
          title: "SubMenu.reasonsaddmissionrequest",
          id: "",
          parentid: "6",
          url: "/ipdservice/reasonsaddmissionrequest",
          aclmodule: ["ADT Masters", "Reasons for Admission Request", "BK"],
        },
        {
          icon: "",
          title: "SubMenu.Rejectioncomments",
          id: "",
          parentid: "6",
          url: "/ipdservice/rejectioncommentslist",
          aclmodule: ["ADT Masters", "Rejection Comments Profile", "BL"],
        },

        /*{
          icon: "",
          title: "SubMenu.WardMasters",
          id: "",
          parentid: "8",
          url: "/ipdservice/wardmasterlist",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.RoomMasters",
          id: "",
          parentid: "8",
          url: "/ipdservice/roommasterlist",
          aclmodule: ["System Setup"],
        }*/
      ],
    },
    {
      icon: "",
      title: "SubMenu.Reports",
      id: "6",
      parentid: "6",
      url: "",
      aclmodule: [
        "ADT Masters",
        "Bed Master",
        "Doctor Wise Admission List",
        "Ward Wise Admission List",
        "Discharge List",
        "Admission List",
        "Expired Patient List",
        "GD",
        "GE",
        "GF",
        "GG",
        "GJ",
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.DoctorWiseAdmissionList",
          id: "",
          parentid: "6",
          url: "/ipdservice/DoctorWiseAdmissionList",
          aclmodule: ["ADT Masters", "Doctor Wise Admission List", "GD"],
        },
        {
          icon: "",
          title: "SubMenu.WardWiseAdmissionList",
          id: "",
          parentid: "6",
          url: "/ipdservice/WardWiseAdmissionList",
          aclmodule: ["ADT Masters", "Ward Wise Admission List", "GE"],
        },
        {
          icon: "",
          title: "SubMenu.DischargeList",
          id: "",
          parentid: "6",
          url: "/ipdservice/DischargeList",
          aclmodule: ["ADT Masters", "Discharge List", "GF"],
        },
        {
          icon: "",
          title: "SubMenu.AdmissionList",
          id: "",
          parentid: "6",
          url: "/ipdservice/AdmissionList",
          aclmodule: ["ADT Masters", "Admission List", "GG"],
        },

        {
          icon: "",
          title: "SubMenu.ExpiredPatientList",
          id: "",
          parentid: "6",
          url: "/ipdservice/ExpiredPatientList",
          aclmodule: ["ADT Masters", "Expired Patient List", "GJ"],
        },
        {
          icon: "",
          title: "SubMenu.TransferListReport",
          id: "",
          parentid: "6",
          url: "/ipdservice/TransferListReport",
          aclmodule: ["ADT Masters", "Transfer List Report", "GK"],
        },
        {
          icon: "",
          title: "SubMenu.WardWiseDischargeList",
          id: "",
          parentid: "6",
          url: "/ipdservice/WardWiseDischargeList",
          aclmodule: ["ADT Masters", "Ward Wise Discharge List", "GN"],
        },
        {
          icon: "",
          title: "SubMenu.DoctorWiseDischargeList",
          id: "",
          parentid: "6",
          url: "/ipdservice/DoctorWiseDischargeList",
          aclmodule: ["ADT Masters", "Doctor Wise Discharge List", "GO"],
        },
        {
          icon: "",
          title: "SubMenu.WardWiseBedInformationList",
          id: "",
          parentid: "6",
          url: "/ipdservice/WardWiseBedInformationList",
          aclmodule: ["ADT Masters", "Ward Wise Bed Information List", "GP"],
        },
        {
          icon: "",
          title: "SubMenu.CreditCompanyWiseAdmissionList",
          id: "",
          parentid: "6",
          url: "/ipdservice/CreditCompanyWiseAdmissionList",
          aclmodule: [
            "ADT Masters",
            "Credit Company Wise Admission List",
            "GQ",
          ],
        },
      ],
    },
    // {
    //   icon: "",
    //   title: "SubMenu.User",
    //   id: "",
    //   parentid: "13",
    //   url: "/user/users",
    //   aclmodule: ["User Management"],
    // },
    {
      icon: "",
      title: "SubMenu.User",
      id: "",
      parentid: "18",
      url: "/user/userss",
      aclmodule: ["User Management", "DM"],
    },

    // {
    //   icon: "",
    //   title: "SubMenu.Facilityss",
    //   id: "",
    //   parentid: "13",
    //   url: "/user/facilities",
    //   aclmodule: ["User Management"],
    // },

    // {
    //   icon: "",
    //   title: "SubMenu.AssignedRole",
    //   id: "",
    //   parentid: "13",
    //   url: "/user/assign",
    //   aclmodule: ["User Management"],
    // },
    {
      icon: "",
      title: "SubMenu.Role",
      id: "",
      parentid: "18",
      url: "/user/user-roles",
      aclmodule: ["User Management", "DN"],
    },
    // {
    //   icon: "",
    //   title: "SubMenu.UserRoleCustom",
    //   id: "",
    //   parentid: "13",
    //   url: "/user/user-roles-custom",
    //   aclmodule: ["User Management"],
    // },
    // {
    //   icon: "",
    //   title: "SubMenu.UserPreferences",
    //   id: "",
    //   parentid: "13",
    //   url: "/user/user-preferences",
    //   aclmodule: ["User Management"],
    // },

    {
      icon: "",
      title: "SubMenu.Setting",
      id: "",
      parentid: "18",
      url: "",
      aclmodule: [
        "System Setup",
        "System Settings",
        "Widget Setting",
        "Notification Channel Setting",
        "License Detail",
        "My Wallet",
        "DO",
        "DP",
        "DR",
        "DT",
        "DU",
        "DQ",
        "DS",
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.systemsetting",
          id: "",
          parentid: "18",
          url: "/generalmaster/systemsetting",
          aclmodule: ["System Setup", "System Settings", "DO"],
        },
        {
          icon: "",
          title: "SubMenu.widgetsetting",
          id: "",
          parentid: "18",
          url: "/generalmaster/widgetsetting",
          aclmodule: ["System Setup", "Widget Setting", "DP"],
        },
        {
          icon: "",
          title: "SubMenu.PasswordSetting",
          id: "",
          parentid: "18",
          url: "/user/passwordsetting",
          aclmodule: ["System Setup"],
        },
        // {
        //   //Discuss with Sumit bhai
        //   icon: "",
        //   title: "SubMenu.ClientName",
        //   id: "",
        //   parentid: "13",
        //   url: "/user/clientname",
        //   aclmodule: ["System Setup"],
        // },
        {
          icon: "",
          title: "SubMenu.Tenantcode",
          id: "",
          parentid: "18",
          url: "/generalmaster/tenantcode",
          aclmodule: ["System Setup", "DQ"],
        },
        {
          icon: "",
          title: "SubMenu.ProviderSetting",
          id: "",
          parentid: "18",
          url: "/notification/provider-setting",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.VideoConsultationSetting",
          id: "",
          parentid: "18",
          url: "/notification/video-consultation-setting",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.NotificationChannelSetting",
          id: "",
          parentid: "18",
          url: "/notification/notification-channel-setting",
          aclmodule: ["System Setup", "Notification Channel Setting", "DR"],
        },
        {
          icon: "",
          title: "SubMenu.TemplateSetting",
          id: "",
          parentid: "18",
          url: "/notification/template-setting",
          aclmodule: ["System Setup"],
        },

        {
          icon: "",
          title: "SubMenu.Utility",
          id: "",
          parentid: "18",
          url: "/utility/audit-list",
          aclmodule: ["System Setup", "DS"],
        },
        {
          icon: "",
          title: "SubMenu.NotificationConfiguration",
          id: "",
          parentid: "18",
          url: "/notification/notification-configuration",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.LicenseDetail",
          id: "",
          parentid: "18",
          url: "/user/licensedetail",
          aclmodule: ["System Setup", "License Detail", "DT"],
        },
        {
          icon: "",
          title: "SubMenu.DailySummary",
          id: "",
          parentid: "18",
          url: "/user/dailysummary",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.WalletDetails",
          id: "",
          parentid: "18",
          url: "/user/wallet",
          aclmodule: ["System Setup", "My Wallet", "DU"],
        },
      ],
    },
    {
      icon: "",
      title: "Menu.LabDashboard",
      id: "1",
      parentid: "10",
      url: "/laboratory/dashboard",
      aclmodule: ["Laboratory POS", "FD"],
    },
    {
      icon: "",
      title: "SubMenu.LabRequisitions",
      id: "1",
      parentid: "10",
      url: "/laboratory/labrequisitions",
      aclmodule: ["Laboratory POS", "BP"],
    },
    {
      icon: "",
      title: "SubMenu.Views",
      id: "1",
      parentid: "10",
      url: "",
      aclmodule: ["Laboratory POS", "HZ", "IA"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.LabBillList",
          id: "1",
          parentid: "10",
          url: "/laboratory/labbilllist",
          aclmodule: ["Laboratory POS", "HZ"],
        },
        {
          icon: "",
          title: "SubMenu.LabReceiptList",
          id: "1",
          parentid: "10",
          url: "/laboratory/labreceiptlist",
          aclmodule: ["Laboratory POS", "IA"],
        },
      ],
    },

    {
      icon: "",
      title: "SubMenu.Radiology",
      id: "",
      parentid: "20",
      url: "/laboratory/radiologyrequisitions",
      aclmodule: ["Laboratory POS", "BQ"],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "",
      parentid: "20",
      url: "",
      aclmodule: ["Laboratory POS", "HB", "HC", "HD"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.RadiologyTemplateMaster",
          id: "",
          parentid: "20",
          url: "/laboratory/radiologytemplatemaster",
          aclmodule: ["Laboratory POS", "HB"],
        },
        {
          icon: "",
          title: "SubMenu.RadiologyTemplateServiceLink",
          id: "",
          parentid: "20",
          url: "/laboratory/radiologytemplateservicelink",
          aclmodule: ["Laboratory POS", "HC"],
        },
        {
          icon: "",
          title: "SubMenu.RadiologyTEmplateDoctor",
          id: "",
          parentid: "20",
          url: "/laboratory/radiologytemplatedoctorlink",
          aclmodule: ["Laboratory POS", "HD"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Views",
      id: "1",
      parentid: "20",
      url: "",
      aclmodule: ["Laboratory POS", "IF", "IG"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.RadiologyBillList",
          id: "1",
          parentid: "20",
          url: "/laboratory/radiologybilllist",
          aclmodule: ["Laboratory POS", "IF"],
        },
        {
          icon: "",
          title: "SubMenu.RadiologyReceiptList",
          id: "1",
          parentid: "20",
          url: "/laboratory/radiologyreceiptlist",
          aclmodule: ["Laboratory POS", "IG"],
        },
      ],
    },
    // {
    //   icon: "",
    //   title: "SubMenu.LabBill",
    //   id: "1",
    //   parentid: "15",
    //   url: "/laboratory/labrequisitions/create",
    //   aclmodule: ["Laboratory Setup"],
    // },
    {
      icon: "",
      title: "SubMenu.LaboratoryMasters",
      id: "",
      parentid: "10",
      url: "",
      aclmodule: [
        "Laboratory Master",
        "Specialty",
        "BR",
        "BS",
        "BT",
        "BU",
        "BV",
        "BW",
        "BX",
        "BY",
        "BZ",
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.AdditiveFixative",
          id: "",
          parentid: "10",
          url: "/laboratory/additive-fixative",
          aclmodule: ["Laboratory Master", "BR"],
        },
        {
          icon: "",
          title: "SubMenu.ContainerType",
          id: "",
          parentid: "10",
          url: "/laboratory/container-type",
          aclmodule: ["Laboratory Master", "BS"],
        },
        {
          icon: "",
          title: "SubMenu.Investigation",
          id: "",
          parentid: "10",
          url: "/laboratory/investigation",
          aclmodule: ["Laboratory Master", "BT"],
        },
        {
          icon: "",
          title: "SubMenu.InvestigationResultTypeValues",
          id: "",
          parentid: "10",
          url: "/laboratory/investigation-result-type",
          aclmodule: ["Laboratory Master", "BU"],
        },
        {
          icon: "",
          title: "SubMenu.Specialty",
          id: "",
          parentid: "10",
          url: "/generalmaster/employee-speciality",
          aclmodule: ["Laboratory Master", "Specialty", "BV"],
        },
        {
          icon: "",
          title: "SubMenu.Specimen",
          id: "",
          parentid: "10",
          url: "/laboratory/specimen",
          aclmodule: ["Laboratory Master", "BW"],
        },
        {
          icon: "",
          title: "SubMenu.SpecimenRemarks",
          id: "",
          parentid: "10",
          url: "/laboratory/specimen-remarks",
          aclmodule: ["Laboratory Master", "BX"],
        },
        {
          icon: "",
          title: "SubMenu.StainingMethod",
          id: "",
          parentid: "10",
          url: "/laboratory/staining-method",
          aclmodule: ["Laboratory Master", "BY"],
        },

        {
          icon: "",
          title: "SubMenu.Macro",
          id: "22.3",
          parentid: "10",
          url: "/laboratory/macro-data",
          aclmodule: ["Laboratory Master", "BZ"],
        },
      ],
    },

    // // as per @nilam comment code {
    // //   icon: "",
    // //   title: "SubMenu.Reports",
    // //   id: "1",
    // //   parentid: "15",
    // //   url: "",
    // //   aclmodule: ["Laboratory Setup"],
    // //   Subcontrol: [
    // //     {
    // //       icon: "",
    // //       title: "SubMenu.CBC",
    // //       id: "3.1",
    // //       parentid: "1",
    // //       url: "/generalmaster/comingsoon",
    // //       aclmodule: ["Laboratory Setup"],
    // //     }
    // //   ],
    // // },

    {
      icon: "",
      title: "SubMenu.LabIntegration",
      id: "1",
      parentid: "10",
      url: "",
      aclmodule: ["Laboratory Setup"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.machinetype",
          id: "1",
          parentid: "10",
          url: "/labintegration/machine-type",
          aclmodule: ["Laboratory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.machinesetting",
          id: "1",
          parentid: "10",
          url: "/labintegration/machine-setting",
          aclmodule: ["Laboratory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.machinetypemapping",
          id: "1",
          parentid: "10",
          url: "/labintegration/machine-type-mapping",
          aclmodule: ["Laboratory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.hlsevensplit",
          id: "1",
          parentid: "10",
          url: "/labintegration/hlsevensplit",
          aclmodule: ["Laboratory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.MachineResultLogList",
          id: "1",
          parentid: "10",
          url: "/labintegration/machineresultloglist",
          aclmodule: ["Laboratory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.MachineResultRowdata",
          id: "1",
          parentid: "10",
          url: "/labintegration/machineresultrowdata",
          aclmodule: ["Laboratory Setup"],
        },
      ],
    },

    // {
    //   icon: "",
    //   title: "SubMenu.BloodGroup",
    //   id: "18.1",
    //   parentid: "8",
    //   url: "/generalmaster/blood-component",
    //   aclmodule: ["System Setup"],
    // },

    // {
    //   icon: "",
    //   title: "SubMenu.ServiceConfigSetupMaster",
    //   id: "",
    //   parentid: "8",
    //   url: "/generalmaster/service-config-setup",
    //   aclmodule: ["System Setup"],
    // },
    // {
    //   icon: "",
    //   title: "SubMenu.ChangePassword",
    //   id: "",
    //   parentid: "13",
    //   url: "/user/changepassword",
    //   aclmodule: ["User Management"],
    // },
    // {
    //   icon: "",
    //   title: "SubMenu.Masters",
    //   id: "24",
    //   parentid: "5",
    //   url: "",
    //   aclmodule: ["CPOE"],
    //   Subcontrol: [
    //static master comment 09/02/2021
    // {
    //   icon: "",
    //   title: "SubMenu.FrequencyMaster",
    //   id: "24.1",
    //   parentid: "5",
    //   url: "/cpoe/frequencymaster",
    //   aclmodule: ["CPOE"],
    // },
    // {
    //   icon: "",
    //   title: "SubMenu.DirectionsMaster",
    //   id: "24.2",
    //   parentid: "5",
    //   url: "/cpoe/directionmaster",
    //   aclmodule: ["CPOE"],
    // },
    // {
    //   icon: "",
    //   title: "SubMenu.DurationMaster",
    //   id: "24.3",
    //   parentid: "5",
    //   url: "/cpoe/durationmaster",
    //   aclmodule: ["CPOE"],
    // },
    // {
    //   icon: "",
    //   title: "SubMenu.ReasonOfExamDCPMaster",
    //   id: "24.4",
    //   parentid: "5",
    //   url: "/cpoe/reasonofexamdcpmaster",
    //   aclmodule: ["CPOE"],
    // },
    // {
    //   icon: "",
    //   title: "SubMenu.DropFactorMaster",
    //   id: "24.5",
    //   parentid: "5",
    //   url: "/cpoe/dropfactormaster",
    //   aclmodule: ["CPOE"],
    // },
    // {
    //   icon: "",
    //   title: "SubMenu.AnatomicTypeMaster",
    //   id: "24.6",
    //   parentid: "5",
    //   url: "/cpoe/anatomictypemaster",
    //   aclmodule: ["CPOE"],
    // },
    // {
    //   icon: "",
    //   title: "SubMenu.BiopsyTypesMaster",
    //   id: "24.7",
    //   parentid: "5",
    //   url: "/cpoe/biopsytypemaster",
    //   aclmodule: ["CPOE"],
    // },
    //   ],
    // },
    // {
    //   icon: "",
    //   title: "SubMenu.Views",
    //   id: "25",
    //   parentid: "5",
    //   url: "",
    //   aclmodule: ["CPOE"],
    //   Subcontrol: [
    //     {
    //       icon: "",
    //       title: "SubMenu.PateintOrderList",
    //       id: "25.01",
    //       parentid: "5",
    //       url: "/cpoe/pateintorderlist",
    //       aclmodule: ["CPOE"],
    //     },

    //     {
    //       icon: "",
    //       title: "SubMenu.DWBList",
    //       id: "25.02",
    //       parentid: "5",
    //       url: "/cpoe/dwb-list",
    //       aclmodule: ["CPOE"],
    //     },

    //   ],
    // },
    {
      icon: "",
      title: "ApplicationConfiguration.AppConfig",
      id: "",
      parentid: "18",
      url: "",
      aclmodule: ["System Setup", "DV"],
      Subcontrol: [
        {
          icon: "",
          title: "ApplicationConfiguration.AppConfig",
          id: "",
          parentid: "18",
          url: "/generalmaster/general-configurations",
          aclmodule: ["System Setup", "DV"],
        },
        // {
        //   icon: "",
        //   title: "SubMenu.OutPatientService",
        //   id: "",
        //   parentid: "8",
        //   url: "/generalmaster/applicationconfigurationmasters/create",
        //   aclmodule: ["System Setup"],
        // },
      ],
    },
    /*  {
       icon: "",
       title: "SubMenu.AppConfig",
       id: "",
       parentid: "13",
       url: "/generalmaster/general-configurations",
       aclmodule: ["System Setup"],
     }, */
    {
      icon: "",
      title: "SubMenu.Stand",
      id: "",
      parentid: "19",
      url: "/softcath/stand",
      aclmodule: ["Softcath"],
    },
    {
      icon: "",
      title: "SubMenu.Ballon",
      id: "",
      parentid: "19",
      url: "/softcath/ballon",
      aclmodule: ["Softcath"],
    },
    {
      icon: "",
      title: "SubMenu.Procedure",
      id: "",
      parentid: "19",
      url: "/softcath/procedure",
      aclmodule: ["Softcath"],
    },
    {
      icon: "",
      title: "SubMenu.Center",
      id: "",
      parentid: "19",
      url: "/softcath/center",
      aclmodule: ["Softcath"],
    },
    {
      icon: "",
      title: "SubMenu.InventoryDashboard",
      id: "",
      parentid: "12",
      url: "/inventory/inventory-dashboard",
      aclmodule: ["Inventory Setup", "IE"],
    },
    {
      icon: "",
      title: "SubMenu.Procurement",
      id: "",
      parentid: "12",
      url: "",
      aclmodule: ["FU", "FV", "CN", "CO", "CQ"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.PORequisition",
          id: "",
          parentid: "12",
          url: "/inventory/porequisition",
          aclmodule: ["Inventory Setup", "FU"],
        },
        {
          icon: "",
          title: "SubMenu.PurchseOrderRequest",
          id: "1.1",
          parentid: "12",
          url: "/inventory/purchase-order-request",
          aclmodule: ["Inventory Setup", "FV"],
        },
        {
          icon: "",
          title: "SubMenu.PurchseOrder",
          id: "1.1",
          parentid: "12",
          url: "/inventory/purchase-order",
          aclmodule: ["Inventory Setup", "CN"],
        },
        {
          icon: "",
          title: "SubMenu.GoodsReceipt",
          id: "1.1",
          parentid: "12",
          url: "/inventory/goods-receipt",
          aclmodule: ["Inventory Setup", "CO"],
        },
        {
          icon: "",
          title: "SubMenu.PurchaseReturn",
          id: "1.1",
          parentid: "12",
          url: "/inventory/purchasereturn",
          aclmodule: ["Inventory Setup", "Purchase Return", "CQ"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Dispense",
      id: "",
      parentid: "12",
      url: "",
      aclmodule: [
        "Stock Transfer",
        "Stock In Transfer Report",
        "FT",
        "CS",
        "FE",
        "CT",
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.StockTransferRequisition",
          id: "",
          parentid: "12",
          url: "/inventory/stocktransferrequest",
          aclmodule: ["Inventory Setup", "FT"],
        },
        {
          icon: "",
          title: "SubMenu.StockTransfer",
          id: "1.1",
          parentid: "12",
          url: "/inventory/stocktransfer",
          aclmodule: ["Inventory Setup", "Stock Transfer", "CS"],
        },
        {
          icon: "",
          title: "SubMenu.StockConsumptionRequisition",
          id: "",
          parentid: "12",
          url: "/inventory/stockconsumptionrequest",
          aclmodule: ["Inventory Setup", "FE"],
        },
        {
          icon: "",
          title: "SubMenu.StockConumption",
          id: "1.1",
          parentid: "12",
          url: "/inventory/stockconsumption",
          aclmodule: ["Inventory Setup", "Stock Consumption", "CT"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.StockManagement",
      id: "",
      parentid: "12",
      url: "",
      aclmodule: ["Inventory Setup"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.OpeningStock",
          id: "1.1",
          parentid: "12",
          url: "/inventory/openingstock",
          aclmodule: ["Inventory Setup", "CM"],
        },
        {
          icon: "",
          title: "SubMenu.StockAdjustment",
          id: "1.1",
          parentid: "12",
          url: "/inventory/stockadjustment",
          aclmodule: ["Inventory Setup", "Stock Adjustment", "CR"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.ProcurementReports",
      id: "",
      parentid: "12",
      url: "",
      aclmodule: [
        "Inventory Setup",
        "Purchase Order Summary Report",
        "Purchase Order Details Report",
        "GRN Summary Report",
        "GRN Details Report",
        "GRN Return Details Report",
        "GRN Return Summary Report",
        "Dispense Report Details",
        "Stock Transfer Report",
        "Stock In Transfer Report",
        "Sale GST Report",
        "Purchase GST Report",
        "Purchase Register Report",
        "Sales Register Report",
        "Purchase Vendor Wise Report",
        "FN",
        "FO",
        "FQ",
        "FR",
        "FW",
        "FX",
        "FZ",
        "GA",
        "GC",
        "HE",
        "HF",
        "IK",
        "IM",
        "IP",
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.PurchaseorderSummary",
          id: "",
          parentid: "12",
          url: "/inventory/purchaseorder-summary",
          aclmodule: ["Inventory Setup", "Purchase Order Summary Report", "FN"],
        },
        {
          icon: "",
          title: "SubMenu.PurchaseorderDetails",
          id: "",
          parentid: "12",
          url: "/inventory/purchaseorder-details",
          aclmodule: ["Inventory Setup", "Purchase Order Details Report", "FO"],
        },
        {
          icon: "grnsummary-report",
          title: "SubMenu.GRNSummaryReports",
          id: "",
          parentid: "12",
          url: "/inventory/grnsummary-report",
          aclmodule: ["Inventory Setup", "GRN Summary Report", "FQ"],
        },
        {
          icon: "PurchaseVendorWise",
          title: "SubMenu.PurchaseVendorWise",
          id: "",
          parentid: "12",
          url: "/inventory/PurchaseVendorWise",
          aclmodule: ["Inventory Setup", "Purchase Vendor Wise Report", "IP"],
        },
        {
          icon: "grndetails-report",
          title: "SubMenu.GRNDetailsReports",
          id: "",
          parentid: "12",
          url: "/inventory/grndetails-report",
          aclmodule: ["Inventory Setup", "GRN Details Report", "FR"],
        },

        {
          icon: "grnreturnsummary-report",
          title: "SubMenu.GRNReturnSummuryReports",
          id: "",
          parentid: "12",
          url: "/inventory/grnreturnsummary-report",
          aclmodule: ["Inventory Setup", "GRN Return Summary Report", "FW"],
        },
        {
          icon: "grnreturndetails-report",
          title: "SubMenu.GRNReturnDetailsReports",
          id: "",
          parentid: "12",
          url: "/inventory/grnreturndetails-report",
          aclmodule: ["Inventory Setup", "GRN Return Details Report", "FX"],
        },
        {
          icon: "dispense-report-details",
          title: "SubMenu.DispenseDetailsReports",
          id: "",
          parentid: "27",
          url: "/inventory/dispense-report-details",
          aclmodule: ["Inventory Setup", "Dispense Report Details", "FZ"],
        },
        {
          icon: "StockTransferReport",
          title: "SubMenu.StockTransferReport",
          id: "",
          parentid: "27",
          url: "/inventory/StockTransferReport",
          aclmodule: ["Inventory Setup", "Stock Transfer Report", "GA"],
        },
        {
          icon: "StockInTransferReport",
          title: "SubMenu.StockInTransferReport",
          id: "",
          parentid: "27",
          url: "/inventory/StockInTransferReport",
          aclmodule: ["Inventory Setup", "Stock In Transfer Report", "GC"],
        },
        {
          icon: "",
          title: "SubMenu.SaleGstReport",
          id: "",
          parentid: "27",
          url: "/inventory/SaleGSTReport",
          aclmodule: ["Inventory Setup", "Sale GST Report", "HE"],
        },
        {
          icon: "",
          title: "SubMenu.PurchaseGstReport",
          id: "",
          parentid: "27",
          url: "/inventory/PurchaseGSTReport",
          aclmodule: ["Inventory Setup", "Purchase GST Report", "HF"],
        },
        {
          icon: "",
          title: "SubMenu.PurchaseRegisterReport",
          id: "",
          parentid: "27",
          url: "/inventory/PurchaseRegisterReport",
          aclmodule: ["Inventory Setup", "Purchase Register Report", "IK"],
        },
        {
          icon: "",
          title: "SubMenu.SalesRegisterReport",
          id: "",
          parentid: "27",
          url: "/inventory/SalesRegisterReport",
          aclmodule: ["Inventory Setup", "Sales Register Report", "IM"],
        },
      ],
    },

    {
      icon: "",
      title: "SubMenu.stockRepots",
      id: "",
      parentid: "12",
      url: "",
      aclmodule: [
        "Inventory Setup",
        "Current Stock Summary Report",
        "Current Stock Details Report",
        "Gst Report",
        "Item Ledger",
        "Stock Expiry Report",
        "CU",
        "CV",
        "CW",
        "FA",
        "IT",
        "IU",
        "IZ",
        "FL",
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.currentstocksummary",
          id: "",
          parentid: "12",
          url: "/inventory/currentstocksummary",
          aclmodule: ["Inventory Setup", "Current Stock Summary Report", "CU"],
        },
        {
          icon: "",
          title: "SubMenu.currentstockdetails",
          id: "",
          parentid: "12",
          url: "/inventory/currentstockdetails",
          aclmodule: ["Inventory Setup", "Current Stock Details Report", "CV"],
        },
        {
          icon: "",
          title: "SubMenu.GstReports",
          id: "",
          parentid: "12",
          url: "/inventory/GstReports",
          aclmodule: ["Inventory Setup", "Gst Report", "CW"],
        },
        // {
        //   icon: "",
        //   title: "SubMenu.ItemLedger",
        //   id: "",
        //   parentid: "12",
        //   url: "/inventory/itemledger",
        //   aclmodule: ["Inventory Setup", "Item Ledger", "FA"],
        // },
        {
          icon: "",
          title: "SubMenu.ItemLedgerReport",
          id: "",
          parentid: "12",
          url: "/inventory/itemLedgerReport",
          aclmodule: ["Inventory Setup", "Item Ledger Report", "IT"],
        },
        {
          icon: "",
          title: "SubMenu.ItemSummaryReport",
          id: "",
          parentid: "12",
          url: "/inventory/itemSummaryReport",
          aclmodule: ["Inventory Setup", "Item Summary Report", "IU"],
        },
        {
          icon: "",
          title: "SubMenu.StockMinMaxReport",
          id: "",
          parentid: "12",
          url: "/inventory/stockMinMaxReport",
          aclmodule: ["Inventory Setup", "Stock Min Max Report", "IZ"],
        },
        {
          icon: "",
          title: "SubMenu.StockExpiryReport",
          id: "",
          parentid: "12",
          url: "/inventory/stock-expiry-report",
          aclmodule: ["Inventory Setup", "Stock Expiry Report", "FL"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "",
      parentid: "12",
      url: "",
      aclmodule: [
        "Inventory Setup",
        "Item",
        "Item Category",
        "Supplier",
        "Store Master",
        "CX",
        "CY",
        "CZ",
        "DA",
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.Item",
          id: "",
          parentid: "12",
          url: "/inventory/item",
          aclmodule: ["Inventory Setup", "Item", "CX"],
        },
        {
          icon: "",
          title: "SubMenu.ItemCategory",
          id: "",
          parentid: "12",
          url: "/inventory/item-categorys",
          aclmodule: ["Inventory Setup", "Item Category", "CY"],
        },
        {
          icon: "",
          title: "SubMenu.Manufacturer/Vendor/Supplier",
          id: "",
          parentid: "12",
          url: "/inventory/manufacturevendors",
          aclmodule: ["Inventory Setup", "Supplier", "CZ"],
        },
        {
          icon: "",
          title: "SubMenu.StoreMaster",
          id: "",
          parentid: "12",
          url: "/inventory/storemaster",
          aclmodule: ["Inventory Setup", "Store Master", "DA"],
        },
        {
          icon: "",
          title: "SubMenu.ProcurementTaxConfiguration",
          id: "1.1",
          parentid: "12",
          url: "/inventory/tax-configuration",
          aclmodule: ["Inventory Setup", "CP"],
        },
        {
          icon: "",
          title: "SubMenu.StorageCondition",
          id: "",
          parentid: "12",
          url: "/inventory/storagecondition",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.UOM",
          id: "",
          parentid: "12",
          url: "/generalmaster/uommaster",
          aclmodule: ["Inventory Setup"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.PharmaRequisition",
      id: "1.1",
      parentid: "11",
      url: "/pharmacy/requisitions",
      aclmodule: ["Inventory Setup", "AM"],
    },
    {
      icon: "",
      title: "SubMenu.PharmacyBill",
      id: "1.1",
      parentid: "11",
      url: "/pharmacy/pharmacypos",
      aclmodule: ["Inventory Setup", "AN"],
    },
    {
      icon: "",
      title: "SubMenu.PharmacyReturn",
      id: "1.1",
      parentid: "11",
      url: "/pharmacy/pharmacyreturn",
      aclmodule: ["Inventory Setup", "AO"],
    },
    {
      icon: "",
      title: "SubMenu.PharmacyReturnList",
      id: "1.1",
      parentid: "11",
      url: "/pharmacy/pharmactrequisitionlist",
      aclmodule: ["Inventory Setup", "HA"],
    },
    {
      icon: "",
      title: "SubMenu.Views",
      id: "1.1",
      parentid: "11",
      url: "",
      aclmodule: ["Inventory Setup", "IB", "IC"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.PharmacyBillingList",
          id: "1.1",
          parentid: "11",
          url: "/pharmacy/pharmacybillinglist",
          aclmodule: ["Inventory Setup", "IB"],
        },
        {
          icon: "",
          title: "SubMenu.PharmacyReceiptList",
          id: "1.1",
          parentid: "11",
          url: "/pharmacy/pharmacyreceiptlist",
          aclmodule: ["Inventory Setup", "IC"],
        },
        {
          icon: "",
          title: "SubMenu.PharmacyRequisitionList",
          id: "1.1",
          parentid: "11",
          url: "/pharmacy/pharmacyrequisitionlist",
          aclmodule: ["Inventory Setup", "IN"],
        },
      ],
    },

    {
      icon: "",
      title: "SubMenu.PreAuthorization",
      id: "",
      parentid: "13",
      url: "",
      aclmodule: ["Pre-Authorizations", "EG", "EH"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.Application",
          id: "",
          parentid: "13",
          url: "/insurance/application",
          aclmodule: ["Pre-Authorizations", "EG"],
        },
        {
          icon: "",
          title: "SubMenu.Approval",
          id: "",
          parentid: "13",
          url: "/insurance/approval",
          aclmodule: ["Pre-Authorizations", "EH"],
        },
        // ,
        // {
        //   icon: "",
        //   title: "SubMenu.PreAuthorizationRequest",
        //   id: "",
        //   parentid: "30",
        //   url: "/insurance/pre-auth-request-cost-estimation",
        //   aclmodule: ["Pre-Authorizations"],
        // },
        // {
        //   icon: "",
        //   title: "SubMenu.PreAuthorizationTracking",
        //   id: "",
        //   parentid: "30",
        //   url: "",
        //   aclmodule: ["Pre-Authorizations"],
        // },
        // {
        //   icon: "",
        //   title: "SubMenu.PreAuthorizationApprovals",
        //   id: "",
        //   parentid: "30",
        //   url: "",
        //   aclmodule: ["Pre-Authorizations"],
        // },
      ],
    },
    {
      icon: "",
      title: "Menu.InsuranceClaim",
      id: "",
      parentid: "13",
      url: "",
      aclmodule: ["Claim Management", "EL", "EM"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.ClaimSubmission",
          id: "",
          parentid: "13",
          url: "/insurance/claim",
          aclmodule: ["Claim Management", "EL"],
        },
        {
          icon: "",
          title: "SubMenu.ClaimSettlement",
          id: "",
          parentid: "13",
          url: "/insurance/claim-settlement",
          aclmodule: ["Claim Management", "EM"],
        },
        // ,
        // {
        //   icon: "",
        //   title: "SubMenu.ClaimPrepation",
        //   id: "",
        //   parentid: "30",
        //   url: "",
        //   aclmodule: ["Claim Management"],
        // },
        // {
        //   icon: "",
        //   title: "SubMenu.ClaimReconciliation",
        //   id: "",
        //   parentid: "30",
        //   url: "",
        //   aclmodule: ["Claim Management"],
        // },
        // {
        //   icon: "",
        //   title: "SubMenu.ClaimReDispatch",
        //   id: "",
        //   parentid: "30",
        //   url: "",
        //   aclmodule: ["Claim Management"],
        // },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "",
      parentid: "13",
      url: "",
      aclmodule: ["Insurance Master", "EQ", "ER", "ES", "ET", "EU", "EV", "EX"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.ContractRatePlans",
          id: "",
          parentid: "13",
          url: "/insurance/rate-plans",
          aclmodule: ["Insurance Master", "EQ"],
        },
        {
          icon: "",
          title: "SubMenu.ContractOrganizationCode",
          id: "",
          parentid: "13",
          url: "/insurance/mapping-contract",
          aclmodule: ["Insurance Master", "ER"],
        },
        {
          icon: "",
          title: "SubMenu.ContractProfile",
          id: "",
          parentid: "13",
          url: "/insurance/contract-eligibilities",
          aclmodule: ["Insurance Master", "ES"],
        },
        {
          icon: "",
          title: "SubMenu.ContractServices",
          id: "",
          parentid: "13",
          url: "/insurance/contract-services",
          aclmodule: ["Insurance Master", "ET"],
        },
        {
          icon: "",
          title: "SubMenu.ContractClass",
          id: "",
          parentid: "13",
          url: "/insurance/contract-class",
          aclmodule: ["Insurance Master", "EU"],
        },
        {
          icon: "",
          title: "SubMenu.GroupCompany",
          id: "",
          parentid: "13",
          url: "/insurance/group-company",
          aclmodule: ["Insurance Master", "EV"],
        },
        {
          icon: "",
          title: "SubMenu.TPIMaster",
          id: "",
          parentid: "13",
          url: "/insurance/tpi-master",
          aclmodule: ["Insurance Master", "EX"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.InsuranceReport",
      id: "",
      parentid: "13",
      url: "",
      aclmodule: ["Insurance Master", "EW"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.InsuranceRegister",
          id: "",
          parentid: "13",
          url: "/insurance/insurance-register",
          aclmodule: ["Insurance Master", "EW"],
        },
      ],
    },

    /*  {
      icon: "",
      title: "SubMenu.AssetDashboard",
      id: "",
      parentid: "21",
      url: "/asset/dashboard",
      aclmodule: ["Inventory Setup", "ZZ"],
      // badge: "new",
    }, */

    {
      icon: "",
      title: "SubMenu.AssetRegistrationList",
      id: "",
      parentid: "21",
      url: "/asset/asset-registration",
      aclmodule: ["Asset Management", "HG"],
      // badge: "new",
    },
    /* {
      icon: "",
      title: "SubMenu.AssetFinancialTransaction",
      id: "",
      parentid: "21",
      url: "/asset/financial-transaction",
      aclmodule: ["Inventory Setup", "ZZ"],
      //  badge: "new",
    }, */
    {
      icon: "",
      title: "SubMenu.AssetTransfer",
      id: "",
      parentid: "21",
      url: "/asset/asset-transfer",
      aclmodule: ["Asset Management", "HH"],
      // badge: "new",
    },
    {
      icon: "",
      title: "SubMenu.DisposeDetails",
      id: "",
      parentid: "21",
      url: "/asset/dispose-details",
      aclmodule: ["Asset Management", "HI"],
      //  badge: "new",
    },
    {
      icon: "",
      title: "SubMenu.AMCDetails",
      id: "",
      parentid: "21",
      url: "/asset/AMC-details",
      aclmodule: ["Asset Management", "HJ"],
      // badge: "new",
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "",
      parentid: "21",
      url: "",
      aclmodule: ["Asset Management", "HK", "HL", "HM", "HN", "HO", "HP"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.AssetType",
          id: "",
          parentid: "21",
          url: "/asset/assetType",
          aclmodule: ["Asset Management", "HK"],
        },
        {
          icon: "",
          title: "SubMenu.WarrantyType",
          id: "",
          parentid: "21",
          url: "/asset/warrantyType",
          aclmodule: ["Asset Management", "HL"],
        },
        {
          icon: "",
          title: "SubMenu.AMCType",
          id: "",
          parentid: "21",
          url: "/asset/AMCType",
          aclmodule: ["Asset Management", "HM"],
        },
        {
          icon: "",
          title: "SubMenu.DepreciationType",
          id: "",
          parentid: "21",
          url: "/asset/depreciationType",
          aclmodule: ["Asset Management", "HN"],
        },
        {
          icon: "",
          title: "SubMenu.AssetClass",
          id: "",
          parentid: "21",
          url: "/asset/assetClass",
          aclmodule: ["Asset Management", "HO"],
        },
        {
          icon: "",
          title: "SubMenu.CostType",
          id: "",
          parentid: "21",
          url: "/asset/costType",
          aclmodule: ["Asset Management", "HP"],
        },
      ],
    },

    {
      icon: "",
      title: "SubMenu.MaintenanceDashboard",
      id: "1",
      parentid: "22",
      url: "/maintenancemanagement/maintenancedashboard",
      aclmodule: ["Maintenance Management", "HQ"],
    },
    {
      icon: "",
      title: "SubMenu.PreventiveMaintenance",
      id: "2",
      parentid: "22",
      url: "/maintenancemanagement/preventivemaintenance",
      aclmodule: ["Maintenance Management", "HR"],
    },
    {
      icon: "",
      title: "SubMenu.complaintDashboard",
      id: "4",
      parentid: "23",
      url: "/complaintmanagement",
      aclmodule: ["Complaint Management", "IR"],
    },
    {
      icon: "",
      title: "SubMenu.complaintManagement",
      id: "4",
      parentid: "23",
      url: "/complaintmanagement/list",
      aclmodule: ["Complaint Management", "IH"],
    },
    {
      icon: "",
      title: "SubMenu.AssignManagement",
      id: "4",
      parentid: "23",
      url: "/complaintmanagement/assign-management",
      aclmodule: ["Complaint Management", "IJ"],
    },
    {
      icon: "",
      title: "SubMenu.VisitManagement",
      id: "4",
      parentid: "23",
      url: "/complaintmanagement/visit-management",
      aclmodule: ["Complaint Management", "II"],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "3",
      parentid: "22",
      url: "",
      aclmodule: ["Maintenance Management", "HS", "HT", "HU", "HV", "HW"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.MaintenanceType",
          id: "3.1",
          parentid: "22",
          url: "/maintenancemanagement/staticmasters/maintenancetype/7b921ec8-b1d3-4b3c-9b4f-8eb3d0b3cb62",
          aclmodule: ["Maintenance Management", "HS"],
        },
        {
          icon: "",
          title: "SubMenu.MaintenanceFrequency",
          id: "3.2",
          parentid: "22",
          url: "/maintenancemanagement/staticmasters/maintenancefrequency/746f4f43-0f58-49f2-9991-a3a955420f4e",
          aclmodule: ["Maintenance Management", "HT"],
        },
        {
          icon: "",
          title: "SubMenu.MaintenanceTask",
          id: "3.3",
          parentid: "22",
          url: "/maintenancemanagement/staticmasters/maintenancetask/049b4cc8-b5f0-4b89-b3e9-2ca09e752eaa",
          aclmodule: ["Maintenance Management", "HU"],
        },
        {
          icon: "",
          title: "SubMenu.MaintenanceStatus",
          id: "3.4",
          parentid: "22",
          url: "/maintenancemanagement/staticmasters/maintenancestatus/f9b5cd9e-51e0-4ca8-996a-3a1490fc50dd",
          aclmodule: ["Maintenance Management", "HV"],
        },
        {
          icon: "",
          title: "SubMenu.ModelPreventiveMaintenance",
          id: "3.5",
          parentid: "22",
          url: "/maintenancemanagement/modelpreventivemaintenance",
          aclmodule: ["Maintenance Management", "HW"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.QueueTokenList",
      id: "",
      parentid: "24",
      url: "/queuemanagement/queue-list",
      aclmodule: ["Queue Management System", "JI"],
    },
    {
      icon: "",
      title: "SubMenu.ServiceCounter",
      id: "",
      parentid: "24",
      url: "/queuemanagement/service-counter",
      aclmodule: ["Queue Management System", "JN"],
    },
    {
      icon: "",
      title: "SubMenu.DoctorScreen",
      id: "",
      parentid: "24",
      url: "/queuemanagement/doctor-screen",
      aclmodule: ["Queue Management System", "JO"],
    },
    {
      icon: "",
      title: "SubMenu.LedDisplay",
      id: "",
      parentid: "24",
      url: "/queuemanagement/led-display",
      aclmodule: ["Queue Management System", "JP"],
    },
    {
      icon: "",
      title: "SubMenu.TvWaitingDisplay",
      id: "",
      parentid: "24",
      url: "/queuemanagement/tv-display",
      aclmodule: ["Queue Management System", "JQ"],
    },
    {
      icon: "",
      title: "SubMenu.ReportsSummary",
      id: "",
      parentid: "25",
      url: "",
      aclmodule: ["MIS Report", "ID"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.ThalassemiaPatientSummary",
          id: "",
          parentid: "25",
          url: "/reports/thalassemia-patient-summary",
          aclmodule: ["MIS Report", "ID"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.AdvanceAccounting",
      id: "1",
      parentid: "26",
      url: "external",
      aclmodule: ["Advanced Account", "IS"],
    },
    {
      icon: "",
      title: "SubMenu.OverallDashboard",
      id: "1",
      parentid: "27",
      url: "/overall/dashboard",
      aclmodule: ["Complaint Management", "Complaint Dashboard", "IH"],
    },
  ];

  @select("config") public config$: Observable<any>;
  private readonly destroy$ = new Subject<void>();
  activeId = "dashboardsMenu";
  componentsReferences = [];
  permissionSubcontrol: Array<any> = [];
  isFocusMenu: boolean = true;
  constructor(
    private CFR: ComponentFactoryResolver,
    public globals: ThemeOptions,
    public jwtHelperService: JwtHelperService,
    @Inject(DOCUMENT) private _document: Document,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    public commonMethod: CommonMethod,
    public sharedService: SharedService,
    public pckSharedService: PckSharedService,
    private breakpointObserver: BreakpointObserver,
    public translationService: ResourceTranslationService,
  ) {
    this.updateIconsBasedOnModules();
    this.activePanelId = "panel-0";
    var tokenValue = this.jwtHelperService.decodeToken(
      localStorage.getItem("access_token"),
    );
    var labConfig = this.commonMethod.getTokenValue("LabConf");
    if (tokenValue) {
      this.globals.aclModule = tokenValue.Permission;
      var permission = JSON.parse(this.globals.aclModule);
      this.mainMenu.forEach((menu) => {
        permission.forEach((element) => {
          if (
            (menu.aclmodule.length > 0 &&
              menu.aclmodule.includes(element.Name) &&
              element.permission > 0) ||
            menu.aclmodule.includes("Home")
          ) {
            if (this.permissionMenu.indexOf(menu) === -1)
              this.permissionMenu.push(menu);
            var Tenantid = this.commonMethod.getTokenValue("TenantId");
            if (Tenantid != "00000000-0000-0000-0000-000000000000") {
              var AppConfig = this.permissionMenu.findIndex(
                (x) => x.title.trim() == "SubMenu.AppConfig",
              );
              // var LabIntegration = this.permissionMenu.findIndex(x => x.title.trim() == 'SubMenu.LabIntegration');
              if (AppConfig >= 0) {
                this.permissionMenu.splice(AppConfig, 1);
              }
              var softcath = this.mainMenu.findIndex(
                (x) => x.title.trim() == "Menu.Softcath",
              );
              if (softcath >= 0) {
                this.mainMenu.splice(softcath, 1);
              }
            }
          }
        });
      });
    } else {
      this.router.navigate(["/login"]);
    }

    var permission = JSON.parse(this.globals.aclModule);

    // Menu items that should always be displayed regardless of permissions
    const alwaysDisplayMenus = [
      "SubMenu.ReferralByHospital/Doctor"
    ];

    this.submenu.forEach((menu) => {
      // Check if this menu should always be displayed
      const shouldAlwaysDisplay = alwaysDisplayMenus.includes(menu.title);

      if (shouldAlwaysDisplay) {
        // Add menu without permission check
        if (menu.Subcontrol === undefined || menu.Subcontrol.length === 0) {
          this.permissionSubMenu.push(menu);
        }
      } else {
        // Normal permission check
        permission.forEach((element) => {
          if (
            menu.aclmodule.length > 0 &&
            menu.aclmodule.includes(element.Name) &&
            element.permission > 0 &&
            (menu.Subcontrol === undefined || menu.Subcontrol.length === 0)
          ) {
            this.permissionSubMenu.push(menu);
          }
        });
      }
      if (
        menu.aclmodule.length > 0 &&
        menu.Subcontrol != undefined &&
        menu.Subcontrol.length > 0
      ) {
        this.permissionSubcontrol = [];
        permission.forEach((element) => {
          menu.Subcontrol.forEach((submenu) => {
            if (
              submenu.aclmodule.includes(element.Name) &&
              element.permission > 0
            ) {
              this.permissionSubcontrol.push(submenu);
            }
          });
        });
        if (this.permissionSubcontrol.length > 0) {
          menu.Subcontrol = this.permissionSubcontrol;
          this.permissionSubMenu.push(menu);
          var Tenantid = this.commonMethod.getTokenValue("TenantId");
          if (Tenantid != "00000000-0000-0000-0000-000000000000") {
            var LabIntegration = this.permissionSubMenu.findIndex(
              (x) => x.title.trim() == "SubMenu.LabIntegration",
            );
            if (LabIntegration >= 0) {
              this.permissionSubMenu.splice(LabIntegration, 1);
            }

            if (labConfig == "BASIC") {
              var LabDashboard = this.permissionSubMenu.findIndex(
                (x) => x.title.trim() == "Menu.LabDashboard",
              );
              if (LabDashboard >= 0) {
                this.permissionSubMenu.splice(LabDashboard, 1);
              }
            }
          }
        }
      }
      var Tenantid = this.commonMethod.getTokenValue("TenantId");
      if (Tenantid != "00000000-0000-0000-0000-000000000000") {
        var indexVideoConsultationSetting = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.VideoConsultationSetting",
        );

        if (indexVideoConsultationSetting >= 0) {
          this.permissionSubcontrol.splice(indexVideoConsultationSetting, 1);
        }
        var indexProviderSetting = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.ProviderSetting",
        );
        if (indexProviderSetting >= 0) {
          this.permissionSubcontrol.splice(indexProviderSetting, 1);
        }
        var indexTemplateSetting = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.TemplateSetting",
        );

        if (indexTemplateSetting >= 0) {
          this.permissionSubcontrol.splice(indexTemplateSetting, 1);
        }
        var DrugForm = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.DrugForm",
        );
        if (DrugForm >= 0) {
          this.permissionSubcontrol.splice(DrugForm, 1);
        }
        var Religion = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.Religion",
        );
        if (Religion >= 0) {
          this.permissionSubcontrol.splice(Religion, 1);
        }
        var Country = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.Country",
        );

        if (Country >= 0) {
          this.permissionSubcontrol.splice(Country, 1);
        }
        var Nationality = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.Nationality",
        );
        if (Nationality >= 0) {
          this.permissionSubcontrol.splice(Nationality, 1);
        }
        var District = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.District",
        );
        if (District >= 0) {
          this.permissionSubcontrol.splice(District, 1);
        }
        var State = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.State",
        );
        if (State >= 0) {
          this.permissionSubcontrol.splice(State, 1);
        }
        var EmployeeDesignation = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.EmployeeDesignation",
        );
        if (EmployeeDesignation >= 0) {
          this.permissionSubcontrol.splice(EmployeeDesignation, 1);
        }
        var EmployeeType = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.EmployeeType",
        );
        if (EmployeeType >= 0) {
          this.permissionSubcontrol.splice(EmployeeType, 1);
        }
        var UOM = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.UOM",
        );
        if (UOM >= 0) {
          this.permissionSubcontrol.splice(UOM, 1);
        }
        var DrugClass = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.DrugClass",
        );
        if (DrugClass >= 0) {
          this.permissionSubcontrol.splice(DrugClass, 1);
        }
        var IdentificationTypes = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.IdentificationTypes",
        );
        if (IdentificationTypes >= 0) {
          this.permissionSubcontrol.splice(IdentificationTypes, 1);
        }
        var MandatoryInformation = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.MandatoryInformation",
        );

        if (MandatoryInformation >= 0) {
          this.permissionSubcontrol.splice(MandatoryInformation, 1);
        }
        var Occupations = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.Occupations",
        );

        if (Occupations >= 0) {
          this.permissionSubcontrol.splice(Occupations, 1);
        }
        var Terminologies = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.Terminologies",
        );

        if (Terminologies >= 0) {
          this.permissionSubcontrol.splice(Terminologies, 1);
        }
        var Relationship = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.Relationship",
        );
        if (Relationship >= 0) {
          this.permissionSubcontrol.splice(Relationship, 1);
        }
        var DrugRouteofAdministration = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.DrugRouteofAdministration",
        );
        if (DrugRouteofAdministration >= 0) {
          this.permissionSubcontrol.splice(DrugRouteofAdministration, 1);
        }
        var AllergyCategory = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.AllergyCategory",
        );
        if (AllergyCategory >= 0) {
          this.permissionSubcontrol.splice(AllergyCategory, 1);
        }
        var DignosisStage = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.DignosisStage",
        );

        if (DignosisStage >= 0) {
          this.permissionSubcontrol.splice(DignosisStage, 1);
        }
        var Severity = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.Severity",
        );
        if (Severity >= 0) {
          this.permissionSubcontrol.splice(Severity, 1);
        }
        var StorageCondition = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.StorageCondition",
        );
        if (StorageCondition >= 0) {
          this.permissionSubcontrol.splice(StorageCondition, 1);
        }
        var NotificationConfiguration = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.NotificationConfiguration",
        );

        if (NotificationConfiguration >= 0) {
          this.permissionSubcontrol.splice(NotificationConfiguration, 1);
        }
        var PasswordSetting = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.PasswordSetting",
        );
        if (PasswordSetting >= 0) {
          this.permissionSubcontrol.splice(PasswordSetting, 1);
        }
        var ServiceGroups = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.ServiceGroups",
        );
        if (ServiceGroups >= 0) {
          this.permissionSubcontrol.splice(ServiceGroups, 1);
        }
        var SectionMaster = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.SectionMaster",
        );
        if (SectionMaster >= 0) {
          this.permissionSubcontrol.splice(SectionMaster, 1);
        }
        var PatientPrefix = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.PatientPrefix",
        );
        if (PatientPrefix >= 0) {
          this.permissionSubcontrol.splice(PatientPrefix, 1);
        }
        var DailySummary = this.permissionSubcontrol.findIndex(
          (x) => x.title.trim() == "SubMenu.DailySummary",
        );
        if (DailySummary >= 0) {
          this.permissionSubcontrol.splice(DailySummary, 1);
        }
      }
    });
  }

  private updateIconsBasedOnModules() {
    const moduleIconMap = {
      "Menu.Home": "vsm-icon pe-7s-home",
      "Menu.Dashboard": "vsm-icon pe-7s-portfolio",
      "Menu.InfoPanel": "vsm-icon lnr-chart-bars",
      "Menu.PatientRegistration": "vsm-icon pe-7s-id",
      "Menu.AppointmentScheduling": "vsm-icon pe-7s-date",
      "Menu.BayManagement": "vsm-icon pe-7s-monitor",
      "Menu.InDoorManagement": "vsm-icon pe-7s-home",
      "Menu.NursingWorkBench": "vsm-icon pe-7s-culture",
      "Menu.DoctorWorkBench": "vsm-icon pe-7s-user-female",
      "Menu.PatientAccountingandBilling": "vsm-icon pe-7s-note2",
      "Menu.Investigation": "vsm-icon pe-7s-science",
      "Menu.Radiology": "vsm-icon pe-7s-config",
      "Menu.PharmacyManagement": "vsm-icon pe-7s-plugin",
      "Menu.InventoryManagement": "vsm-icon pe-7s-albums",
      "Menu.AssetManagment": "vsm-icon pe-7s-box2",
      "Menu.Insurance": "vsm-icon pe-7s-shield",
      "Menu.FileManager": "vsm-icon pe-7s-safe",
      "Menu.Certificate": "vsm-icon pe-7s-medal",
      "Menu.PatientRelationshipManagement": "vsm-icon pe-7s-comment",
      "Menu.GeneralMasters": "vsm-icon pe-7s-notebook",
      "Menu.HumanResource": "vsm-icon pe-7s-users",
      "Menu.Configurations": "vsm-icon pe-7s-config",
      "Menu.MaintenanceManagement": "vsm-icon pe-7s-tools",
      "Menu.Softcath": "vsm-icon pe-7s-config",
      "Menu.OverallDashboard": "vsm-icon pe-7s-display1",
    };

    this.mainMenu.forEach((menu) => {
      if (moduleIconMap[menu.title]) {
        menu.icon = moduleIconMap[menu.title];
      }
    });
  }

  getModuleIcon(moduleName: string): string {
    const moduleIconMap = {
      "Menu.Home": "home",
      "Menu.Dashboard": "dashboard",
      "Menu.InfoPanel": "bar_chart",
      "Menu.PatientRegistration": "badge",
      "Menu.AppointmentScheduling": "event",
      "Menu.BayManagement": "monitor",
      "Menu.InDoorManagement": "hotel",
      "Menu.NursingWorkBench": "local_hospital",
      "Menu.DoctorWorkBench": "person",
      "Menu.PatientAccountingandBilling": "receipt",
      "Menu.Investigation": "biotech",
      "Menu.Radiology": "vaccines",
      "Menu.PharmacyManagement": "medication",
      "Menu.InventoryManagement": "warehouse",
      "Menu.AssetManagment": "devices",
      "Menu.Insurance": "health_and_safety",
      "Menu.FileManager": "folder",
      "Menu.Certificate": "workspace_premium",
      "Menu.PatientRelationshipManagement": "feedback",
      "Menu.GeneralMasters": "book",
      "Menu.HumanResource": "groups",
      "Menu.Configurations": "settings",
      "Menu.Softcath": "settings",
      "Menu.MaintenanceManagement": "build",
      "Menu.OverallDashboard": "dashboard",
      "Menu.QueueManagement": "queue",
    };

    return moduleIconMap[moduleName] || "menu";
  }

  getMenuAriaLabel(title: string): string {
    if (!title) return "";
    const translated = this.translationService.translate(title);
    return translated && translated !== title ? translated : title;
  }
  // createComponent(params: string, icon: string) {
  //   if(params) {
  //     localStorage.setItem("moduleIcon", icon);
  //     let _url = this.permissionMenu.find((x) => x.title == params).url;
  //     if(_url == "") {
  //       this.selectmenu = params;
  //       document.getElementById("divselectmenu").style.display = "block";
  //       document.getElementById("divselectmenu").style.visibility = "Visible";
  //       var x = document
  //         .getElementById("divmainMenu")
  //         .getElementsByClassName("vsm-title");
  //       for(var i = 0; i < x.length; i++) {
  //         let htmleEl = x[i] as HTMLElement;
  //         htmleEl.style.display = "none";
  //       }

  //       this.VCR.clear();

  //       AccordionComponent.ParentId = this.permissionMenu.find(
  //         (x) => x.title == params
  //       ).id;

  //       let componentFactory =
  //         this.CFR.resolveComponentFactory(AccordionComponent);
  //       let componentRef: ComponentRef<AccordionComponent> =
  //         this.VCR.createComponent(componentFactory);
  //       // add reference for newly created component
  //       this.componentsReferences.push(componentRef);
  //     }
  //   }
  // }

  toggleSidebar() {
    this.globals.toggleSidebar = !this.globals.toggleSidebar;
  }

  sidebarHoverIn() {
    if (this.globals.toggleSidebar) {
      this.globals.sidebarHover = true;
    }
  }

  sidebarHoverOut() {
    this.globals.sidebarHover = false;
  }
  /*   sidebarHoverOut() {
      console.log("on focus out");
      this.isFocusMenu = false;
      this.globals.sidebarHover = false;
      this.globals.toggleSidebarMobile = false;
    }
   */
  ngOnInit() {
    this.breakpointObserver
      .observe(["(max-width: 1199.98px)"])
      .pipe(
        map((state) => state.matches),
        distinctUntilChanged(),
        takeUntil(this.destroy$),
      )
      .subscribe((isMobileOrTablet) => {
        // Preserve desktop behavior; only auto-close when entering smaller screens.
        if (isMobileOrTablet) {
          this.globals.toggleSidebar = true;
          this.globals.sidebarHover = false;
        }
      });

    this.extraParameter =
      this.activatedRoute.snapshot.firstChild.data.extraParameter;

    var mainMenuItem = this.mainMenu.find(
      (item) => item.title == "Menu.Dashboard",
    );
    if (mainMenuItem) {
      this.pckSharedService
        .getUser(this.commonMethod.getTokenValue("UserId"))
        .then((response) => {
          if (response.defaultAppointmentDisplay.toLowerCase() === "calendar") {
            mainMenuItem.url = "/appointment/appointment-outpatient/create";
            mainMenuItem.aclmodule = ["Appointment Masters"];
          }
        });
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next(undefined);
    this.destroy$.complete();
  }

  // menuclick(event, params: string) {
  //   this.selectmenu = params;
  //   document.getElementById("divselectmenu").style.display = "block";
  //   document.getElementById("divselectmenu").style.visibility = "Visible";
  //   var x = document.getElementsByClassName("vsm-title");
  //   for(var i = 0; i < x.length; i++) {
  //     let htmleEl = x[i] as HTMLElement;
  //     htmleEl.style.display = "none";
  //   }

  // }

  // backMainMenuClick() {
  //   this.selectmenu = "";
  //   document.getElementById("divselectmenu").style.display = "none";
  //   document.getElementById("divselectmenu").style.visibility = "Hidden";
  //   var x = document.getElementsByClassName("vsm-title");
  //   for(var i = 0; i < x.length; i++) {
  //     let htmleEl = x[i] as HTMLElement;
  //     htmleEl.style.display = "inline";
  //   }
  // }

  reloadUrl() {
    this.router.navigate(["dashboard/home"]);
    // if (this.router.url.indexOf("dashboard") === -1) {
    //   this.router.navigate(["dashboard/home"]);
    // } else {
    //   this._document.defaultView.location.reload();
    // }
  }

  openExternalLink(submenu: any) {
    switch (submenu?.title) {
      case 'SubMenu.AdvanceAccounting':
        this.handleAdvanceAccountingtLink();
        break;

      case 'SubMenu.Reception':
        this.handleReceptionLink("Reception");
        break;

      case 'SubMenu.Lab':
        this.handleReceptionLink("Lab");
        break;

      case 'SubMenu.Pharmacy':
        this.handleReceptionLink("Pharmacy");
        break;

      case 'SubMenu.IndoorPatient':
        this.handleReceptionLink("IndoorPatient");
        break;

      // default:
      //   window.open(submenu.url || '#', '_blank');
    }
  }

  handleAdvanceAccountingtLink() {
    const origin = window.location.origin;
    let accountUrl = '';
    if (origin.includes('beta.softclinicgenx.com')) {
      accountUrl = 'https://beta.accounts.softclinicgenx.com/Account/Login';
    } else if (origin.includes('app.softclinicgenx.com')) {
      accountUrl = 'https://app.accounts.softclinicgenx.com/Account/Login';
    } else {
      accountUrl = 'https://app.accounts.softclinicgenx.com/Account/Login';
    }
    window.open(accountUrl, '_blank');
  }

  handleReceptionLink(type) {
    const origin = window.location.origin;
    let host = origin?.split('//')[1]?.split('.')[0];
    if (host?.includes('localhost')) {
      host = 'beta';
    }
    const token = localStorage.getItem("access_token");
    var refreshToken = localStorage.getItem("RefreshToken");
    let flutterUrl = '';
    // document.cookie = `auth_token=${token}; path=/; domain=.softclinicgenx.com; SameSite=None; Secure;`;
    switch (type) {
      case 'Reception':
        // window.location.href = `https://provider.softclinicgenx.com?session=true`;
        if (host === 'app' || host === 'beta') {
          flutterUrl = `https://provider.softclinicgenx.com/?session=true`;
        } else {
          flutterUrl = `https://${host}.softclinicgenx.home/provider/?session=true`;
        }
        break;
      case 'Lab':
        // window.location.href = `https://labapp.softclinicgenx.com/?session=true`;
        if (host === 'app' || host === 'beta') {
          flutterUrl = `https://labapp.softclinicgenx.com/?session=true`;
        } else {
          flutterUrl = `https:///${host}.softclinicgenx.home/labapp/?session=true`;
        }
        break;
      case 'Pharmacy':
        // window.location.href = `https://pharmacyapp.softclinicgenx.com/?session=true`;
        if (host === 'app' || host === 'beta') {
          flutterUrl = `https://pharmacyapp.softclinicgenx.com/?session=true`;
        } else {
          flutterUrl = `https://${host}.softclinicgenx.home/pharmacyapp/?session=true`;
        }
        break;
      case 'IndoorPatient':
        if (host === 'app' || host === 'beta') {
          flutterUrl = `https://provider.softclinicgenx.com/?module=ipdmodule`;
        } else {
          flutterUrl = `https://${host}.softclinicgenx.home/provider/?module=ipdmodule`;
        }
        break;
    }

    // Store data in window.name (persists across navigation)
    window.name = JSON.stringify({
      type: 'AUTH_TOKEN',
      token: token,
      refresh_token: refreshToken
    });

    window.location.href = flutterUrl;
  }

  onPanelChange(event: NgbPanelChangeEvent) {
    // Close all submenus when any main menu changes
    this.permissionSubMenu.forEach((submenu: any) => {
      submenu.expanded = false;
    });

    if (event.nextState === false) {
      this.activePanelId = null;
    } else {
      this.activePanelId = event.panelId;
    }
  }
}
