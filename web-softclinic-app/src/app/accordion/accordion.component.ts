import { Component, OnInit, ViewChild } from "@angular/core";
import { control, Subcontrol } from "pck-general-components";
import { select } from "@angular-redux/store";
import { Observable } from "rxjs";
import { ThemeOptions } from "../theme-options";
import { JsonpClientBackend } from "@angular/common/http";
import {
  ResourceTranslationService,
  CommonMethod,
} from "pck-general-components";
import { trigger } from "@angular/animations";
import { SidebarComponent } from "../Layout/Components/sidebar/sidebar.component";

@Component({
  selector: "gc-accordion",
  templateUrl: "./accordion.component.html",
  styleUrls: ["./accordion.component.css"],
})
export class AccordionComponent implements OnInit {
  @ViewChild("appSidebar", { static: true })
  private appSidebar: SidebarComponent;

  @select("config") public config$: Observable<any>;
  public submenu: Array<control> = [
    {
      icon: "",
      title: "SubMenu.PatientRegistraion",
      id: "1.1",
      parentid: "1",
      url: "/patient/patientregistration/create",
      aclmodule: ["Patient Registration"],
    },
    {
      icon: "",
      title: "SubMenu.Views",
      id: "2",
      parentid: "1",
      url: "",
      aclmodule: ["Patient Registration"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.PatientsList",
          id: "2.1",
          parentid: "1",
          url: "/patient/patientregistration",
          aclmodule: ["Patient Registration"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "3",
      parentid: "1",
      url: "",
      aclmodule: ["Patient ServiceMaster"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.PatientPrefix",
          id: "3.1",
          parentid: "1",
          url: "/patient/patient-prefix",
          aclmodule: ["Patient ServiceMaster"],
        },
        {
          icon: "",
          title: "SubMenu.PatientType",
          id: "3.2",
          parentid: "1",
          url: "/patient/patient-types",
          aclmodule: ["Patient ServiceMaster"],
        },
        {
          icon: "",
          title: "SubMenu.RegistrationType",
          id: "3.3",
          parentid: "1",
          url: "/patient/registration-types",
          aclmodule: ["Patient ServiceMaster"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.OutPatientScheduling",
      id: "5.1",
      parentid: "2",
      url: "/appointment/appointment-outpatient/create",
      aclmodule: ["Appointment Scheduling"],
    },
    {
      icon: "",
      title: "SubMenu.Views",
      id: "25",
      parentid: "2",
      url: "",
      aclmodule: ["Billing Setup"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.AppointmentList",
          id: "5.2",
          parentid: "2",
          url: "/appointment/appointment",
          aclmodule: ["Appointment Masters"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "6",
      parentid: "2",
      url: "",
      aclmodule: ["Appointment Masters"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.AppointmentCategory",
          id: "6.1",
          parentid: "2",
          url: "/appointment/appointment-category",
          aclmodule: ["Appointment Masters"],
        },
        {
          icon: "",
          title: "SubMenu.AppointmentSlotTypes",
          id: "6.2",
          parentid: "2",
          url: "/appointment/appointment-slot-type",
          aclmodule: ["Appointment Masters"],
        },
        {
          icon: "",
          title: "SubMenu.Clinic",
          id: "6.3",
          parentid: "2",
          url: "/appointment/clinic",
          aclmodule: ["Appointment Masters"],
        },
        {
          icon: "",
          title: "SubMenu.ResourceCalendar",
          id: "5.1",
          parentid: "2",
          url: "/appointment/resource-calendar",
          aclmodule: ["Appointment Masters"],
        },
      ],
    },
    // {
    //   icon: "",
    //   title: "SubMenu.PatientOrders",
    //   id: "12.1",
    //   parentid: "5",
    //   url: "/cpoe/patientorder",
    //   aclmodule: ["CPOE"],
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
    //   ]
    // },
    {
      icon: "",
      title: "SubMenu.BayDashboard",
      id: "1.1",
      parentid: "25",
      url: "/cpoe/bay-management",
      aclmodule: ["CPOE"],
    },
    {
      icon: "",
      title: "SubMenu.DoctorDashboard",
      id: "",
      parentid: "6",
      url: "/cpoe/dwb-list",
      aclmodule: ["CPOE"],
    },
    /* {
      icon: "",
      title: "SubMenu.NursingWorkBench",
      id: "29",
      parentid: "29",
      url: "/cpoe/nursingworkbench",
      aclmodule: ["CPOE"],
    },
    {
      icon: "",
      title: "SubMenu.WardManagement",
      id: "30",
      parentid: "29",
      url: "/cpoe/wardmanagement",
      aclmodule: ["CPOE"],
    }, */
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
      parentid: "6",
      url: "",
      aclmodule: ["CPOE"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.SoapNotesList",
          id: "",
          parentid: "6",
          url: "/cpoe/soapnote-list",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.PateintOrderList",
          id: "25.01",
          parentid: "6",
          url: "/cpoe/pateintorderlist",
          aclmodule: ["CPOE"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "",
      parentid: "6",
      url: "",
      aclmodule: ["CPOE"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.AllergenMaster",
          id: "",
          parentid: "6",
          url: "/cpoe/allergenmaster",
          aclmodule: ["CPOE"],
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
          parentid: "6",
          url: "/cpoe/allergycategory",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.ChiefComplaintsProblems",
          id: "",
          parentid: "6",
          url: "/cpoe/chiefcomplaints",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.Diagnosis",
          id: "",
          parentid: "6",
          url: "/cpoe/diagnosis/create",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.DignosisStage",
          id: "",
          parentid: "6",
          url: "/cpoe/diagnosisstage",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.ReactionMaster",
          id: "",
          parentid: "6",
          url: "/cpoe/reactionmaster",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.SentenceBuilder",
          id: "",
          parentid: "6",
          url: "/cpoe/sentencebuilder",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.Severity",
          id: "",
          parentid: "6",
          url: "/cpoe/severity",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.SoapNoteTamplate",
          id: "",
          parentid: "6",
          url: "/cpoe/soapnotestemplate",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.NotesQuestionnaire",
          id: "",
          parentid: "6",
          url: "/cpoe/notesquestionnaires",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.TempateSection",
          id: "",
          parentid: "6",
          url: "/cpoe/tempatesectionmaster",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.VitalMaster",
          id: "",
          parentid: "6",
          url: "/cpoe/vitalmaster",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.VitalSignChartConfiguration",
          id: "",
          parentid: "6",
          url: "/cpoe/vitalsignchartconfiguration",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.VitalSignChartSection",
          id: "",
          parentid: "6",
          url: "/cpoe/vitalsignchartsection",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.FrequencyMaster",
          id: "",
          parentid: "6",
          url: "/cpoe/frequencymaster",
          aclmodule: ["CPOE"],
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
      parentid: "7",
      url: "/accounts/billing-main",
      aclmodule: ["Billing & Sattlements"],
    },
    {
      icon: "",
      title: "SubMenu.BillingEstimateMain",
      id: "",
      parentid: "7",
      url: "/accounts/billing-estimate-main",
      aclmodule: ["Billing & Sattlements"],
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
      parentid: "7",
      url: "",
      aclmodule: ["Billing Setup"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.InvoiceList",
          id: "",
          parentid: "7",
          url: "/accounts/mainbilling",
          aclmodule: ["Billing & Sattlements"],
        },
        {
          icon: "",
          title: "SubMenu.ReceiptList",
          id: "",
          parentid: "7",
          url: "/accounts/receiptlist",
          aclmodule: ["Billing & Sattlements"],
        },

        {
          icon: "",
          title: "SubMenu.PatientOs",
          id: "",
          parentid: "7",
          url: "/accounts/patient-os",
          aclmodule: ["Billing & Sattlements"],
        },
        {
          icon: "",
          title: "SubMenu.DepositReport",
          id: "",
          parentid: "7",
          url: "/accounts/deposit-report",
          aclmodule: ["Billing & Sattlements"],
        },
        {
          icon: "",
          title: "SubMenu.patientledger",
          id: "",
          parentid: "7",
          url: "/accounts/patientledger",
          aclmodule: ["Billing & Sattlements"],
        },
        {
          icon: "",
          title: "SubMenu.OPDTransaction",
          id: "",
          parentid: "7",
          url: "/accounts/opdtransactionlist",
          aclmodule: ["Billing & Sattlements"],
        },
        {
          icon: "",
          title: "SubMenu.IPDTransaction",
          id: "",
          parentid: "7",
          url: "/accounts/ipdtransactionlist",
          aclmodule: ["Billing & Sattlements"],
        },
        {
          icon: "",
          title: "SubMenu.CashManagement",
          id: "",
          parentid: "7",
          url: "/accounts/cash-management",
          aclmodule: ["Billing & Sattlements"],
        },
        {
          icon: "",
          title: "SubMenu.CashManagementUserWise",
          id: "",
          parentid: "7",
          url: "/accounts/cash-management-user-wise",
          aclmodule: ["Billing & Sattlements"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "",
      parentid: "7",
      url: "",
      aclmodule: ["Billing Setup"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.Bank",
          id: "",
          parentid: "7",
          url: "/accounts/bank",
          aclmodule: ["Billing Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Services",
          id: "",
          parentid: "7",
          url: "/generalmaster/services",
          aclmodule: ["Billing Setup"],
        },
        {
          icon: "",
          title: "SubMenu.ServiceGroups",
          id: "",
          parentid: "7",
          url: "/generalmaster/service-group",
          aclmodule: ["Billing Setup"],
        },
        {
          icon: "",
          title: "SubMenu.SectionMaster",
          id: "",
          parentid: "7",
          url: "/generalmaster/section-master",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Tax",
          id: "",
          parentid: "7",
          url: "/accounts/tax",
          aclmodule: ["Billing Setup"],
        },
        {
          icon: "",
          title: "SubMenu.TaxConfiguration",
          id: "",
          parentid: "7",
          url: "/accounts/tax-configuration",
          aclmodule: ["Billing Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Packages",
          id: "",
          parentid: "7",
          url: "/generalmaster/packages",
          aclmodule: ["Billing Setup"],
        },
        {
          icon: "",
          title: "SubMenu.OrganizationList",
          id: "",
          parentid: "7",
          url: "/accounts/organisationlist",
          aclmodule: ["Billing Setup"],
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
          parentid: "7",
          url: "/accounts/doctor-share-reward",
          aclmodule: ["Billing Setup"],
        },
        {
          icon: "",
          title: "SubMenu.DoctorSharePosting",
          id: "",
          parentid: "7",
          url: "/accounts/doctor-share-posting",
          aclmodule: ["Billing Setup"],
        },
        {
          icon: "",
          title: "SubMenu.ContractRatePlans",
          id: "",
          parentid: "7",
          url: "/accounts/organisation-rateplan-list",
          aclmodule: ["Billing Setup"],
        },

        {
          icon: "",
          title: "SubMenu.ClassMaster",
          id: "",
          parentid: "7",
          url: "/accounts/classmaster",
          aclmodule: ["Billing Setup"],
        },
        {
          icon: "",
          title: "SubMenu.DiscountMaster",
          id: "",
          parentid: "7",
          url: "/accounts/discount-master",
          aclmodule: ["Billing Setup"],
        },
        {
          icon: "",
          title: "SubMenu.PackageTypeMaster",
          id: "",
          parentid: "7",
          url: "/accounts/package-type-master",
          aclmodule: ["Billing Setup"],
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
      aclmodule: ["File Manager"],
    },
    {
      icon: "",
      title: "SubMenu.Views",
      id: "",
      parentid: "14",
      url: "",
      aclmodule: ["File Manager"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.DocumentList",
          id: "",
          parentid: "14",
          url: "/patient/document-list",
          aclmodule: ["File Manager"],
        },
      ],
    },
    {
      icon: "",
      title: "Menu.CertificateMaster",
      id: "",
      parentid: "4",
      url: "/cpoe/certificatemaster",
      aclmodule: ["CPOE"],
    },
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
      parentid: "4",
      url: "",
      aclmodule: ["CPOE"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.QuestionMaster",
          id: "",
          parentid: "4",
          url: "/cpoe/questionmaster",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.QuestionTemplate",
          id: "",
          parentid: "4",
          url: "/cpoe/questiontemplate",
          aclmodule: ["CPOE"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.LocationMasters",
      id: "",
      parentid: "8",
      url: "",
      aclmodule: ["System Setup"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.City",
          id: "",
          parentid: "8",
          url: "/generalmaster/cities",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Country",
          id: "",
          parentid: "8",
          url: "/generalmaster/countries",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Nationality",
          id: "",
          parentid: "8",
          url: "/generalmaster/nationalitys",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Department",
          id: "",
          parentid: "8",
          url: "/generalmaster/departments",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.District",
          id: "18.5",
          parentid: "8",
          url: "/generalmaster/districts",
          aclmodule: ["System Setup"],
        },

        {
          icon: "",
          title: "SubMenu.Facility",
          id: "",
          parentid: "8",
          url: "/generalmaster/facilities",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Locations",
          id: "",
          parentid: "8",
          url: "/generalmaster/locations",
          aclmodule: ["System Setup"],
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
      parentid: "9",
      url: "",
      aclmodule: ["System Setup"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.Employee",
          id: "",
          parentid: "9",
          url: "/hr/employee",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.EmployeeDesignation",
          id: "",
          parentid: "9",
          url: "/hr/employee-designation",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.EmployeeSpeciality",
          id: "",
          parentid: "9",
          url: "/generalmaster/employee-speciality",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.EmployeeType",
          id: "",
          parentid: "9",
          url: "/hr/employee-type",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.PayScaletypeMaster",
          id: "",
          parentid: "9",
          url: "/hr/pay-scaletype-master",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.PayScaleMaster",
          id: "",
          parentid: "9",
          url: "/hr/pay-scale-master",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.LeavetypeMaster",
          id: "",
          parentid: "9",
          url: "/hr/leavetype-master",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.LeaveReasonMaster",
          id: "",
          parentid: "9",
          url: "/hr/leave-reason-master",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.EmployeeLeaveMaster",
          id: "",
          parentid: "9",
          url: "/hr/employee-leave-master",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.EmployeeLeaveRequest",
          id: "",
          parentid: "9",
          url: "/hr/employee-leave-request",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.EmployeeLeaveApproval",
          id: "",
          parentid: "9",
          url: "/hr/employee-leave-approval",
          aclmodule: ["System Setup"],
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
      parentid: "8",
      url: "",
      aclmodule: ["Pharmacy Setup"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.Drug",
          id: "",
          parentid: "8",
          url: "/pharmacy/drug",
          aclmodule: ["Pharmacy Setup"],
        },
        {
          icon: "",
          title: "SubMenu.DrugClass",
          id: "",
          parentid: "8",
          url: "/pharmacy/drugclass",
          aclmodule: ["Pharmacy Setup"],
        },
        {
          icon: "",
          title: "SubMenu.DrugClassification",
          id: "",
          parentid: "8",
          url: "/pharmacy/drugclassification",
          aclmodule: ["Pharmacy Setup"],
        },
        {
          icon: "",
          title: "SubMenu.DrugForm",
          id: "",
          parentid: "8",
          url: "/pharmacy/drugforms",
          aclmodule: ["Pharmacy Setup"],
        },
        {
          icon: "",
          title: "SubMenu.DrugGenerics",
          id: "21.1",
          parentid: "8",
          url: "/pharmacy/druggenerics",
          aclmodule: ["Pharmacy Setup"],
        },
        {
          icon: "",
          title: "SubMenu.DrugRouteofAdministration",
          id: "21.5",
          parentid: "8",
          url: "/pharmacy/routeofadministration",
          aclmodule: ["Pharmacy Setup"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.OtherMasters",
      id: "",
      parentid: "8",
      url: "",
      aclmodule: ["System Setup"],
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
          parentid: "8",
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
          parentid: "8",
          url: "/generalmaster/referrals",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Relationship",
          id: "",
          parentid: "8",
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
          aclmodule: ["System Setup"],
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
      id: "",
      parentid: "26",
      url: "/ipdservice/directadmission",
      aclmodule: ["Admission"],
    },
    {
      icon: "",
      title: "SubMenu.BedChart",
      id: "",
      parentid: "26",
      url: "/ipdservice/bed-browser",
      aclmodule: ["Admission"],
    },
    {
      icon: "",
      title: "SubMenu.OperationTheatre",
      id: "",
      parentid: "26",
      url: "/ipdservice/operation-theatre",
      aclmodule: ["Admission"],
    },
    {
      icon: "",
      title: "SubMenu.Discharge",
      id: "",
      parentid: "26",
      url: "/ipdservice/discharge",
      aclmodule: ["Discharge"],
    },
    {
      icon: "",
      title: "SubMenu.PatientTransfer",
      id: "",
      parentid: "26",
      url: "/ipdservice/bed-transfer",
      aclmodule: ["Admission"],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "",
      parentid: "26",
      url: "",
      aclmodule: ["ADT Masters", "Bed Master"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.AdmissionTypeMaster",
          id: "",
          parentid: "26",
          url: "/ipdservice/admissiontypemasterdetail",
          aclmodule: ["ADT Masters"],
        },
        {
          icon: "",
          title: "SubMenu.reasonsaddmissionrequest",
          id: "",
          parentid: "26",
          url: "/ipdservice/reasonsaddmissionrequest",
          aclmodule: ["ADT Masters"],
        },
        {
          icon: "",
          title: "SubMenu.Rejectioncomments",
          id: "",
          parentid: "26",
          url: "/ipdservice/rejectioncommentslist",
          aclmodule: ["ADT Masters"],
        },
        {
          icon: "",
          title: "SubMenu.BedSpecifications",
          id: "",
          parentid: "26",
          url: "/ipdservice/bedspecification",
          aclmodule: ["Bed Master"],
        },
        {
          icon: "",
          title: "SubMenu.BedClass",
          id: "",
          parentid: "26",
          url: "/ipdservice/bedclass",
          aclmodule: ["Bed Master"],
        },
        {
          icon: "",
          title: "SubMenu.BedMasters",
          id: "",
          parentid: "26",
          url: "/ipdservice/bedmaster",
          aclmodule: ["Bed Master"],
        },
        {
          icon: "",
          title: "SubMenu.BedTypeMaster",
          id: "",
          parentid: "26",
          url: "/ipdservice/bedtypemaster",
          aclmodule: ["Bed Master"],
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
      id: "",
      parentid: "26",
      url: "",
      aclmodule: ["ADT Masters"],
      Subcontrol: [
        {
          icon: "DoctorWiseAdmissionList",
          title: "SubMenu.DoctorWiseAdmissionList",
          id: "",
          parentid: "26",
          url: "/ipdservice/DoctorWiseAdmissionList",
          aclmodule: ["ADT Masters"],
        },
        {
          icon: "WardWiseAdmissionList",
          title: "SubMenu.WardWiseAdmissionList",
          id: "",
          parentid: "26",
          url: "/ipdservice/WardWiseAdmissionList",
          aclmodule: ["ADT Masters"],
        },
        {
          icon: "DischargeList",
          title: "SubMenu.DischargeList",
          id: "",
          parentid: "26",
          url: "/ipdservice/DischargeList",
          aclmodule: ["ADT Masters"],
        },
        {
          icon: "AdmissionList",
          title: "SubMenu.AdmissionList",
          id: "",
          parentid: "26",
          url: "/ipdservice/AdmissionList",
          aclmodule: ["ADT Masters"],
        },
        {
          icon: "ExpiredPatientList",
          title: "SubMenu.ExpiredPatientList",
          id: "",
          parentid: "26",
          url: "/ipdservice/ExpiredPatientList",
          aclmodule: ["ADT Masters"],
        },
        {
          icon: "TransferListReport",
          title: "SubMenu.TransferListReport",
          id: "",
          parentid: "26",
          url: "/ipdservice/TransferListReport",
          aclmodule: ["ADT Masters"],
        },
        {
          icon: "WardWiseDischargeList",
          title: "SubMenu.WardWiseDischargeList",
          id: "",
          parentid: "26",
          url: "/ipdservice/WardWiseDischargeList",
          aclmodule: ["ADT Masters"],
        },
        {
          icon: "DoctorWiseDischargeList",
          title: "SubMenu.DoctorWiseDischargeList",
          id: "",
          parentid: "26",
          url: "/ipdservice/DoctorWiseDischargeList",
          aclmodule: ["ADT Masters"],
        },
        {
          icon: "WardWiseBedInformationList",
          title: "SubMenu.WardWiseBedInformationList",
          id: "",
          parentid: "26",
          url: "/ipdservice/WardWiseBedInformationList",
          aclmodule: ["ADT Masters"],
        },
        {
          icon: "CreditCompanyWiseAdmissionList",
          title: "SubMenu.CreditCompanyWiseAdmissionList",
          id: "",
          parentid: "26",
          url: "/ipdservice/CreditCompanyWiseAdmissionList",
          aclmodule: ["ADT Masters"],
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
      parentid: "13",
      url: "/user/userss",
      aclmodule: ["User Management"],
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
      parentid: "13",
      url: "/user/user-roles",
      aclmodule: ["User Management"],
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
      parentid: "13",
      url: "",
      aclmodule: ["System Setup"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.systemsetting",
          id: "",
          parentid: "13",
          url: "/generalmaster/systemsetting",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.widgetsetting",
          id: "",
          parentid: "13",
          url: "/generalmaster/widgetsetting",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.PasswordSetting",
          id: "",
          parentid: "13",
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
          parentid: "13",
          url: "/generalmaster/tenantcode",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.ProviderSetting",
          id: "",
          parentid: "13",
          url: "/notification/provider-setting",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.VideoConsultationSetting",
          id: "",
          parentid: "13",
          url: "/notification/video-consultation-setting",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.NotificationChannelSetting",
          id: "",
          parentid: "13",
          url: "/notification/notification-channel-setting",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.TemplateSetting",
          id: "",
          parentid: "13",
          url: "/notification/template-setting",
          aclmodule: ["System Setup"],
        },

        {
          icon: "",
          title: "SubMenu.Utility",
          id: "",
          parentid: "13",
          url: "/utility/audit-list",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.NotificationConfiguration",
          id: "",
          parentid: "13",
          url: "/notification/notification-configuration",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.LicenseDetail",
          id: "",
          parentid: "13",
          url: "/user/licensedetail",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.DailySummary",
          id: "",
          parentid: "14",
          url: "/user/dailysummary",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.WalletDetails",
          id: "",
          parentid: "15",
          url: "/user/wallet",
          aclmodule: ["System Setup"],
        },
      ],
    },
    {
      icon: "",
      title: "Menu.LabDashboard",
      id: "1",
      parentid: "15",
      url: "/laboratory/dashboard",
      aclmodule: ["Laboratory POS"],
    },
    {
      icon: "",
      title: "SubMenu.LabRequisitions",
      id: "1",
      parentid: "15",
      url: "/laboratory/labrequisitions",
      aclmodule: ["Laboratory POS"],
    },
    {
      icon: "",
      title: "SubMenu.Radiology",
      id: "",
      parentid: "15",
      url: "/laboratory/radiologyrequisitions",
      aclmodule: ["Laboratory POS"],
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
      title: "SubMenu.Investigation",
      id: "",
      parentid: "15",
      url: "",
      aclmodule: ["Laboratory Master"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.AdditiveFixative",
          id: "",
          parentid: "15",
          url: "/laboratory/additive-fixative",
          aclmodule: ["Laboratory Master"],
        },
        {
          icon: "",
          title: "SubMenu.ContainerType",
          id: "",
          parentid: "15",
          url: "/laboratory/container-type",
          aclmodule: ["Laboratory Master"],
        },
        {
          icon: "",
          title: "SubMenu.Investigation",
          id: "",
          parentid: "15",
          url: "/laboratory/investigation",
          aclmodule: ["Laboratory Master"],
        },
        {
          icon: "",
          title: "SubMenu.InvestigationResultTypeValues",
          id: "",
          parentid: "15",
          url: "/laboratory/investigation-result-type",
          aclmodule: ["Laboratory Master"],
        },
        {
          icon: "",
          title: "SubMenu.Specialty",
          id: "",
          parentid: "15",
          url: "/generalmaster/employee-speciality",
          aclmodule: ["Laboratory Master"],
        },
        {
          icon: "",
          title: "SubMenu.Specimen",
          id: "",
          parentid: "15",
          url: "/laboratory/specimen",
          aclmodule: ["Laboratory Master"],
        },
        {
          icon: "",
          title: "SubMenu.SpecimenRemarks",
          id: "",
          parentid: "15",
          url: "/laboratory/specimen-remarks",
          aclmodule: ["Laboratory Master"],
        },
        {
          icon: "",
          title: "SubMenu.StainingMethod",
          id: "",
          parentid: "15",
          url: "/laboratory/staining-method",
          aclmodule: ["Laboratory Master"],
        },

        {
          icon: "",
          title: "SubMenu.Macro",
          id: "22.3",
          parentid: "15",
          url: "/laboratory/macro-data",
          aclmodule: ["Laboratory Master"],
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
      parentid: "15",
      url: "",
      aclmodule: ["Laboratory Setup"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.machinetype",
          id: "1",
          parentid: "15",
          url: "/labintegration/machine-type",
          aclmodule: ["Laboratory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.machinesetting",
          id: "1",
          parentid: "15",
          url: "/labintegration/machine-setting",
          aclmodule: ["Laboratory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.machinetypemapping",
          id: "1",
          parentid: "15",
          url: "/labintegration/machine-type-mapping",
          aclmodule: ["Laboratory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.hlsevensplit",
          id: "1",
          parentid: "15",
          url: "/labintegration/hlsevensplit",
          aclmodule: ["Laboratory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.MachineResultLogList",
          id: "1",
          parentid: "15",
          url: "/labintegration/machineresultloglist",
          aclmodule: ["Laboratory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.MachineResultRowdata",
          id: "1",
          parentid: "15",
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
      parentid: "13",
      url: "",
      aclmodule: ["System Setup"],
      Subcontrol: [
        {
          icon: "",
          title: "ApplicationConfiguration.AppConfig",
          id: "",
          parentid: "13",
          url: "/generalmaster/general-configurations",
          aclmodule: ["System Setup"],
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
    {
      icon: "",
      title: "SubMenu.AppConfig",
      id: "",
      parentid: "13",
      url: "/generalmaster/general-configurations",
      aclmodule: ["System Setup"],
    },
    {
      icon: "",
      title: "SubMenu.Stand",
      id: "",
      parentid: "16",
      url: "/softcath/stand",
      aclmodule: ["Softcath"],
    },
    {
      icon: "",
      title: "SubMenu.Ballon",
      id: "",
      parentid: "16",
      url: "/softcath/ballon",
      aclmodule: ["Softcath"],
    },
    {
      icon: "",
      title: "SubMenu.Procedure",
      id: "",
      parentid: "16",
      url: "/softcath/procedure",
      aclmodule: ["Softcath"],
    },
    {
      icon: "",
      title: "SubMenu.Center",
      id: "",
      parentid: "16",
      url: "/softcath/center",
      aclmodule: ["Softcath"],
    },
    {
      icon: "",
      title: "SubMenu.OpeningStock",
      id: "1.1",
      parentid: "27",
      url: "/inventory/openingstock",
      aclmodule: ["Inventory Setup"],
    },
    {
      icon: "",
      title: "SubMenu.PurchseOrder",
      id: "1.1",
      parentid: "27",
      url: "/inventory/purchase-order",
      aclmodule: ["Inventory Setup"],
    },
    {
      icon: "",
      title: "SubMenu.PurchseOrderRequest",
      id: "1.1",
      parentid: "27",
      url: "/inventory/purchase-order-request",
      aclmodule: ["Inventory Setup"],
    },
    {
      icon: "",
      title: "SubMenu.GoodsReceipt",
      id: "1.1",
      parentid: "27",
      url: "/inventory/goods-receipt",
      aclmodule: ["Inventory Setup"],
    },
    {
      icon: "",
      title: "SubMenu.ProcurementTaxConfiguration",
      id: "1.1",
      parentid: "27",
      url: "/inventory/tax-configuration",
      aclmodule: ["Inventory Setup"],
    },
    {
      icon: "",
      title: "SubMenu.stockRepots",
      id: "",
      parentid: "27",
      url: "",
      aclmodule: ["Inventory Setup"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.currentstocksummary",
          id: "",
          parentid: "27",
          url: "/inventory/currentstocksummary",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.currentstockdetails",
          id: "",
          parentid: "27",
          url: "/inventory/currentstockdetails",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.GstReports",
          id: "",
          parentid: "27",
          url: "/inventory/GstReports",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.ItemLedger",
          id: "",
          parentid: "27",
          url: "/inventory/itemledser",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.StockExpiryReport",
          id: "",
          parentid: "27",
          url: "/inventory/stock-expiry-report",
          aclmodule: ["Inventory Setup"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.PurchaseReturn",
      id: "1.1",
      parentid: "27",
      url: "/inventory/purchasereturn",
      aclmodule: ["Inventory Setup"],
    },
    {
      icon: "",
      title: "SubMenu.StockAdjustment",
      id: "1.1",
      parentid: "27",
      url: "/inventory/stockadjustment",
      aclmodule: ["Inventory Setup"],
    },
    {
      icon: "",
      title: "SubMenu.StockTransfer",
      id: "1.1",
      parentid: "27",
      url: "/inventory/stocktransfer",
      aclmodule: ["Inventory Setup"],
    },
    {
      icon: "",
      title: "SubMenu.StockConumption",
      id: "1.1",
      parentid: "27",
      url: "/inventory/stockconsumption",
      aclmodule: ["Inventory Setup"],
    },
    {
      icon: "",
      title: "SubMenu.Requisitions",
      id: "",
      parentid: "27",
      url: "",
      aclmodule: ["Inventory Setup"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.StockConsumptionRequisition",
          id: "",
          parentid: "27",
          url: "/inventory/stockconsumptionrequest",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.StockTransferRequisition",
          id: "",
          parentid: "27",
          url: "/inventory/stocktransferrequest",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.PORequisition",
          id: "",
          parentid: "27",
          url: "/inventory/porequisition",
          aclmodule: ["Inventory Setup"],
        }
      ],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "",
      parentid: "27",
      url: "",
      aclmodule: ["Inventory Setup"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.Item",
          id: "",
          parentid: "27",
          url: "/inventory/item",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.ItemCategory",
          id: "",
          parentid: "27",
          url: "/inventory/item-categorys",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Manufacturer/Vendor/Supplier",
          id: "",
          parentid: "27",
          url: "/inventory/manufacturevendors",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.StorageCondition",
          id: "",
          parentid: "27",
          url: "/inventory/storagecondition",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.UOM",
          id: "",
          parentid: "27",
          url: "/generalmaster/uommaster",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.StoreMaster",
          id: "",
          parentid: "27",
          url: "/inventory/storemaster",
          aclmodule: ["Inventory Setup"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.ProcurementReports",
      id: "",
      parentid: "27",
      url: "",
      aclmodule: ["Inventory Setup"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.PurchaseorderSummary",
          id: "",
          parentid: "27",
          url: "/inventory/purchaseorder-summary",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.PurchaseorderDetails",
          id: "",
          parentid: "27",
          url: "/inventory/purchaseorder-details",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "grnsummary-report",
          title: "SubMenu.GRNSummaryReports",
          id: "",
          parentid: "27",
          url: "/inventory/grnsummary-report",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "grndetails-report",
          title: "SubMenu.GRNDetailsReports",
          id: "",
          parentid: "27",
          url: "/inventory/grndetails-report",
          aclmodule: ["Inventory Setup"],
        },

        {
          icon: "grnreturnsummary-report",
          title: "SubMenu.GRNReturnSummuryReports",
          id: "",
          parentid: "27",
          url: "/inventory/grnreturnsummary-report",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "grnreturndetails-report",
          title: "SubMenu.GRNReturnDetailsReports",
          id: "",
          parentid: "27",
          url: "/inventory/grnreturndetails-report",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "dispense-report-details",
          title: "SubMenu.DispenseDetailsReports",
          id: "",
          parentid: "27",
          url: "/inventory/dispense-report-details",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "StockTransferReport",
          title: "SubMenu.StockTransferReport",
          id: "",
          parentid: "27",
          url: "/inventory/StockTransferReport",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "StockInTransferReport",
          title: "SubMenu.StockInTransferReport",
          id: "",
          parentid: "27",
          url: "/inventory/StockInTransferReport",
          aclmodule: ["Inventory Setup"],
        },

      ],
    },

    {
      icon: "",
      title: "SubMenu.PharmaRequisition",
      id: "1.1",
      parentid: "28",
      url: "/pharmacy/requisitions",
      aclmodule: ["Inventory Setup"],
    },
    {
      icon: "",
      title: "SubMenu.PharmacyBill",
      id: "1.1",
      parentid: "28",
      url: "/pharmacy/pharmacypos",
      aclmodule: ["Inventory Setup"],
    },
    {
      icon: "",
      title: "SubMenu.PharmacyReturn",
      id: "1.1",
      parentid: "28",
      url: "/pharmacy/pharmacyreturn",
      aclmodule: ["Inventory Setup"],
    },
    {
      icon: "",
      title: "SubMenu.PreAuthorization",
      id: "",
      parentid: "30",
      url: "",
      aclmodule: ["Pre-Authorizations"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.Application",
          id: "",
          parentid: "30",
          url: "/insurance/application",
          aclmodule: ["Pre-Authorizations"],
        },
        {
          icon: "",
          title: "SubMenu.Approval",
          id: "",
          parentid: "30",
          url: "/insurance/approval",
          aclmodule: ["Pre-Authorizations"],
        }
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
      parentid: "30",
      url: "",
      aclmodule: ["Claim Management"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.ClaimSubmission",
          id: "",
          parentid: "30",
          url: "/insurance/claim",
          aclmodule: ["Claim Management"],
        },
        {
          icon: "",
          title: "SubMenu.ClaimSettlement",
          id: "",
          parentid: "30",
          url: "/insurance/claim-settlement",
          aclmodule: ["Claim Management"],
        }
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
      parentid: "30",
      url: "",
      aclmodule: ["Insurance Master"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.ContractRatePlans",
          id: "",
          parentid: "30",
          url: "/insurance/rate-plans",
          aclmodule: ["Billing & Sattlements"],
        },
        {
          icon: "",
          title: "SubMenu.ContractOrganizationCode",
          id: "",
          parentid: "30",
          url: "/insurance/mapping-contract",
          aclmodule: ["Billing & Sattlements"],
        },
        {
          icon: "",
          title: "SubMenu.ContractProfile",
          id: "",
          parentid: "30",
          url: "/insurance/contract-eligibilities",
          aclmodule: ["Billing & Sattlements"],
        },
        {
          icon: "",
          title: "SubMenu.ContractServices",
          id: "",
          parentid: "30",
          url: "/insurance/contract-services",
          aclmodule: ["Billing & Sattlements"],
        },
        {
          icon: "",
          title: "SubMenu.ContractClass",
          id: "",
          parentid: "30",
          url: "/insurance/contract-class",
          aclmodule: ["Insurance Master"],
        },
        {
          icon: "",
          title: "SubMenu.GroupCompany",
          id: "",
          parentid: "30",
          url: "/insurance/group-company",
          aclmodule: ["Insurance Master"],
        },
        {
          icon: "",
          title: "SubMenu.TPIMaster",
          id: "",
          parentid: "30",
          url: "/insurance/tpi-master",
          aclmodule: ["Insurance Master"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.InsuranceReport",
      id: "",
      parentid: "30",
      url: "",
      aclmodule: ["Insurance Master"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.InsuranceRegister",
          id: "",
          parentid: "30",
          url: "/insurance/insurance-register",
          aclmodule: ["Insurance Master"],
        },
      ],
    },
  ];

  public advsubmenu: Array<control> = [
    {
      icon: "",
      title: "SubMenu.PatientRegistraion",
      id: "1.1",
      parentid: "1",
      url: "/patient/patientregistration/create",
      aclmodule: ["AA"],
    },
    {
      icon: "",
      title: "SubMenu.Views",
      id: "2",
      parentid: "1",
      url: "",
      aclmodule: ["AB"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.PatientsList",
          id: "2.1",
          parentid: "1",
          url: "/patient/patientregistration",
          aclmodule: ["AB"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "3",
      parentid: "1",
      url: "",
      aclmodule: ["AC", "AD", "AE"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.PatientPrefix",
          id: "3.1",
          parentid: "1",
          url: "/patient/patient-prefix",
          aclmodule: ["AE"],
        },
        {
          icon: "",
          title: "SubMenu.PatientType",
          id: "3.2",
          parentid: "1",
          url: "/patient/patient-types",
          aclmodule: ["AC"],
        },
        {
          icon: "",
          title: "SubMenu.RegistrationType",
          id: "3.3",
          parentid: "1",
          url: "/patient/registration-types",
          aclmodule: ["AD"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.OutPatientScheduling",
      id: "5.1",
      parentid: "2",
      url: "/appointment/appointment-outpatient/create",
      aclmodule: ["AG"],
    },
    {
      icon: "",
      title: "SubMenu.Views",
      id: "25",
      parentid: "2",
      url: "",
      aclmodule: ["AH"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.AppointmentList",
          id: "5.2",
          parentid: "2",
          url: "/appointment/appointment",
          aclmodule: ["AH"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "6",
      parentid: "2",
      url: "",
      aclmodule: ["AI", "AJ", "AK", "AL"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.AppointmentCategory",
          id: "6.1",
          parentid: "2",
          url: "/appointment/appointment-category",
          aclmodule: ["AI"],
        },
        {
          icon: "",
          title: "SubMenu.AppointmentSlotTypes",
          id: "6.2",
          parentid: "2",
          url: "/appointment/appointment-slot-type",
          aclmodule: ["AJ"],
        },
        {
          icon: "",
          title: "SubMenu.Clinic",
          id: "6.3",
          parentid: "2",
          url: "/appointment/clinic",
          aclmodule: ["AK"],
        },
        {
          icon: "",
          title: "SubMenu.ResourceCalendar",
          id: "5.1",
          parentid: "2",
          url: "/appointment/resource-calendar",
          aclmodule: ["AL"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.BayDashboard",
      id: "1.1",
      parentid: "25",
      url: "/cpoe/bay-management",
      aclmodule: ["CA"],
    },
    {
      icon: "",
      title: "SubMenu.DoctorDashboard",
      id: "",
      parentid: "6",
      url: "/cpoe/dwb-list",
      aclmodule: ["AP"],
    },
    /*  {
       icon: "",
       title: "SubMenu.NursingWorkBench",
       id: "29",
       parentid: "29",
       url: "/cpoe/nursingworkbench",
       aclmodule: ["Nursing Dashboard", "DW"],
     },
     {
       icon: "",
       title: "SubMenu.WardManagement",
       id: "30",
       parentid: "29",
       url: "/cpoe/wardmanagement",
       aclmodule: ["Ward Management", "DX"],
     }, */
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
      parentid: "6",
      url: "",
      aclmodule: ["AQ", "AR"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.SoapNotesList",
          id: "",
          parentid: "6",
          url: "/cpoe/soapnote-list",
          aclmodule: ["AQ"],
        },
        {
          icon: "",
          title: "SubMenu.PateintOrderList",
          id: "25.01",
          parentid: "6",
          url: "/cpoe/pateintorderlist",
          aclmodule: ["AR"],
        }
      ]
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "",
      parentid: "6",
      url: "",
      aclmodule: ["AS", "AT", "AU", "AV", "AW", "AX", "AY", "AZ", "BA", "BB", "BC", "FG", "Billing Estimate", "Frequency"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.AllergenMaster",
          id: "",
          parentid: "6",
          url: "/cpoe/allergenmaster",
          aclmodule: ["AS"],
        },
        {
          icon: "",
          title: "SubMenu.AllergyCategory",
          id: "",
          parentid: "6",
          url: "/cpoe/allergycategory",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.ChiefComplaintsProblems",
          id: "",
          parentid: "6",
          url: "/cpoe/chiefcomplaints",
          aclmodule: ["AT"],
        },
        {
          icon: "",
          title: "SubMenu.Diagnosis",
          id: "",
          parentid: "6",
          url: "/cpoe/diagnosis/create",
          aclmodule: ["AU"],
        },
        {
          icon: "",
          title: "SubMenu.DignosisStage",
          id: "",
          parentid: "6",
          url: "/cpoe/diagnosisstage",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.ReactionMaster",
          id: "",
          parentid: "6",
          url: "/cpoe/reactionmaster",
          aclmodule: ["AV"],
        },
        {
          icon: "",
          title: "SubMenu.SentenceBuilder",
          id: "",
          parentid: "6",
          url: "/cpoe/sentencebuilder",
          aclmodule: ["AW"]
        },
        {
          icon: "",
          title: "SubMenu.Severity",
          id: "",
          parentid: "6",
          url: "/cpoe/severity",
          aclmodule: ["CPOE"],
        },
        {
          icon: "",
          title: "SubMenu.SoapNoteTamplate",
          id: "",
          parentid: "6",
          url: "/cpoe/soapnotestemplate",
          aclmodule: ["AX"]
        },
        {
          icon: "",
          title: "SubMenu.NotesQuestionnaire",
          id: "",
          parentid: "6",
          url: "/cpoe/notesquestionnaires",
          aclmodule: ["AY"],
        },
        {
          icon: "",
          title: "SubMenu.TempateSection",
          id: "",
          parentid: "6",
          url: "/cpoe/tempatesectionmaster",
          aclmodule: ["AZ"],
        },
        {
          icon: "",
          title: "SubMenu.VitalMaster",
          id: "",
          parentid: "6",
          url: "/cpoe/vitalmaster",
          aclmodule: ["BA"]
        },
        {
          icon: "",
          title: "SubMenu.VitalSignChartConfiguration",
          id: "",
          parentid: "6",
          url: "/cpoe/vitalsignchartconfiguration",
          aclmodule: ["BB"]
        },
        {
          icon: "",
          title: "SubMenu.VitalSignChartSection",
          id: "",
          parentid: "6",
          url: "/cpoe/vitalsignchartsection",
          aclmodule: ["BC"],
        },
        {
          icon: "",
          title: "SubMenu.FrequencyMaster",
          id: "",
          parentid: "6",
          url: "/cpoe/frequencymaster",
          aclmodule: ["BD"],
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
      parentid: "7",
      url: "/accounts/billing-main",
      aclmodule: ["Billing Dashboard", "CB"],
    },
    {
      icon: "",
      title: "SubMenu.BillingEstimateMain",
      id: "",
      parentid: "7",
      url: "/accounts/billing-estimate-main",
      aclmodule: ["Billing Estimate", "FG"],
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
      parentid: "7",
      url: "",
      aclmodule: ["Bill List", "Receipt List", "OPD Transaction", "IPD Transaction", "Deposit Report", "Patient Ledger", "PatientOs", "CC", "CD", "EY", "EZ", "FB", "FC", "GU", "GV", "GW"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.InvoiceList",
          id: "",
          parentid: "7",
          url: "/accounts/mainbilling",
          aclmodule: ["Bill List", "CC"],
        },
        {
          icon: "",
          title: "SubMenu.ReceiptList",
          id: "",
          parentid: "7",
          url: "/accounts/receiptlist",
          aclmodule: ["Receipt List", "CD"],
        },
        {
          icon: "",
          title: "SubMenu.DepositReport",
          id: "",
          parentid: "7",
          url: "/accounts/deposit-report",
          aclmodule: ["Deposit Report", "GU"],
        },
        {
          icon: "",
          title: "SubMenu.patientledger",
          id: "",
          parentid: "7",
          url: "/accounts/patientledger",
          aclmodule: ["Patient Ledger", "GV"],
        },
        {
          icon: "",
          title: "SubMenu.PatientOs",
          id: "",
          parentid: "7",
          url: "/accounts/patient-os",
          aclmodule: ["Billing & Sattlements", "GW"],
        },
        {
          icon: "",
          title: "SubMenu.OPDTransaction",
          id: "",
          parentid: "7",
          url: "/accounts/opdtransactionlist",
          aclmodule: ["OPD Transaction", "EY"],
        },
        {
          icon: "",
          title: "SubMenu.IPDTransaction",
          id: "",
          parentid: "7",
          url: "/accounts/ipdtransactionlist",
          aclmodule: ["IPD Transaction", "EZ"],
        },
        {
          icon: "",
          title: "SubMenu.CashManagement",
          id: "",
          parentid: "7",
          url: "/accounts/cash-management",
          aclmodule: ["FB"],
        },
        {
          icon: "",
          title: "SubMenu.CashManagementUserWise",
          id: "",
          parentid: "7",
          url: "/accounts/cash-management-user-wise",
          aclmodule: ["FC"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "",
      parentid: "7",
      url: "",
      aclmodule: [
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
        "ED",
        "EE",
        "EF",
        "FJ",
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.Bank",
          id: "",
          parentid: "7",
          url: "/accounts/bank",
          aclmodule: ["Bank", "CE"],
        },
        {
          icon: "",
          title: "SubMenu.Services",
          id: "",
          parentid: "7",
          url: "/generalmaster/services",
          aclmodule: ["Service", "CF"],
        },
        {
          icon: "",
          title: "SubMenu.ServiceGroups",
          id: "",
          parentid: "7",
          url: "/generalmaster/service-group",
          aclmodule: ["Billing Setup"],
        },
        {
          icon: "",
          title: "SubMenu.SectionMaster",
          id: "",
          parentid: "7",
          url: "/generalmaster/section-master",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Tax",
          id: "",
          parentid: "7",
          url: "/accounts/tax",
          aclmodule: ["Tax", "CG"],
        },
        {
          icon: "",
          title: "SubMenu.TaxConfiguration",
          id: "",
          parentid: "7",
          url: "/accounts/tax-configuration",
          aclmodule: ["Tax Configuration", "CH"],
        },
        {
          icon: "",
          title: "SubMenu.Packages",
          id: "",
          parentid: "7",
          url: "/generalmaster/packages",
          aclmodule: ["Package Master", "CI"],
        },
        {
          icon: "",
          title: "SubMenu.OrganizationList",
          id: "",
          parentid: "7",
          url: "/accounts/organisationlist",
          aclmodule: ["Organisation Master", "CJ"],
        },
        // {
        //   icon: "",
        //   title: "SubMenu.RateTariffs",
        //   id: "",
        //   parentid: "7",
        //   url: "/accounts/rate-tariffs",
        //   aclmodule: ["Base-Rate-Tariffs", "CK"],
        // },
        {
          icon: "",
          title: "SubMenu.DoctorShareReward",
          id: "",
          parentid: "7",
          url: "/accounts/doctor-share-reward",
          aclmodule: ["Doctor Share or Rewards", "CL"],
        },
        {
          icon: "",
          title: "SubMenu.DoctorSharePosting",
          id: "",
          parentid: "7",
          url: "/accounts/doctor-share-posting",
          aclmodule: ["Billing Setup", "EE"],
        },
        {
          icon: "",
          title: "SubMenu.ContractRatePlans",
          id: "",
          parentid: "7",
          url: "/accounts/organisation-rateplan-list",
          aclmodule: ["Billing Setup", "ED"],
        },
        {
          icon: "",
          title: "SubMenu.ClassMaster",
          id: "",
          parentid: "7",
          url: "/accounts/classmaster",
          aclmodule: ["Billing Setup", "EF"],
        },
        {
          icon: "",
          title: "SubMenu.DiscountMaster",
          id: "",
          parentid: "7",
          url: "/accounts/discount-master",
          aclmodule: ["Billing Setup", "FF"],
        },
        {
          icon: "",
          title: "SubMenu.PackageTypeMaster",
          id: "",
          parentid: "7",
          url: "/accounts/package-type-master",
          aclmodule: ["FJ"],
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
      aclmodule: ["DY"],
    },
    {
      icon: "",
      title: "SubMenu.Views",
      id: "",
      parentid: "14",
      url: "",
      aclmodule: ["DZ"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.DocumentList",
          id: "",
          parentid: "14",
          url: "/patient/document-list",
          aclmodule: ["DZ"],
        },
      ],
    },
    {
      icon: "",
      title: "Menu.Certificate",
      id: "",
      parentid: "4",
      url: "/cpoe/certificatemaster",
      aclmodule: ["EA"],
    },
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
      parentid: "4",
      url: "",
      aclmodule: ["EB", "EC"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.QuestionMaster",
          id: "",
          parentid: "4",
          url: "/cpoe/questionmaster",
          aclmodule: ["EB"],
        },
        {
          icon: "",
          title: "SubMenu.QuestionTemplate",
          id: "",
          parentid: "4",
          url: "/cpoe/questiontemplate",
          aclmodule: ["EC"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.LocationMasters",
      id: "",
      parentid: "8",
      url: "",
      aclmodule: [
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
          parentid: "8",
          url: "/generalmaster/cities",
          aclmodule: ["City", "DB"],
        },
        {
          icon: "",
          title: "SubMenu.Country",
          id: "",
          parentid: "8",
          url: "/generalmaster/countries",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Nationality",
          id: "",
          parentid: "8",
          url: "/generalmaster/nationalitys",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.Department",
          id: "",
          parentid: "8",
          url: "/generalmaster/departments",
          aclmodule: ["Department", "DC"],
        },
        {
          icon: "",
          title: "SubMenu.District",
          id: "18.5",
          parentid: "8",
          url: "/generalmaster/districts",
          aclmodule: ["System Setup"],
        },

        {
          icon: "",
          title: "SubMenu.Facility",
          id: "",
          parentid: "8",
          url: "/generalmaster/facilities",
          aclmodule: ["Facility", "DD"],
        },
        {
          icon: "",
          title: "SubMenu.Locations",
          id: "",
          parentid: "8",
          url: "/generalmaster/locations",
          aclmodule: ["Location", "DE"],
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
      parentid: "9",
      url: "",
      aclmodule: ["Employee", "Specialty", "Pay Scaletype Master", "Pay Scale Master", "Leavetype Master", "Employee Leave Master", "Leave Reason Master", "Employee Leave Request", "Employee Leave Approval", "FI", "DK", "DL", "FH", "FK", "FP", "FM", "FS", "FY"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.Employee",
          id: "",
          parentid: "9",
          url: "/hr/employee",
          aclmodule: ["Employee", "DK"],
        },
        {
          icon: "",
          title: "SubMenu.EmployeeDesignation",
          id: "",
          parentid: "9",
          url: "/hr/employee-designation",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.EmployeeSpeciality",
          id: "",
          parentid: "9",
          url: "/generalmaster/employee-speciality",
          aclmodule: ["Specialty", "DL"],
        },
        {
          icon: "",
          title: "SubMenu.EmployeeType",
          id: "",
          parentid: "9",
          url: "/hr/employee-type",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.PayScaletypeMaster",
          id: "",
          parentid: "9",
          url: "/hr/pay-scaletype-master",
          aclmodule: ["Pay Scaletype Master", "FH"],
        },
        {
          icon: "",
          title: "SubMenu.PayScaleMaster",
          id: "",
          parentid: "9",
          url: "/hr/pay-scale-master",
          aclmodule: ["Pay Scale Master", "FI"],
        },
        {
          icon: "",
          title: "SubMenu.LeavetypeMaster",
          id: "",
          parentid: "9",
          url: "/hr/leavetype-master",
          aclmodule: ["Leavetype Master", "FK"],
        },
        {
          icon: "",
          title: "SubMenu.LeaveReasonMaster",
          id: "",
          parentid: "9",
          url: "/hr/leave-reason-master",
          aclmodule: ["Leave Reason Master", "FM"],
        },
        {
          icon: "",
          title: "SubMenu.EmployeeLeaveMaster",
          id: "",
          parentid: "9",
          url: "/hr/employee-leave-master",
          aclmodule: ["Employee Leave Master", "FP"],
        },
        {
          icon: "",
          title: "SubMenu.EmployeeLeaveRequest",
          id: "",
          parentid: "9",
          url: "/hr/employee-leave-request",
          aclmodule: ["Employee Leave Request", "FS"],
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
      parentid: "8",
      url: "",
      aclmodule: [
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
          parentid: "8",
          url: "/pharmacy/drug",
          aclmodule: ["Drug", "DF"],
        },
        {
          icon: "",
          title: "SubMenu.DrugClass",
          id: "",
          parentid: "8",
          url: "/pharmacy/drugclass",
          aclmodule: ["Pharmacy Setup"],
        },
        {
          icon: "",
          title: "SubMenu.DrugClassification",
          id: "",
          parentid: "8",
          url: "/pharmacy/drugclassification",
          aclmodule: ["Drug Classification", "DG"],
        },
        {
          icon: "",
          title: "SubMenu.DrugForm",
          id: "",
          parentid: "8",
          url: "/pharmacy/drugforms",
          aclmodule: ["Pharmacy Setup"],
        },
        {
          icon: "",
          title: "SubMenu.DrugGenerics",
          id: "21.1",
          parentid: "8",
          url: "/pharmacy/druggenerics",
          aclmodule: ["Drug Generic", "DH"],
        },
        {
          icon: "",
          title: "SubMenu.DrugRouteofAdministration",
          id: "21.5",
          parentid: "8",
          url: "/pharmacy/routeofadministration",
          aclmodule: ["Pharmacy Setup"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.OtherMasters",
      id: "",
      parentid: "8",
      url: "",
      aclmodule: ["Referral Hospital or Doctor", "Service Centre", "DI", "DJ"],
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
          parentid: "8",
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
          parentid: "8",
          url: "/generalmaster/referrals",
          aclmodule: ["Referral Hospital or Doctor", "DI"],
        },
        {
          icon: "",
          title: "SubMenu.Relationship",
          id: "",
          parentid: "8",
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
          aclmodule: ["Service Centre", "DJ"],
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
      id: "",
      parentid: "26",
      url: "/ipdservice/directadmission",
      aclmodule: ["Admission List", "BE"],
    },
    {
      icon: "",
      title: "SubMenu.BedChart",
      id: "",
      parentid: "26",
      url: "/ipdservice/bed-browser",
      aclmodule: ["Bed Chart", "BF"],
    },
    {
      icon: "",
      title: "SubMenu.OperationTheatre",
      id: "",
      parentid: "26",
      url: "/ipdservice/operation-theatre",
      aclmodule: ["Operation Theater Schedule", "BG"],
    },
    {
      icon: "",
      title: "SubMenu.Discharge",
      id: "",
      parentid: "26",
      url: "/ipdservice/discharge",
      aclmodule: ["Patient Discharge", "BH"],
    },
    {
      icon: "",
      title: "SubMenu.PatientTransfer",
      id: "",
      parentid: "26",
      url: "/ipdservice/bed-transfer",
      aclmodule: ["Patient Transfer", "BI"],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "",
      parentid: "26",
      url: "",
      aclmodule: [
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
          title: "SubMenu.AdmissionTypeMaster",
          id: "",
          parentid: "26",
          url: "/ipdservice/admissiontypemasterdetail",
          aclmodule: ["Admission Type Profile", "BJ"],
        },
        {
          icon: "",
          title: "SubMenu.reasonsaddmissionrequest",
          id: "",
          parentid: "26",
          url: "/ipdservice/reasonsaddmissionrequest",
          aclmodule: ["Reasons for Admission Request", "BK"],
        },
        {
          icon: "",
          title: "SubMenu.Rejectioncomments",
          id: "",
          parentid: "26",
          url: "/ipdservice/rejectioncommentslist",
          aclmodule: ["Rejection Comments Profile", "BL"],
        },
        {
          icon: "",
          title: "SubMenu.BedSpecifications",
          id: "",
          parentid: "26",
          url: "/ipdservice/bedspecification",
          aclmodule: ["Bed Specifications", "BM"],
        },
        {
          icon: "",
          title: "SubMenu.BedClass",
          id: "",
          parentid: "26",
          url: "/ipdservice/bedclass",
          aclmodule: ["Bed Class", "BN"],
        },
        {
          icon: "",
          title: "SubMenu.BedMasters",
          id: "",
          parentid: "26",
          url: "/ipdservice/bedmaster",
          aclmodule: ["Bed Masters", "BO"],
        },
        {
          icon: "",
          title: "SubMenu.BedTypeMaster",
          id: "",
          parentid: "26",
          url: "/ipdservice/bedtypemaster",
          aclmodule: ["Bed Masters", "GB"],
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
      id: "",
      parentid: "26",
      url: "",
      aclmodule: [
        "Doctor Wise Admission List",
        "Ward Wise Admission List",
        "Discharge List",
        "Admission List",
        "Expired Patient List",
        "Transfer List Report",
        "Ward Wise Discharge List",
        "Doctor Wise Discharge List",
        "Credit Company Wise Admission List",
        "GD",
        "GE",
        "GF",
        "GG",
        "GJ",
        "GK",
        "GN",
        "GO",
        "GQ"
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.DoctorWiseAdmissionList",
          id: "",
          parentid: "26",
          url: "/ipdservice/DoctorWiseAdmissionList",
          aclmodule: ["Doctor Wise Admission List", "GD"],
        },
        {
          icon: "",
          title: "SubMenu.WardWiseAdmissionList",
          id: "",
          parentid: "26",
          url: "/ipdservice/WardWiseAdmissionList",
          aclmodule: ["Ward Wise Admission List", "GE"],
        },
        {
          icon: "",
          title: "SubMenu.DischargeList",
          id: "",
          parentid: "26",
          url: "/ipdservice/DischargeList",
          aclmodule: ["Discharge List", "GF"],
        },
        {
          icon: "",
          title: "SubMenu.AdmissionList",
          id: "",
          parentid: "26",
          url: "/ipdservice/AdmissionList",
          aclmodule: ["Admission List", "GG"],
        },
        {
          icon: "",
          title: "SubMenu.ExpiredPatientList",
          id: "",
          parentid: "26",
          url: "/ipdservice/ExpiredPatientList",
          aclmodule: ["Expired Patient List", "GJ"],
        },
        {
          icon: "",
          title: "SubMenu.TransferListReport",
          id: "",
          parentid: "26",
          url: "/ipdservice/TransferListReport",
          aclmodule: ["Transfer List Report", "GK"],
        },
        {
          icon: "",
          title: "SubMenu.WardWiseDischargeList",
          id: "",
          parentid: "26",
          url: "/ipdservice/WardWiseDischargeList",
          aclmodule: ["Ward Wise Discharge List", "GN"],
        },
        {
          icon: "",
          title: "SubMenu.DoctorWiseDischargeList",
          id: "",
          parentid: "26",
          url: "/ipdservice/DoctorWiseDischargeList",
          aclmodule: ["Doctor Wise Discharge List", "GO"],
        },
        {
          icon: "",
          title: "SubMenu.WardWiseBedInformationList",
          id: "",
          parentid: "26",
          url: "/ipdservice/WardWiseBedInformationList",
          aclmodule: ["Ward Wise Bed Information List", "GP"],
        },
        {
          icon: "",
          title: "SubMenu.CreditCompanyWiseAdmissionList",
          id: "",
          parentid: "26",
          url: "/ipdservice/CreditCompanyWiseAdmissionList",
          aclmodule: ["Credit Company Wise Admission List", "GQ"],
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
      parentid: "13",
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
      parentid: "13",
      url: "/user/user-roles",
      aclmodule: ["User Roles", "DN"],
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
      parentid: "13",
      url: "",
      aclmodule: [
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
          parentid: "13",
          url: "/generalmaster/systemsetting",
          aclmodule: ["System Settings", "DO"],
        },
        {
          icon: "",
          title: "SubMenu.widgetsetting",
          id: "",
          parentid: "13",
          url: "/generalmaster/widgetsetting",
          aclmodule: ["Widget Setting", "DP"],
        },
        {
          icon: "",
          title: "SubMenu.PasswordSetting",
          id: "",
          parentid: "13",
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
          parentid: "13",
          url: "/generalmaster/tenantcode",
          aclmodule: ["System Setup", "DQ"],
        },
        {
          icon: "",
          title: "SubMenu.ProviderSetting",
          id: "",
          parentid: "13",
          url: "/notification/provider-setting",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.VideoConsultationSetting",
          id: "",
          parentid: "13",
          url: "/notification/video-consultation-setting",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.NotificationChannelSetting",
          id: "",
          parentid: "13",
          url: "/notification/notification-channel-setting",
          aclmodule: ["Notification Channel Setting", "DR"],
        },
        {
          icon: "",
          title: "SubMenu.TemplateSetting",
          id: "",
          parentid: "13",
          url: "/notification/template-setting",
          aclmodule: ["System Setup"],
        },

        {
          icon: "",
          title: "SubMenu.Utility",
          id: "",
          parentid: "13",
          url: "/utility/audit-list",
          aclmodule: ["System Setup", "DS"],
        },
        {
          icon: "",
          title: "SubMenu.NotificationConfiguration",
          id: "",
          parentid: "13",
          url: "/notification/notification-configuration",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.LicenseDetail",
          id: "",
          parentid: "13",
          url: "/user/licensedetail",
          aclmodule: ["License Detail", "DT"],
        },
        {
          icon: "",
          title: "SubMenu.DailySummary",
          id: "",
          parentid: "14",
          url: "/user/dailysummary",
          aclmodule: ["System Setup"],
        },
        {
          icon: "",
          title: "SubMenu.WalletDetails",
          id: "",
          parentid: "15",
          url: "/user/wallet",
          aclmodule: ["My Wallet", "DU"],
        },
      ],
    },
    {
      icon: "",
      title: "Menu.LabDashboard",
      id: "1",
      parentid: "15",
      url: "/laboratory/dashboard",
      aclmodule: ["FD"],
    },
    {
      icon: "",
      title: "SubMenu.LabRequisitions",
      id: "1",
      parentid: "15",
      url: "/laboratory/labrequisitions",
      aclmodule: ["BP"],
    },
    {
      icon: "",
      title: "SubMenu.Radiology",
      id: "",
      parentid: "15",
      url: "/laboratory/radiologyrequisitions",
      aclmodule: ["BQ"],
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
      title: "SubMenu.Investigation",
      id: "",
      parentid: "15",
      url: "",
      aclmodule: ["BR", "BS", "BT", "BU", "BV", "BW", "BX", "BY", "BZ"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.AdditiveFixative",
          id: "",
          parentid: "15",
          url: "/laboratory/additive-fixative",
          aclmodule: ["BR"],
        },
        {
          icon: "",
          title: "SubMenu.ContainerType",
          id: "",
          parentid: "15",
          url: "/laboratory/container-type",
          aclmodule: ["BS"],
        },
        {
          icon: "",
          title: "SubMenu.Investigation",
          id: "",
          parentid: "15",
          url: "/laboratory/investigation",
          aclmodule: ["BT"],
        },
        {
          icon: "",
          title: "SubMenu.InvestigationResultTypeValues",
          id: "",
          parentid: "15",
          url: "/laboratory/investigation-result-type",
          aclmodule: ["BU"],
        },
        {
          icon: "",
          title: "SubMenu.Specialty",
          id: "",
          parentid: "15",
          url: "/generalmaster/employee-speciality",
          aclmodule: ["BV"],
        },
        {
          icon: "",
          title: "SubMenu.Specimen",
          id: "",
          parentid: "15",
          url: "/laboratory/specimen",
          aclmodule: ["BW"],
        },
        {
          icon: "",
          title: "SubMenu.SpecimenRemarks",
          id: "",
          parentid: "15",
          url: "/laboratory/specimen-remarks",
          aclmodule: ["BX"],
        },
        {
          icon: "",
          title: "SubMenu.StainingMethod",
          id: "",
          parentid: "15",
          url: "/laboratory/staining-method",
          aclmodule: ["BY"],
        },

        {
          icon: "",
          title: "SubMenu.Macro",
          id: "22.3",
          parentid: "15",
          url: "/laboratory/macro-data",
          aclmodule: ["BZ"],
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
      parentid: "15",
      url: "",
      aclmodule: ["Laboratory Setup"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.machinetype",
          id: "1",
          parentid: "15",
          url: "/labintegration/machine-type",
          aclmodule: ["Laboratory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.machinesetting",
          id: "1",
          parentid: "15",
          url: "/labintegration/machine-setting",
          aclmodule: ["Laboratory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.machinetypemapping",
          id: "1",
          parentid: "15",
          url: "/labintegration/machine-type-mapping",
          aclmodule: ["Laboratory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.hlsevensplit",
          id: "1",
          parentid: "15",
          url: "/labintegration/hlsevensplit",
          aclmodule: ["Laboratory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.MachineResultLogList",
          id: "1",
          parentid: "15",
          url: "/labintegration/machineresultloglist",
          aclmodule: ["Laboratory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.MachineResultRowdata",
          id: "1",
          parentid: "15",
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
      parentid: "13",
      url: "",
      aclmodule: ["System Setup", "DV"],
      Subcontrol: [
        {
          icon: "",
          title: "ApplicationConfiguration.AppConfig",
          id: "",
          parentid: "13",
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
    {
      icon: "",
      title: "SubMenu.AppConfig",
      id: "",
      parentid: "13",
      url: "/generalmaster/general-configurations",
      aclmodule: ["System Setup"],
    },
    {
      icon: "",
      title: "SubMenu.Stand",
      id: "",
      parentid: "16",
      url: "/softcath/stand",
      aclmodule: ["Softcath"],
    },
    {
      icon: "",
      title: "SubMenu.Ballon",
      id: "",
      parentid: "16",
      url: "/softcath/ballon",
      aclmodule: ["Softcath"],
    },
    {
      icon: "",
      title: "SubMenu.Procedure",
      id: "",
      parentid: "16",
      url: "/softcath/procedure",
      aclmodule: ["Softcath"],
    },
    {
      icon: "",
      title: "SubMenu.Center",
      id: "",
      parentid: "16",
      url: "/softcath/center",
      aclmodule: ["Softcath"],
    },
    {
      icon: "",
      title: "SubMenu.OpeningStock",
      id: "1.1",
      parentid: "27",
      url: "/inventory/openingstock",
      aclmodule: ["CM"],
    },
    {
      icon: "",
      title: "SubMenu.PurchseOrder",
      id: "1.1",
      parentid: "27",
      url: "/inventory/purchase-order",
      aclmodule: ["CN"],
    },
    {
      icon: "",
      title: "SubMenu.PurchseOrderRequest",
      id: "1.1",
      parentid: "27",
      url: "/inventory/purchase-order-request",
      aclmodule: ["FV"],
    },
    {
      icon: "",
      title: "SubMenu.GoodsReceipt",
      id: "1.1",
      parentid: "27",
      url: "/inventory/goods-receipt",
      aclmodule: ["CO"],
    },
    {
      icon: "",
      title: "SubMenu.ProcurementTaxConfiguration",
      id: "1.1",
      parentid: "27",
      url: "/inventory/tax-configuration",
      aclmodule: ["CP"],
    },
    {
      icon: "",
      title: "SubMenu.stockRepots",
      id: "",
      parentid: "27",
      url: "",
      aclmodule: [
        "Current Stock Summary Report",
        "Current Stock Details Report",
        "Gst Report",
        "Item Ledger",
        "Stock Expiry Report",
        "CU",
        "CV",
        "CW",
        "FA",
        "FL"
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.currentstocksummary",
          id: "",
          parentid: "27",
          url: "/inventory/currentstocksummary",
          aclmodule: ["Current Stock Summary Report", "CU"],
        },
        {
          icon: "",
          title: "SubMenu.currentstockdetails",
          id: "",
          parentid: "27",
          url: "/inventory/currentstockdetails",
          aclmodule: ["Current Stock Details Report", "CV"],
        },
        {
          icon: "",
          title: "SubMenu.GstReports",
          id: "",
          parentid: "27",
          url: "/inventory/GstReports",
          aclmodule: ["Gst Report", "CW"],
        },
        {
          icon: "",
          title: "SubMenu.ItemLedger",
          id: "",
          parentid: "27",
          url: "/inventory/itemledser",
          aclmodule: ["Item Ledger", "FA"],
        },
        {
          icon: "",
          title: "SubMenu.StockExpiryReport",
          id: "",
          parentid: "27",
          url: "/inventory/stock-expiry-report",
          aclmodule: ["Stock Expiry Report", "FL"],
        },

      ],
    },
    {
      icon: "",
      title: "SubMenu.PurchaseReturn",
      id: "1.1",
      parentid: "27",
      url: "/inventory/purchasereturn",
      aclmodule: ["Purchase Return", "CQ"],
    },
    {
      icon: "",
      title: "SubMenu.StockAdjustment",
      id: "1.1",
      parentid: "27",
      url: "/inventory/stockadjustment",
      aclmodule: ["Stock Adjustment", "CR"],
    },
    {
      icon: "",
      title: "SubMenu.StockTransfer",
      id: "1.1",
      parentid: "27",
      url: "/inventory/stocktransfer",
      aclmodule: ["Stock Transfer", "CS"],
    },
    {
      icon: "",
      title: "SubMenu.StockConumption",
      id: "1.1",
      parentid: "27",
      url: "/inventory/stockconsumption",
      aclmodule: ["Stock Consumption", "CT"],
    },
    {
      icon: "",
      title: "SubMenu.Requisitions",
      id: "",
      parentid: "27",
      url: "",
      aclmodule: ["FE"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.StockConsumptionRequisition",
          id: "",
          parentid: "27",
          url: "/inventory/stockconsumptionrequest",
          aclmodule: ["FE"],
        },
        {
          icon: "",
          title: "SubMenu.StockTransferRequisition",
          id: "",
          parentid: "27",
          url: "/inventory/stocktransferrequest",
          aclmodule: ["FT"],
        },
        {
          icon: "",
          title: "SubMenu.PORequisition",
          id: "",
          parentid: "27",
          url: "/inventory/porequisition",
          aclmodule: ["FU"],
        }
      ],
    },
    {
      icon: "",
      title: "SubMenu.Masters",
      id: "",
      parentid: "27",
      url: "",
      aclmodule: [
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
          parentid: "27",
          url: "/inventory/item",
          aclmodule: ["Item", "CX"],
        },
        {
          icon: "",
          title: "SubMenu.ItemCategory",
          id: "",
          parentid: "27",
          url: "/inventory/item-categorys",
          aclmodule: ["Item Category", "CY"],
        },
        {
          icon: "",
          title: "SubMenu.Manufacturer/Vendor/Supplier",
          id: "",
          parentid: "27",
          url: "/inventory/manufacturevendors",
          aclmodule: ["Supplier", "CZ"],
        },
        {
          icon: "",
          title: "SubMenu.StorageCondition",
          id: "",
          parentid: "27",
          url: "/inventory/storagecondition",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.UOM",
          id: "",
          parentid: "27",
          url: "/generalmaster/uommaster",
          aclmodule: ["Inventory Setup"],
        },
        {
          icon: "",
          title: "SubMenu.StoreMaster",
          id: "",
          parentid: "27",
          url: "/inventory/storemaster",
          aclmodule: ["Store Master", "DA"],
        },
      ],
    },
    {
      icon: "",
      title: "SubMenu.ProcurementReports",
      id: "",
      parentid: "27",
      url: "",
      aclmodule: [
        "Purchase Order Summary Report",
        "Purchase Order Details Report",
        "GRN Summary Report",
        "GRN Details Report",
        "GRN Return Details Report",
        "GRN Return Summary Report",
        "Dispense Report Details",
        "Stock Transfer Report",
        "Stock In Transfer Report",
        "FN",
        "FO",
        "FQ",
        "FR",
        "FW",
        "FX",
        "FZ",
        "GA",
        "GC",
      ],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.PurchaseorderSummary",
          id: "",
          parentid: "27",
          url: "/inventory/purchaseorder-summary",
          aclmodule: ["Purchase Order Summary Report", "FN"],
        },
        {
          icon: "",
          title: "SubMenu.PurchaseorderDetails",
          id: "",
          parentid: "27",
          url: "/inventory/purchaseorder-details",
          aclmodule: ["Purchase Order Details Report", "FO"],
        },
        {
          icon: "grnsummary-report",
          title: "SubMenu.GRNSummaryReports",
          id: "",
          parentid: "27",
          url: "/inventory/grnsummary-report",
          aclmodule: ["GRN Summary Report", "FQ"],
        },
        {
          icon: "grndetails-report",
          title: "SubMenu.GRNDetailsReports",
          id: "",
          parentid: "27",
          url: "/inventory/grndetails-report",
          aclmodule: ["GRN Details Report", "FR"],
        },
        {
          icon: "grnreturnsummary-report",
          title: "SubMenu.GRNReturnSummuryReports",
          id: "",
          parentid: "27",
          url: "/inventory/grnreturnsummary-report",
          aclmodule: ["GRN Return Summary Report", "FW"],
        },
        {
          icon: "grnreturndetails-report",
          title: "SubMenu.GRNReturnDetailsReports",
          id: "",
          parentid: "27",
          url: "/inventory/grnreturndetails-report",
          aclmodule: ["GRN Return Details Report", "FX"],
        },
        {
          icon: "dispense-report-details",
          title: "SubMenu.DispenseDetailsReports",
          id: "",
          parentid: "27",
          url: "/inventory/dispense-report-details",
          aclmodule: ["Dispense Report Details", "FZ"],
        },
        {
          icon: "StockTransferReport",
          title: "SubMenu.StockTransferReport",
          id: "",
          parentid: "27",
          url: "/inventory/StockTransferReport",
          aclmodule: ["Stock Transfer Report", "GA"],
        },
        {
          icon: "StockInTransferReport",
          title: "SubMenu.StockInTransferReport",
          id: "",
          parentid: "27",
          url: "/inventory/StockInTransferReport",
          aclmodule: ["Stock In Transfer Report", "GC"],
        },
      ]
    },
    {
      icon: "",
      title: "SubMenu.PharmaRequisition",
      id: "1.1",
      parentid: "28",
      url: "/pharmacy/requisitions",
      aclmodule: ["AM"],
    },
    {
      icon: "",
      title: "SubMenu.PharmacyBill",
      id: "1.1",
      parentid: "28",
      url: "/pharmacy/pharmacypos",
      aclmodule: ["AN"],
    },
    {
      icon: "",
      title: "SubMenu.PharmacyReturn",
      id: "1.1",
      parentid: "28",
      url: "/pharmacy/pharmacyreturn",
      aclmodule: ["AO"],
    },
    {
      icon: "",
      title: "SubMenu.PreAuthorization",
      id: "",
      parentid: "30",
      url: "",
      aclmodule: ["EG", "EH"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.Application",
          id: "",
          parentid: "30",
          url: "/insurance/application",
          aclmodule: ["EG"],
        },
        {
          icon: "",
          title: "SubMenu.Approval",
          id: "",
          parentid: "30",
          url: "/insurance/approval",
          aclmodule: ["EH"],
        }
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
      parentid: "30",
      url: "",
      aclmodule: ["EL", "EM"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.ClaimSubmission",
          id: "",
          parentid: "30",
          url: "/insurance/claim",
          aclmodule: ["EL"],
        },
        {
          icon: "",
          title: "SubMenu.ClaimSettlement",
          id: "",
          parentid: "30",
          url: "/insurance/claim-settlement",
          aclmodule: ["EM"],
        }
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
      parentid: "30",
      url: "",
      aclmodule: ["EQ", "ER", "ES", "ET", "EU", "EV", "EX"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.ContractRatePlans",
          id: "",
          parentid: "30",
          url: "/insurance/rate-plans",
          aclmodule: ["EQ"],
        },
        {
          icon: "",
          title: "SubMenu.ContractOrganizationCode",
          id: "",
          parentid: "30",
          url: "/insurance/mapping-contract",
          aclmodule: ["ER"],
        },
        {
          icon: "",
          title: "SubMenu.ContractProfile",
          id: "",
          parentid: "30",
          url: "/insurance/contract-eligibilities",
          aclmodule: ["ES"],
        },
        {
          icon: "",
          title: "SubMenu.ContractServices",
          id: "",
          parentid: "30",
          url: "/insurance/contract-services",
          aclmodule: ["ET"],
        },
        {
          icon: "",
          title: "SubMenu.ContractClass",
          id: "",
          parentid: "30",
          url: "/insurance/contract-class",
          aclmodule: ["EU"],
        },
        {
          icon: "",
          title: "SubMenu.GroupCompany",
          id: "",
          parentid: "30",
          url: "/insurance/group-company",
          aclmodule: ["EV"],
        },
        {
          icon: "",
          title: "SubMenu.TPIMaster",
          id: "",
          parentid: "30",
          url: "/insurance/tpi-master",
          aclmodule: ["EX"],
        }
      ],
    },
    {
      icon: "",
      title: "SubMenu.InsuranceReport",
      id: "",
      parentid: "30",
      url: "",
      aclmodule: ["EW"],
      Subcontrol: [
        {
          icon: "",
          title: "SubMenu.InsuranceRegister",
          id: "",
          parentid: "30",
          url: "/insurance/insurance-register",
          aclmodule: ["EW"],
        }
      ],
    },
  ];
  ParentMenu: control[];
  submenufilter: Array<control>;
  permissionMenu: Array<control> = [];
  permissionSubcontrol: Array<Subcontrol> = [];
  static ParentId: string;
  isHide: boolean = true;
  constructor(public globals: ThemeOptions,
    public translationService: ResourceTranslationService,
    public commonMethod: CommonMethod
  ) {
    var tokenValue = this.commonMethod.getTokenValue("ACLType");
    var labConfig = this.commonMethod.getTokenValue("LabConf");
    if (tokenValue && tokenValue.toLowerCase() == "basic") {
      this.submenufilter = this.submenu.filter(
        (t) => t.parentid == AccordionComponent.ParentId
      );

      var permission = JSON.parse(this.globals.aclModule);
      this.submenufilter.forEach((menu) => {
        permission.forEach((element) => {
          if (
            menu.aclmodule.length > 0 &&
            menu.aclmodule.includes(element.Name) &&
            element.permission > 0 &&
            (menu.Subcontrol === undefined || menu.Subcontrol.length === 0)
          ) {
            this.permissionMenu.push(menu);
            var Tenantid = this.commonMethod.getTokenValue("TenantId");
            if(Tenantid != "00000000-0000-0000-0000-000000000000") {
              var AppConfig = this.permissionMenu.findIndex(
                (x) => x.title.trim() == "SubMenu.AppConfig"
              );
              // var LabIntegration = this.permissionMenu.findIndex(x => x.title.trim() == 'SubMenu.LabIntegration');
              if(AppConfig >= 0) {
                this.permissionMenu.splice(AppConfig, 1);
              }
              // if(LabIntegration >= 0) {
              //   this.permissionMenu.splice(LabIntegration, 1);
              // }
            }
          }
        });
        if(menu.aclmodule.length > 0 &&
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
                var Tenantid = this.commonMethod.getTokenValue("TenantId");
                if(Tenantid != "00000000-0000-0000-0000-000000000000") {
                  var indexVideoConsultationSetting =
                    this.permissionSubcontrol.findIndex(
                      (x) =>
                        x.title.trim() == "SubMenu.VideoConsultationSetting"
                    );
                  var indexProviderSetting =
                    this.permissionSubcontrol.findIndex(
                      (x) => x.title.trim() == "SubMenu.ProviderSetting"
                    );
                  var indexTemplateSetting =
                    this.permissionSubcontrol.findIndex(
                      (x) => x.title.trim() == "SubMenu.TemplateSetting"
                    );
                  var DrugForm = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.DrugForm"
                  );
                  var Religion = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.Religion"
                  );
                  var Country = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.Country"
                  );
                  var Nationality = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.Nationality"
                  );
                  var District = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.District"
                  );
                  var State = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.State"
                  );
                  var EmployeeDesignation = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.EmployeeDesignation"
                  );
                  var EmployeeType = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.EmployeeType"
                  );
                  var UOM = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.UOM"
                  );
                  var DrugClass = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.DrugClass"
                  );
                  var IdentificationTypes = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.IdentificationTypes"
                  );
                  var MandatoryInformation =
                    this.permissionSubcontrol.findIndex(
                      (x) => x.title.trim() == "SubMenu.MandatoryInformation"
                    );
                  var Occupations = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.Occupations"
                  );
                  var Terminologies = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.Terminologies"
                  );
                  var Relationship = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.Relationship"
                  );
                  var DrugRouteofAdministration =
                    this.permissionSubcontrol.findIndex(
                      (x) =>
                        x.title.trim() == "SubMenu.DrugRouteofAdministration"
                    );
                  var AllergyCategory = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.AllergyCategory"
                  );
                  var DignosisStage = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.DignosisStage"
                  );
                  var Severity = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.Severity"
                  );
                  var StorageCondition = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.StorageCondition"
                  );
                  var NotificationConfiguration =
                    this.permissionSubcontrol.findIndex(
                      (x) =>
                        x.title.trim() == "SubMenu.NotificationConfiguration"
                    );
                  var PasswordSetting = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.PasswordSetting"
                  );
                  var ServiceGroups = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.ServiceGroups"
                  );
                  var SectionMaster = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.SectionMaster"
                  );
                  var PatientPrefix = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.PatientPrefix"
                  );
                  var DailySummary = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.DailySummary"
                  );
                  //var NotificationChannelSetting = this.permissionSubcontrol.findIndex(x => x.title.trim() == 'SubMenu.NotificationChannelSetting');

                  if(indexProviderSetting >= 0) {
                    this.permissionSubcontrol.splice(indexProviderSetting, 1);
                  }
                  if(indexTemplateSetting >= 0) {
                    this.permissionSubcontrol.splice(indexTemplateSetting, 1);
                  }
                  if(indexVideoConsultationSetting >= 0) {
                    this.permissionSubcontrol.splice(
                      indexVideoConsultationSetting,
                      1
                    );
                  }
                  if(DrugForm >= 0) {
                    this.permissionSubcontrol.splice(DrugForm, 1);
                  }
                  if(Religion >= 0) {
                    this.permissionSubcontrol.splice(Religion, 1);
                  }
                  if(Country >= 0) {
                    this.permissionSubcontrol.splice(Country, 1);
                  }
                  if(Nationality >= 0) {
                    this.permissionSubcontrol.splice(Nationality, 1);
                  }
                  if(District >= 0) {
                    this.permissionSubcontrol.splice(District, 1);
                  }
                  if(State >= 0) {
                    this.permissionSubcontrol.splice(State, 1);
                  }
                  if(EmployeeDesignation >= 0) {
                    this.permissionSubcontrol.splice(EmployeeDesignation, 1);
                  }
                  if(EmployeeType >= 0) {
                    this.permissionSubcontrol.splice(EmployeeType, 1);
                  }
                  if(UOM >= 0) {
                    this.permissionSubcontrol.splice(UOM, 1);
                  }
                  if(DrugClass >= 0) {
                    this.permissionSubcontrol.splice(DrugClass, 1);
                  }
                  if(DrugRouteofAdministration >= 0) {
                    this.permissionSubcontrol.splice(
                      DrugRouteofAdministration,
                      1
                    );
                  }

                  if(IdentificationTypes >= 0) {
                    this.permissionSubcontrol.splice(IdentificationTypes, 1);
                  }
                  if(MandatoryInformation >= 0) {
                    this.permissionSubcontrol.splice(MandatoryInformation, 1);
                  }

                  if(Occupations >= 0) {
                    this.permissionSubcontrol.splice(Occupations, 1);
                  }
                  if(Terminologies >= 0) {
                    this.permissionSubcontrol.splice(Terminologies, 1);
                  }
                  if(Relationship >= 0) {
                    this.permissionSubcontrol.splice(Relationship, 1);
                  }

                  if(AllergyCategory >= 0) {
                    this.permissionSubcontrol.splice(AllergyCategory, 1);
                  }
                  if(DignosisStage >= 0) {
                    this.permissionSubcontrol.splice(DignosisStage, 1);
                  }
                  if(Severity >= 0) {
                    this.permissionSubcontrol.splice(Severity, 1);
                  }
                  if(StorageCondition >= 0) {
                    this.permissionSubcontrol.splice(StorageCondition, 1);
                  }

                  if(NotificationConfiguration >= 0) {
                    this.permissionSubcontrol.splice(
                      NotificationConfiguration,
                      1
                    );
                  }
                  if(PasswordSetting >= 0) {
                    this.permissionSubcontrol.splice(PasswordSetting, 1);
                  }
                  if(ServiceGroups >= 0) {
                    this.permissionSubcontrol.splice(ServiceGroups, 1);
                  }
                  if(SectionMaster >= 0) {
                    this.permissionSubcontrol.splice(SectionMaster, 1);
                  }
                  if(PatientPrefix >= 0) {
                    this.permissionSubcontrol.splice(PatientPrefix, 1);
                  }
                  if(DailySummary >= 0) {
                    this.permissionSubcontrol.splice(DailySummary, 1);
                  }

                  // if(NotificationChannelSetting >= 0) {
                  //   this.permissionSubcontrol.splice(NotificationChannelSetting, 1);
                  // }
                }
              }
            });
          });
          if(this.permissionSubcontrol.length > 0) {
            menu.Subcontrol = this.permissionSubcontrol;
            this.permissionMenu.push(menu);
            var Tenantid = this.commonMethod.getTokenValue("TenantId");
            if(Tenantid != "00000000-0000-0000-0000-000000000000") {
              var LabIntegration = this.permissionMenu.findIndex(
                (x) => x.title.trim() == "SubMenu.LabIntegration"
              );
              if(LabIntegration >= 0) {
                this.permissionMenu.splice(LabIntegration, 1);
              }

              if(labConfig == "BASIC") {
                var LabDashboard = this.permissionMenu.findIndex(
                  (x) => x.title.trim() == "Menu.LabDashboard"
                );
                if(LabDashboard >= 0) {
                  this.permissionMenu.splice(LabDashboard, 1);
                }
              }
            }
          }
        }
      });
    } else {
      this.submenufilter = this.advsubmenu.filter(
        (t) => t.parentid == AccordionComponent.ParentId
      );

      var permission = JSON.parse(this.globals.aclModule);
      this.submenufilter.forEach((menu) => {
        permission.forEach((element) => {
          if (
            menu.aclmodule.length > 0 &&
            menu.aclmodule.includes(element.Name) &&
            (menu.Subcontrol === undefined || menu.Subcontrol.length === 0)
          ) {
            this.permissionMenu.push(menu);
            var Tenantid = this.commonMethod.getTokenValue("TenantId");
            if(Tenantid != "00000000-0000-0000-0000-000000000000") {
              var AppConfig = this.permissionMenu.findIndex(
                (x) => x.title.trim() == "SubMenu.AppConfig"
              );
              // var LabIntegration = this.permissionMenu.findIndex(x => x.title.trim() == 'SubMenu.LabIntegration');
              if(AppConfig >= 0) {
                this.permissionMenu.splice(AppConfig, 1);
              }
              // if(LabIntegration >= 0) {
              //   this.permissionMenu.splice(LabIntegration, 1);
              // }
            }
          }
        });
        if(menu.aclmodule.length > 0 &&
          menu.Subcontrol != undefined &&
          menu.Subcontrol.length > 0
        ) {
          this.permissionSubcontrol = [];
          permission.forEach((element) => {
            menu.Subcontrol.forEach((submenu) => {
              if (submenu.aclmodule.includes(element.Name)) {
                this.permissionSubcontrol.push(submenu);
                var Tenantid = this.commonMethod.getTokenValue("TenantId");
                if(Tenantid != "00000000-0000-0000-0000-000000000000") {
                  var indexVideoConsultationSetting =
                    this.permissionSubcontrol.findIndex(
                      (x) =>
                        x.title.trim() == "SubMenu.VideoConsultationSetting"
                    );
                  var indexProviderSetting =
                    this.permissionSubcontrol.findIndex(
                      (x) => x.title.trim() == "SubMenu.ProviderSetting"
                    );
                  var indexTemplateSetting =
                    this.permissionSubcontrol.findIndex(
                      (x) => x.title.trim() == "SubMenu.TemplateSetting"
                    );
                  var DrugForm = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.DrugForm"
                  );
                  var Religion = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.Religion"
                  );
                  var Country = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.Country"
                  );
                  var Nationality = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.Nationality"
                  );
                  var District = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.District"
                  );
                  var State = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.State"
                  );
                  var EmployeeDesignation = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.EmployeeDesignation"
                  );
                  var EmployeeType = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.EmployeeType"
                  );
                  var UOM = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.UOM"
                  );
                  var DrugClass = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.DrugClass"
                  );
                  var IdentificationTypes = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.IdentificationTypes"
                  );
                  var MandatoryInformation =
                    this.permissionSubcontrol.findIndex(
                      (x) => x.title.trim() == "SubMenu.MandatoryInformation"
                    );
                  var Occupations = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.Occupations"
                  );
                  var Terminologies = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.Terminologies"
                  );
                  var Relationship = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.Relationship"
                  );
                  var DrugRouteofAdministration =
                    this.permissionSubcontrol.findIndex(
                      (x) =>
                        x.title.trim() == "SubMenu.DrugRouteofAdministration"
                    );
                  var AllergyCategory = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.AllergyCategory"
                  );
                  var DignosisStage = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.DignosisStage"
                  );
                  var Severity = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.Severity"
                  );
                  var StorageCondition = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.StorageCondition"
                  );
                  var NotificationConfiguration =
                    this.permissionSubcontrol.findIndex(
                      (x) =>
                        x.title.trim() == "SubMenu.NotificationConfiguration"
                    );
                  var PasswordSetting = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.PasswordSetting"
                  );
                  var ServiceGroups = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.ServiceGroups"
                  );
                  var SectionMaster = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.SectionMaster"
                  );
                  var PatientPrefix = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.PatientPrefix"
                  );
                  var DailySummary = this.permissionSubcontrol.findIndex(
                    (x) => x.title.trim() == "SubMenu.DailySummary"
                  );
                  //var NotificationChannelSetting = this.permissionSubcontrol.findIndex(x => x.title.trim() == 'SubMenu.NotificationChannelSetting');

                  if(indexProviderSetting >= 0) {
                    this.permissionSubcontrol.splice(indexProviderSetting, 1);
                  }
                  if(indexTemplateSetting >= 0) {
                    this.permissionSubcontrol.splice(indexTemplateSetting, 1);
                  }
                  if(indexVideoConsultationSetting >= 0) {
                    this.permissionSubcontrol.splice(
                      indexVideoConsultationSetting,
                      1
                    );
                  }
                  if(DrugForm >= 0) {
                    this.permissionSubcontrol.splice(DrugForm, 1);
                  }
                  if(Religion >= 0) {
                    this.permissionSubcontrol.splice(Religion, 1);
                  }
                  if(Country >= 0) {
                    this.permissionSubcontrol.splice(Country, 1);
                  }
                  if(Nationality >= 0) {
                    this.permissionSubcontrol.splice(Nationality, 1);
                  }
                  if(District >= 0) {
                    this.permissionSubcontrol.splice(District, 1);
                  }
                  if(State >= 0) {
                    this.permissionSubcontrol.splice(State, 1);
                  }
                  if(EmployeeDesignation >= 0) {
                    this.permissionSubcontrol.splice(EmployeeDesignation, 1);
                  }
                  if(EmployeeType >= 0) {
                    this.permissionSubcontrol.splice(EmployeeType, 1);
                  }
                  if(UOM >= 0) {
                    this.permissionSubcontrol.splice(UOM, 1);
                  }
                  if(DrugClass >= 0) {
                    this.permissionSubcontrol.splice(DrugClass, 1);
                  }
                  if(DrugRouteofAdministration >= 0) {
                    this.permissionSubcontrol.splice(
                      DrugRouteofAdministration,
                      1
                    );
                  }

                  if(IdentificationTypes >= 0) {
                    this.permissionSubcontrol.splice(IdentificationTypes, 1);
                  }
                  if(MandatoryInformation >= 0) {
                    this.permissionSubcontrol.splice(MandatoryInformation, 1);
                  }

                  if(Occupations >= 0) {
                    this.permissionSubcontrol.splice(Occupations, 1);
                  }
                  if(Terminologies >= 0) {
                    this.permissionSubcontrol.splice(Terminologies, 1);
                  }
                  if(Relationship >= 0) {
                    this.permissionSubcontrol.splice(Relationship, 1);
                  }

                  if(AllergyCategory >= 0) {
                    this.permissionSubcontrol.splice(AllergyCategory, 1);
                  }
                  if(DignosisStage >= 0) {
                    this.permissionSubcontrol.splice(DignosisStage, 1);
                  }
                  if(Severity >= 0) {
                    this.permissionSubcontrol.splice(Severity, 1);
                  }
                  if(StorageCondition >= 0) {
                    this.permissionSubcontrol.splice(StorageCondition, 1);
                  }

                  if(NotificationConfiguration >= 0) {
                    this.permissionSubcontrol.splice(
                      NotificationConfiguration,
                      1
                    );
                  }
                  if(PasswordSetting >= 0) {
                    this.permissionSubcontrol.splice(PasswordSetting, 1);
                  }
                  if(ServiceGroups >= 0) {
                    this.permissionSubcontrol.splice(ServiceGroups, 1);
                  }
                  if(SectionMaster >= 0) {
                    this.permissionSubcontrol.splice(SectionMaster, 1);
                  }
                  if(PatientPrefix >= 0) {
                    this.permissionSubcontrol.splice(PatientPrefix, 1);
                  }
                  if(DailySummary >= 0) {
                    this.permissionSubcontrol.splice(DailySummary, 1);
                  }

                  // if(NotificationChannelSetting >= 0) {
                  //   this.permissionSubcontrol.splice(NotificationChannelSetting, 1);
                  // }
                }
              }
            });
          });
          if(this.permissionSubcontrol.length > 0) {
            menu.Subcontrol = this.permissionSubcontrol;
            this.permissionMenu.push(menu);
            var Tenantid = this.commonMethod.getTokenValue("TenantId");
            if(Tenantid != "00000000-0000-0000-0000-000000000000") {
              var LabIntegration = this.permissionMenu.findIndex(
                (x) => x.title.trim() == "SubMenu.LabIntegration"
              );
              if(LabIntegration >= 0) {
                this.permissionMenu.splice(LabIntegration, 1);
              }

              if(labConfig == "BASIC") {
                var LabDashboard = this.permissionMenu.findIndex(
                  (x) => x.title.trim() == "Menu.LabDashboard"
                );
                if(LabDashboard >= 0) {
                  this.permissionMenu.splice(LabDashboard, 1);
                }
              }
            }
          }
        }
      });
    }
  }
  // @select('config') public config$: Observable<any>;

  ngOnInit() { }

  routerLinkClick(title, menuTitle) {
    console.log("accordian title>>>>>>>>>>>>>>", title);

    //this.globals.toggleSidebar = true;
    //this.globals.sidebarHover = false;
    // this.appSidebar.sidebarHoverOut();
    var menuVisible = document.getElementById("menuVisible");
    menuVisible.style.display = "none";
    setTimeout(() => {
      menuVisible.style.display = "block";
    }, 3);

    // var testing = document.getElementsByTagName("BODY")[0];
    // var tmp1 = document.elementFromPoint(event.clientX, event.clientY);
    // var tmp = testing.setPointerCapture(event.clientX + 200);
    // event.cursor.style.left = (event.clientX + x) + "px";
    // event.cursor.style.top = (event.clienty + y) + "px";
    // window.addEventListener("mousemove", function (e) {
    //   // Gets the x,y position of the mouse cursor
    //   var x = e.clientX;
    //   var y = e.clientY;
    //   // sets the image cursor to new relative position
    //   // tes.style.left = (0 + x) + "px";
    //   // tes.style.top = (0 + y) + "px";
    //   // tes.style.visibility = "hidden";
    // });
    // document.body.style.left = (0 + 540) + "px";
    // document.body.style.top = (0 + 540) + "px";
    //window.setCursor();
    // var testcur = document.getElementById("testcur");
    // var testCursor = document.getElementById("hiddenMenu");
    // testCursor.style.visibility = "hidden";
    //testcur.style.visibility="hidden";
    // var childmenuhidden = document.getElementById("childmenuhidden");
    // childmenuhidden.style.visibility = "hidden";
    // var childhidden = document.getElementById("testCursor");
    // childhidden.style.visibility = "hidden";
    // var submenuhidden = document.getElementById("submenuhidden");
    // submenuhidden.style.display = "none";
    //this.globals.toggleSidebarMobile = false;
    // const classlist = document.getElementById('sidebarTest');
    // if(classlist) {
    //   classlist.classList.remove('closed-sidebar-open');
    //   //classlist.classList.add('vsdisabled');
    // }

    // if (this.translationService.translate(menuTitle) == this.translationService.translate("SubMenu.Masters"))
    //   localStorage.setItem('pageHeader', this.translationService.translate(title) + ' ' + this.translationService.translate("SubMenu.Master"));
    // else
    localStorage.setItem(
      "pageHeader",
      this.translationService.translate(title)
    );
    // this.globals.pageHeader = localStorage.getItem('pageHeader');
    // this.globals.moduleIcon = localStorage.getItem('moduleIcon');
  }

  setTitle(title) {
    var data = title;
  }
}
