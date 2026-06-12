import { Component, OnInit, ViewChild } from "@angular/core";

import { ActivatedRoute, Router } from "@angular/router";
import { MatAccordion, MatExpansionPanel } from "@angular/material/expansion";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
} from "pck-general-components";
import { SharedService } from "../../../../../services/shared.service";
import { ReportService } from "../../../../../services/report-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../../../utilities/swal-loader-utility";

@Component({
  selector: "cpoe-report-overview",
  templateUrl: "./report-overview.component.html",
  styleUrls: ["./report-overview.component.scss"],
})
export class ReportOverviewComponent implements OnInit {
  @ViewChild("accordion") accordion: MatAccordion;
  patientId: string = "";
  appointmentId: string = "";
  visitTypeId: string = "";
  templateId: string = "";
  reportGroups: any[] = [];
  selectedReport: any = null;
  selectedGroup: any = null;
  isFullscreen: boolean = false;
  facilityId: any;
  isLoading: boolean = false;

  familyMembersData = [];

  medicalHistoryData = {
    hospital: "-",
    allergies: "-",
    splenectomy: "-",
    diagnosis: "-",
    chelationStarted: "-",
    thalassemiaDiagnosisYear: "-",
  };

  showXAxis: boolean = true;
  showYAxis: boolean = true;
  gradient: boolean = true;
  showLegend: boolean = true;
  showXAxisLabel: boolean = true;
  showYAxisLabel: boolean = true;
  legendTitle: string = "Years";
  barPadding: number = 20;
  groupPadding: number = 16;
  maxBarWidth: number = 30;

  chartColorScheme = {
    domain: ["#1E90FF", "#EA728A", "#FEB019", "#FF4560", "#775DD0"],
  };
  selectedPatientData: any = {};
  patientPhoto: string = null;
  patientVitals: any[] = [];
  transfusionDetails: any[] = [];
  combinedVitalsTransfusionTable: any[] = [];

  hemoglobinChartData: any[] = [];
  chartView: any[] = [400, 300];

  constructor(
    private sharedService: SharedService,
    private commonMethod: CommonMethod,
    private route: ActivatedRoute,
    private router: Router,
    private reportService: ReportService
  ) {
    this.initializeChartData();
  }

  private initializeChartData() {
    this.hemoglobinChartData = [];
  }

  reportTypeData: any[] = [];
  filter = new Filter();

  async ngOnInit() {
    await this.initializeReports();

    this.route.queryParams.subscribe((params) => {
      this.patientId = params["patientId"] || "";
      this.appointmentId = params["appointmentId"] || "";
      this.visitTypeId = params["visitTypeId"] || "";
      this.templateId = params["templateId"] || "";

      if (this.patientId) {
        this.loadPatientData();
        this.createCombinedTable();
      }
    });
  }

  async initializeReports() {
    if (!this.reportGroups || this.reportGroups.length === 0) {
      await this.loadSystemSettings();
      await this.loadEnumData();
    }
  }

  formatXAxisTick = (value: any) => {
    return value;
  };

  formatYAxisTick = (value: any) => {
    return value + " g/dL";
  };

  private async loadPatientData() {
    try {
      const patientData = await this.sharedService.getPatientregistration(
        this.patientId
      );
      if (patientData) {
        const firstName = patientData?.patregi?.firstName || "";
        const lastName = patientData?.patregi?.lastName || "";
        const fullName = (firstName + " " + lastName).trim();
        const contactDetail = patientData?.patientContactDetail;

        let photoPath = null;
        if (patientData?.patientPhotographDetail) {
          photoPath =
            patientData.patientPhotographDetail.imagePath ||
            patientData.patientPhotographDetail.imgbase64 ||
            null;
        }

        this.selectedPatientData = {
          name: fullName,
          age:
            this.calculateAge(patientData?.patregi?.dob || patientData.dob) ||
            "-",
          gender: patientData?.patregi?.gender || patientData.gender || "-",
          religion: patientData?.patregi?.religion || "-",
          height: patientData?.patregi?.height || "-",
          weight: patientData?.patregi?.weight || "-",
          bloodGroup: patientData?.patregi?.bloodGroup || "-",
          phone: contactDetail?.mobileNo || "-",
          email: contactDetail?.emailId || "-",
          parentsContact:
            patientData?.patientEmergencyContactDetails?.mobileNo || "-",
          address: "-",
          photo: photoPath,
        };

        this.patientPhoto = photoPath;

        if (contactDetail) {
          this.selectedPatientData.address = contactDetail.address1 || "-";
        }
      }
    } catch (error) {
      console.error("Error loading patient data:", error);
    }
  }

  private calculateAge(dob: string): string {
    if (!dob) return "-";
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age + " Years";
  }

  getPatientPhoto(): string {
    const photo = this.patientPhoto || this.selectedPatientData?.photo;
    if (!photo) return null;

    if (photo && !photo.includes("data:image")) {
      return photo;
    }

    if (photo && photo.includes("base64,")) {
      return photo.split("base64,")[1];
    }

    return photo;
  }

  getDefaultAvatarPath(): string {
    return "assets/images/avatars/man-shape.png";
  }

  goBack() {
    this.router.navigate(["/cpoe/soapnote-list"]);
  }

  selectReport(report: any) {
    this.selectedReport = report;
  }

  selectGroup(group: any) {
    this.selectedGroup = group;
    this.selectedReport = null;

    if (group.name === "All") {
      this.getAllReportGroups("");
    } else {
      this.getAllReportGroups(this.selectedGroup?.id || "");
    }
  }

  async getAllReportGroups(groupId: string) {
    if (!this.facilityId) {
      await this.loadSystemSettings();
    }

    try {
      const response = await this.sharedService.getByIdReportGroups(
        new Filter(),
        groupId,
        "SoapnotesList",
        this.facilityId
      );

      let apiGroups = response.body || response;

      if (apiGroups && apiGroups.data) {
        apiGroups = apiGroups.data;
      }
    } catch (error) {}
  }

  closeOtherPanels(openedPanel: MatExpansionPanel) {
    if (this.accordion && this.accordion._headers) {
      this.accordion._headers.forEach((header) => {
        if (header.panel !== openedPanel) {
          header.panel.close();
        }
      });
    }
  }

  exportReport() {
    if (
      this.selectedReport &&
      this.selectedReport.reportName === "Patient Report"
    ) {
      this.downloadPDF();
    }
  }

  private downloadPDF() {
    const photoData = this.getPatientPhoto();
    const patientDataCopy = JSON.parse(
      JSON.stringify(this.selectedPatientData)
    );
    const familyDataCopy = JSON.parse(JSON.stringify(this.familyMembersData));
    const vitalsDataCopy = JSON.parse(
      JSON.stringify(this.combinedVitalsTransfusionTable)
    );
    const medicalDataCopy = JSON.parse(JSON.stringify(this.medicalHistoryData));
    const chartHTML = this.generateChartHTML();

    const printWindow = window.open("", "_blank");

    const familyRows = familyDataCopy
      .map(
        (member) =>
          "<tr><td>" +
          member.name +
          "</td><td>" +
          member.relationship +
          "</td><td>" +
          member.occupation +
          "</td></tr>"
      )
      .join("");

    const vitalsRows = vitalsDataCopy
      .map(
        (record, index) =>
          "<tr><td>" +
          (index + 1) +
          "</td><td>" +
          record.noOfTransfusion +
          "</td><td>" +
          record.date +
          "</td><td>" +
          record.bp +
          "</td><td>" +
          record.speed +
          "</td><td>" +
          record.pulse +
          "</td><td>" +
          record.height +
          "</td><td>" +
          record.weight +
          "</td><td>" +
          record.unit +
          "</td><td>" +
          record.bloodComponent +
          "</td><td>" +
          record.hb +
          "</td><td>" +
          record.filter +
          "</td><td>" +
          record.irrData +
          "</td><td>" +
          record.nextBTDate +
          "</td><td>" +
          record.bloodBank +
          "</td><td>" +
          record.noOfPricks +
          "</td><td>" +
          record.timeTaken +
          "</td><td>" +
          record.remark +
          "</td></tr>"
      )
      .join("");

    const photoHTML = photoData
      ? '<img src="data:image/jpeg;base64,' +
        photoData +
        '" style="width: 100px; height: 100px; object-fit: contain; border: 1px solid #ccc; display: block; margin: 0 auto;" alt="Patient Photo">'
      : '<div style="width: 100px; height: 100px; border: 1px solid #ccc; background-color: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #666; margin: 0 auto;">No Photo</div>';

    const htmlContent =
      "<html><head><title>" +
      patientDataCopy.name +
      " Report Summary</title>" +
      "<style>" +
      "body { font-family: Arial, sans-serif; margin: 20px; background: white; }" +
      ".row { display: flex; gap: 20px; margin-bottom: 20px; }" +
      ".col { flex: 1; }" +
      ".col-photo { flex: 0 0 180px; }" +
      ".info-box { border: 1px solid #ccc; }" +
      ".header { background-color: #d1d5db; padding: 8px; text-align: center; font-weight: bold; margin: 0; }" +
      ".content { padding: 15px; }" +
      ".field { margin-bottom: 8px; }" +
      ".photo-box { text-align: center; padding: 10px; }" +
      ".table { width: 100%; border-collapse: collapse; margin-top: 20px; }" +
      ".table th, .table td { border: 1px solid #ddd; padding: 8px; text-align: left; }" +
      ".table th { background-color: #f2f2f2; font-weight: bold; }" +
      ".vitals-table { font-size: 10px; }" +
      ".vitals-table th, .vitals-table td { padding: 4px 6px; white-space: nowrap; }" +
      "h4 { text-align: center; margin-bottom: 20px; }" +
      "h6 { margin-top: 20px; }" +
      "@media print { .vitals-table { font-size: 9.5px; } .vitals-table th, .vitals-table td { padding: 3px 4px; } }" +
      "</style></head><body>" +
      "<h4>" +
      patientDataCopy.name +
      " Report Summary</h4>" +
      '<div class="row">' +
      '<div class="col"><div class="info-box"><h6 class="header">Patient Details</h6><div class="content">' +
      '<div class="field"><strong>Patient Name:</strong> ' +
      patientDataCopy.name +
      "</div>" +
      '<div class="field"><strong>Age:</strong> ' +
      patientDataCopy.age +
      "</div>" +
      '<div class="field"><strong>Gender:</strong> ' +
      patientDataCopy.gender +
      "</div>" +
      '<div class="field"><strong>Religion:</strong> ' +
      patientDataCopy.religion +
      "</div>" +
      '<div class="field"><strong>Height:</strong> ' +
      patientDataCopy.height +
      "</div>" +
      '<div class="field"><strong>Weight:</strong> ' +
      patientDataCopy.weight +
      "</div>" +
      '<div class="field"><strong>Blood Group:</strong> ' +
      patientDataCopy.bloodGroup +
      "</div>" +
      '<div class="field"><strong>Patient Contact:</strong> ' +
      patientDataCopy.phone +
      "</div>" +
      '<div class="field"><strong>Patient Email:</strong> ' +
      patientDataCopy.email +
      "</div>" +
      '<div class="field"><strong>Parent\'s Contact No:</strong> ' +
      patientDataCopy.parentsContact +
      "</div>" +
      '<div class="field"><strong>Address:</strong> ' +
      patientDataCopy.address +
      "</div>" +
      "</div></div></div>" +
      '<div class="col"><div class="info-box"><h6 class="header">Medical History</h6><div class="content">' +
      '<div class="field"><strong>Hospital:</strong> ' +
      medicalDataCopy.hospital +
      "</div>" +
      '<div class="field"><strong>Any Other aliments other than Thalassemia:</strong> ' +
      medicalDataCopy.allergies +
      "</div>" +
      '<div class="field"><strong>Splenectomy:</strong> ' +
      medicalDataCopy.splenectomy +
      "</div>" +
      '<div class="field"><strong>Consulting Doctor:</strong> ' +
      medicalDataCopy.diagnosis +
      "</div>" +
      '<div class="field"><strong>Chelation Started:</strong> ' +
      medicalDataCopy.chelationStarted +
      "</div>" +
      '<div class="field"><strong>Thalassemia diagnosis Year:</strong> ' +
      medicalDataCopy.thalassemiaDiagnosisYear +
      "</div>" +
      "</div></div></div>" +
      '<div class="col-photo"><div class="info-box"><h6 class="header">Photograph</h6><div class="content photo-box">' +
      photoHTML +
      "</div></div></div>" +
      "</div>" +
      "<h6>Family Member Details</h6>" +
      '<table class="table"><thead><tr><th>Name</th><th>Relationship</th><th>Occupation</th></tr></thead><tbody>' +
      (familyRows ||
        '<tr><td colspan="3" style="text-align: center; color: #666;">No records found</td></tr>') +
      "</tbody></table>" +
      "<h6>Patient Vitals and Transfusion Details</h6>" +
      '<table class="table vitals-table"><thead><tr><th>Sr.No</th><th>No of Transfusion</th><th>Date</th><th>BP</th><th>Spo2</th><th>F</th><th>HT</th><th>WT</th><th>Unit</th><th>Blood Component</th><th>HB</th><th>Filter</th><th>INJ.LASIX</th><th>Next BT Date</th><th>Blood Bank</th><th>No of Pricks</th><th>Time Taken</th><th>Remark</th></tr></thead><tbody>' +
      (vitalsRows ||
        '<tr><td colspan="18" style="text-align: center; color: #666;">No data available</td></tr>') +
      "</tbody></table>" +
      chartHTML +
      "</body></html>";

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.print();
    printWindow.close();
  }

  toggleFullscreen() {
    this.isFullscreen = !this.isFullscreen;
    if (this.isFullscreen) {
      document.body.style.overflow = "hidden";
      document.body.classList.add("fullscreen-mode");
    } else {
      document.body.style.overflow = "auto";
      document.body.classList.remove("fullscreen-mode");
    }
  }

  getCurrentDate(): string {
    return new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  private async loadSystemSettings() {
    let userId = this.commonMethod.getTokenValue("UserId");
    try {
      await this.sharedService.getSystemSetting(userId).then((response) => {
        if (response) {
          this.facilityId = response.facilityId;
        }
      });
    } catch (error) {}
  }

  private async loadEnumData() {
    if (!this.facilityId) {
      await this.loadSystemSettings();
    }

    try {
      const response = await this.sharedService.getByIdReportGroups(
        this.filter,
        "",
        "Patient Soap Notes",
        this.facilityId
      );
      const displayNameMap = {
        MYREPORT: "My Report",
        STANDARD: "Standard",
      };

      const groupedReports = {};
      if (Array.isArray(response)) {
        response.forEach((report) => {
          const reportType = report.reportType;
          if (!groupedReports[reportType]) {
            groupedReports[reportType] = {
              id: reportType,
              displayName: displayNameMap[reportType] || reportType,
              reports: [],
            };
          }
          groupedReports[reportType].reports.push(report);
        });
      }

      this.reportGroups = [
        {
          id: "ALL",
          displayName: "All",
          reports: response || [],
        },
        ...Object.values(groupedReports),
      ];
    } catch (error) {}
  }

  private async createCombinedTable() {
    this.isLoading = true;

    Swal.fire({
      title: "Loading...",
      text: "Please wait while we load the vitals data",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      const response = await this.reportService.getPatientVitalsTransfusion(
        this.patientId,
        this.visitTypeId,
        this.templateId
      );

      const dataArray = Array.isArray(response)
        ? response
        : response?.body || [];

      if (dataArray && Array.isArray(dataArray) && dataArray.length > 0) {
        this.extractFamilyMembersData(dataArray);

        dataArray.forEach((visit) => {
          this.extractMedicalHistoryData(visit);
        });

        const vitalsTableData = dataArray.map((visit) => {
          const vitalsData = {};

          visit.portletDetails?.forEach((portlet) => {
            if (portlet.dynemicPortletValue) {
              const values = JSON.parse(portlet.dynemicPortletValue);
              values.forEach((item) => {
                const answer = Array.isArray(item.answer)
                  ? item.answer.join(", ")
                  : item.answer;
                switch (item.question) {
                  case "49e40b25-af0a-4c0b-8cfb-aacef8b4f0c0":
                    vitalsData["bp"] = answer;
                    break;
                  case "67d4d1e9-77a4-4989-a03c-4e6b37d64625":
                    vitalsData["speed"] = answer;
                    break;
                  case "7c3a0c9a-1b93-475a-add1-b9c60e59ae4d":
                    vitalsData["pulse"] = answer;
                    break;
                  case "7f60e20f-9ae5-4fb3-bada-bc6ed2ff7ad4":
                    vitalsData["weight"] = answer;
                    break;
                  case "7e4c3f17-5996-4935-a356-a856f785511b":
                    vitalsData["hb"] = answer;
                    break;
                  case "690e507a-80f0-4429-896c-bd479a82e96f":
                    vitalsData["bloodComponent"] = answer;
                    break;
                  case "87018b77-0fe0-4e96-9331-13460bbb2283":
                    vitalsData["unit"] = answer;
                    break;
                  case "d255e2f4-931b-407d-8eed-c9af08700760":
                    vitalsData["filter"] = answer;
                    break;
                  case "213be1a6-410a-4849-8bf8-89d87aca1e96":
                    vitalsData["irrData"] = answer;
                    break;
                  case "33199867-bb1c-4781-95f7-23b67152a66b":
                    vitalsData["bloodBank"] = answer;
                    break;
                  case "456d9410-6fd0-4669-b10a-f94e7e14ee3d":
                    vitalsData["noOfPricks"] = answer;
                    break;
                  case "8a977dfb-faa1-453a-a7a1-7f439bfa5a13":
                    vitalsData["timeTaken"] = answer;
                    break;
                }
              });
            }
          });

          const formatDate = (dateStr: string) => {
            if (!dateStr) return "-";
            const date = new Date(dateStr);
            const day = date.getDate().toString().padStart(2, "0");
            const month = (date.getMonth() + 1).toString().padStart(2, "0");
            const year = date.getFullYear();
            return day + "-" + month + "-" + year;
          };

          return {
            noOfTransfusion: vitalsData["noOfTransfusion"] || "1",
            date: formatDate(vitalsData["date"] || visit.soapNotesDate),
            bp: vitalsData["bp"] || "-",
            speed: vitalsData["speed"] || "-",
            pulse: vitalsData["pulse"] || "-",
            height: vitalsData["height"] || "-",
            weight: vitalsData["weight"] || "-",
            unit: vitalsData["unit"] || "1",
            bloodComponent: vitalsData["bloodComponent"] || "RCC",
            hb: vitalsData["hb"] || "-",
            filter: vitalsData["filter"] || "Single",
            irrData: vitalsData["irrData"] || "1",
            nextBTDate: vitalsData["nextBTDate"] || "-",
            bloodBank: vitalsData["bloodBank"] || "-",
            noOfPricks: vitalsData["noOfPricks"] || "1",
            timeTaken: vitalsData["timeTaken"] || "-",
            transfusionTime: vitalsData["timeTaken"] || "-",
            remark: vitalsData["remark"] || "-",
          };
        });

        const uniqueVitalsData = [];
        const seenDates = new Set();

        vitalsTableData.forEach((record) => {
          if (!seenDates.has(record.date)) {
            seenDates.add(record.date);
            uniqueVitalsData.push(record);
          }
        });

        this.combinedVitalsTransfusionTable = uniqueVitalsData;
        this.generateHemoglobinChartData();
      } else {
        this.combinedVitalsTransfusionTable = [];
      }
    } catch (error) {
      this.combinedVitalsTransfusionTable = [];
    } finally {
      this.isLoading = false;
      SwalLoaderUtility.hideLoader();
    }
  }

  getEnumDisplayValue(enumArray: any[], value: string): string {
    const enumItem = enumArray.find(
      (item) => item.id === value || item.name === value
    );
    const result = enumItem?.displayName || enumItem?.name || value || "-";
    return result;
  }

  private extractFamilyMembersData(visits: any[]) {
    const familyMembers = [];
    const processedEntries = new Set();

    visits.forEach((visit) => {
      if (visit) {
        visit.portletDetails?.forEach((portlet) => {
          if (portlet.dynemicPortletValue) {
            const values = JSON.parse(portlet.dynemicPortletValue);
            let occupationValue = "-";

            /*  values.forEach((item) => {
              if (item.question === "d255e2f4-931b-407d-8eed-c9af08700760" && item.sentenceToAppears) {
                const checked = item.sentenceToAppears.find(s => s.checked);
                if (checked) occupationValue = checked.answerOrResponse;
              }
            }); */

            values.forEach((item) => {
              if (item.question === "85066756-a81c-4285-80fa-7da85a1bf7b1") {
                if (Array.isArray(item.answer) && item.answer.length >= 3) {
                  const [name, relationship, occupation] = item.answer;
                  const entryKey = name + "-" + relationship + "-" + occupation;

                  if (name && name.trim() && !processedEntries.has(entryKey)) {
                    familyMembers.push({
                      name: name.trim(),
                      relationship: relationship || "-",
                      occupation: occupation || occupationValue || "-",
                    });
                    processedEntries.add(entryKey);
                  }
                }
              }
            });
          }
        });
      }
    });

    if (familyMembers.length > 0) {
      this.familyMembersData = familyMembers;
    }
  }

  private extractMedicalHistoryData(visit: any) {
    if (!visit?.portletDetails) return;

    visit.portletDetails.forEach((portlet) => {
      if (!portlet.dynemicPortletValue) return;

      const values = JSON.parse(portlet.dynemicPortletValue);
      values.forEach((item) => {
        const answer = Array.isArray(item.answer)
          ? item.answer.join(", ")
          : item.answer;
        if (!answer) return;

        switch (item.question) {
          case "8c639018-d0c9-42c1-b7e4-97f31dfdf8d5":
            this.medicalHistoryData.hospital = answer;
            break;
          case "72f6d554-9a84-4882-bb91-5107ecae6081":
            this.medicalHistoryData.allergies = answer;
            break;
          case "4c647d0c-e942-408b-b5f5-8583c23f456c":
            this.medicalHistoryData.splenectomy = answer;
            break;
          case "373dc0e4-a0d7-4848-828f-99d3d0abf901":
            this.medicalHistoryData.diagnosis = answer;
            break;
          case "c2628ef0-c374-477d-bee2-ade324915c19":
            this.medicalHistoryData.chelationStarted = answer;
            break;
          case "be01d126-588d-483d-9011-7c3bd79e3f4c":
            this.medicalHistoryData.thalassemiaDiagnosisYear = answer;
            break;
        }
      });
    });
  }

  private generateHemoglobinChartData() {
    if (
      !this.combinedVitalsTransfusionTable ||
      this.combinedVitalsTransfusionTable.length === 0
    ) {
      this.hemoglobinChartData = [];
      return;
    }

    const chartData = [];

    this.combinedVitalsTransfusionTable
      .filter(
        (record) =>
          record.hb && record.hb !== "-" && record.date && record.date !== "-"
      )
      .forEach((record) => {
        const hbValue = parseFloat(record.hb) || 0;
        if (hbValue > 0) {
          chartData.push({
            name: record.date,
            value: hbValue,
          });
        }
      });

    this.hemoglobinChartData = [
      {
        name: "Hemoglobin Levels",
        series: chartData,
      },
    ];
  }

  private generateChartHTML(): string {
    if (
      !this.hemoglobinChartData ||
      this.hemoglobinChartData.length === 0 ||
      !this.hemoglobinChartData[0].series.length
    ) {
      return '<div style="padding: 20px;"><p>No hemoglobin data available</p></div>';
    }

    const series = this.hemoglobinChartData[0].series;
    const maxValue = Math.ceil(Math.max(...series.map((item) => item.value)));
    const colors = ["#3B8FD8", "#F48FB1", "#FFB74D", "#FF8A80"];
    const chartHeight = 200;
    const chartWidth = 450;
    const barWidth = 50;
    const leftMargin = 40;
    const barSpacing = (chartWidth - leftMargin - 40) / series.length;

    let svg =
      '<svg width="' +
      chartWidth +
      '" height="' +
      (chartHeight + 40) +
      '" xmlns="http://www.w3.org/2000/svg">';

    const step = maxValue > 10 ? Math.ceil(maxValue / 5) : 2;
    for (let i = 0; i <= maxValue; i += step) {
      const y = chartHeight - (i / maxValue) * chartHeight;
      svg +=
        '<text x="' +
        (leftMargin - 5) +
        '" y="' +
        (y + 4) +
        '" font-size="10" fill="#666" text-anchor="end">' +
        i +
        "</text>";
    }

    svg +=
      '<line x1="' +
      leftMargin +
      '" y1="0" x2="' +
      leftMargin +
      '" y2="' +
      chartHeight +
      '" stroke="#E0E0E0" stroke-width="2"/>';
    svg +=
      '<line x1="' +
      leftMargin +
      '" y1="' +
      chartHeight +
      '" x2="' +
      chartWidth +
      '" y2="' +
      chartHeight +
      '" stroke="#E0E0E0" stroke-width="2"/>';

    series.forEach((item, index) => {
      const barHeight = (item.value / maxValue) * chartHeight;
      const x = leftMargin + 20 + index * barSpacing;
      const y = chartHeight - barHeight;
      const color = colors[index % colors.length];

      svg +=
        '<defs><linearGradient id="grad' +
        index +
        '" x1="0%" y1="0%" x2="0%" y2="100%">';
      svg +=
        '<stop offset="0%" style="stop-color:' + color + ';stop-opacity:1" />';
      svg +=
        '<stop offset="100%" style="stop-color:' +
        color +
        ';stop-opacity:0.3" />';
      svg += "</linearGradient></defs>";
      svg +=
        '<rect x="' +
        x +
        '" y="' +
        y +
        '" width="' +
        barWidth +
        '" height="' +
        barHeight +
        '" fill="url(#grad' +
        index +
        ')" rx="4"/>';
    });

    svg +=
      '<text x="' +
      chartWidth / 2 +
      '" y="' +
      (chartHeight + 30) +
      '" font-size="11" fill="#666" text-anchor="middle">Hemoglobin Level...</text>';
    svg += "</svg>";

    return (
      '<div style="page-break-inside: avoid; padding: 20px; background: #F5F5F5;"><h6 style="margin: 0 0 15px 0; font-size: 14px; font-weight: 600;">Hemoglobin Level Graph</h6><div style="background: white; padding: 20px;">' +
      svg +
      "</div></div>"
    );
  }
}
