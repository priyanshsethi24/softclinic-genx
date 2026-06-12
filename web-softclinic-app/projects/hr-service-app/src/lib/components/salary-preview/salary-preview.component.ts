import { Component, OnInit } from "@angular/core";
import { PayScaletypeMasterService } from "../../services/pay-scaletype-master.service";
import { EmployeeSalaryModel } from "../../models/employee-salary-model";
import {
  ResourceTranslationService,
  CommonDropdownModel,
  MatSelectComponent,
  CommonMethod,
  Filter,
} from "pck-general-components";
import { PayScaleMasterSalaryCalculation } from "../../models/PayScaleMasterSalaryCalculation";
import { EmployeeService } from "../../services/employee-service";
import { EmployeeModel } from "../../models/employee-model";
import { EmployeeLeaveRequestService } from "../../services/employee-leave-request-service";
import { HolidayMasterService } from "../../services/holiday-master-service";
import * as html2pdf from "html2pdf.js";
import { EmployeeDesignationService } from "../../services/employee-designation-service";
import { SharedService } from "../../services/shared.service";
import { ActivatedRoute } from "@angular/router";
import { AttendanceModelService } from "../../services/attendance-form-service";
import { AttendanceModel } from "../../models/attendance-model";
import { EmployeeLeaveRequest } from "../../models/employee-leave-request";
import { HolidayMaster } from "../../models/holiday-master";
import { Router } from "@angular/router";
@Component({
  selector: "hr-salary-preview",
  templateUrl: "./salary-preview.component.html",
  styleUrls: ["./salary-preview.component.css"],
})
export class SalaryPreviewComponent implements OnInit {
  filter = new Filter();
  constructor(
    private PayScaletypeMasterService: PayScaletypeMasterService,
    private EmployeeService: EmployeeService,
    private EmployeeLeaveRequestService: EmployeeLeaveRequestService,
    private HolidayMasterService: HolidayMasterService,
    private EmployeeDesignationService: EmployeeDesignationService,
    private SharedService: SharedService,
    private route: ActivatedRoute,
    private attendanceService: AttendanceModelService,
    private router: Router,
  ) {}
  // earningsList = [
  //   { description: 'CTC + DA', monthlyRate: 44716.8, currentMonth: 44716.8, arrears: 0, total: 44716.8 },
  //   { description: 'HRA', monthlyRate: 123, currentMonth: 14905.6, arrears: 0, total: 14905.6 },
  //   // ... other earnings
  // ];

  // deductionsList = [
  //   { description: 'PT', total: 200 },
  //   // ... other deductions if needed
  // ];

  annualPackage = 0;
  monthlyPackage = this.annualPackage / 12;
  totalWorkingDays: number = 0;
  totalMonthDays: number = 0; // since no LOP or unpaid leave
  deductionsList = [
    { description: "PT", total: 200, isInitiallyVisible: true },
  ];

  earningsList = [];

  grossEarnings = 0;
  totalDeductions = 0;
  netSalary = 0;
  netSalaryInWords = "";
  item: EmployeeModel;
  dateRangeOptions = [
    { label: "Last Month", value: "last_month" },
    { label: "Last 3 Months", value: "last_3_months" },
    { label: "Last 6 Months", value: "last_6_months" },
    { label: "Last 1 Year", value: "last_1_year" },
  ];
  selectedRange = "";
  dateRange: { start: Date; end: Date } | null = null;
  paidLeaveCount: number = 0;
  unpaidLeaveCount: number = 0;
  holidayCount: number = 0;
  Month: string = "";
  Year: string = "";
  designation: string = "";
  bankName: string = "";
  isDownloadMode = false; // default for screen view
  employeeId: string;
  paidDays: number = 0;
  lopDays: Number = 0;
  workingDates: string[];
  holidayList: HolidayMaster[];
  attandaneList: AttendanceModel[];
  leaveList: EmployeeLeaveRequest[];
  lstPayScaleList: any[];
  async ngOnInit() {
    this.employeeId =
      (await this.route.snapshot.paramMap.get("employeeId")) || "";
    await this.onRangeChange("last_month");
    await this.calculateHolidays();
    this.item = await this.EmployeeService.getEmployee(this.employeeId);

    await this.calculateLeaves(this.employeeId);

    this.EmployeeDesignationService.fetchOdata("", "").then((response: any) => {
      this.designation = response.value
        .filter((x) => x.id === this.item.designation)
        .map((y) => y.name)[0];
    });

    this.SharedService.getBankData(this.filter, "").then((response: any) => {
      this.bankName = response.body
        .filter((x) => x.id === this.item.bankDetails.bankId)
        .map((y) => y.name)[0];
    });

    await this.GetAttendanceDataForMonth(this.employeeId);
    await this.calculateLOP();

    await this.calculateSalaryComponents(
      this.item.employeesalarydetail.length > 0
        ? this.item.employeesalarydetail[0].annual_salary
        : 0,
    );
    this.grossEarnings = this.earningsList.reduce(
      (sum, item) => sum + item.total,
      0,
    );
    this.totalDeductions = this.deductionsList.reduce(
      (sum, item) => sum + item.total,
      0,
    );
    this.netSalary = this.grossEarnings - this.totalDeductions;
    this.netSalaryInWords = numberToWords(this.netSalary);
  }

  calculateLOP(): void {
    const now = new Date();
    const currentYear = now.getFullYear();

    const fromDate = new Date(this.dateRange.start);
    const toDate = new Date(this.dateRange.end);

    // Edge case safety
    if (!fromDate || !toDate || fromDate > toDate) {
      this.lopDays = 0;
      return;
    }

    // Step 1: Collect working (non-weekend) days in the date range
    const workingDays: string[] = [];
    let date = new Date(fromDate);

    while (date <= toDate) {
      const dayOfWeek = date.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        workingDays.push(date.toLocaleDateString("en-CA"));
      }
      date.setDate(date.getDate() + 1);
    }

    // Step 2: Create a set of attended dates
    const attendedDates = new Set(
      (this.attandaneList || [])
        .filter((a) => a.punchDate)
        .map((a) => new Date(a.punchDate).toLocaleDateString("en-CA")),
    );

    // Step 3: Create a set of leave dates (excluding weekends)
    const leaveDates = new Set<string>();
    (this.leaveList || []).forEach((leave) => {
      const start = new Date(leave.leaveStartDate);
      const end = new Date(leave.leaveEndDate);

      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const day = d.getDay();
        if (day !== 0 && day !== 6) {
          leaveDates.add(new Date(d).toLocaleDateString("en-CA"));
        }
      }
    });

    // Step 4: Create a set of holiday dates
    const holidayDates = new Set(
      (this.holidayList || [])
        .filter((h) => h.status === "Active" && h.holidayDate)
        .map((h) => new Date(h.holidayDate).toLocaleDateString("en-CA")),
    );

    // Step 5: Count working days not covered by attendance, leave, or holidays
    const lopDays = workingDays.filter(
      (date) =>
        !attendedDates.has(date) &&
        !leaveDates.has(date) &&
        !holidayDates.has(date),
    );

    this.lopDays = lopDays.length;
  }

  async GetAttendanceDataForMonth(employeeId: string) {
    try {
      const response: any =
        await this.attendanceService.getAttedanceRecordsListByEmployeeId(
          employeeId,
        );
      const attendanceRecords = response.body;

      const now = new Date();
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

      const count = attendanceRecords.filter((record: any) => {
        if (!record.punchDate) return false;

        const punchDate = new Date(record.punchDate);
        return (
          record.isAbsent === false &&
          punchDate.getFullYear() === lastMonth.getFullYear() &&
          punchDate.getMonth() === lastMonth.getMonth()
        );
      }).length;

      this.attandaneList = attendanceRecords;

      const validRecords = this.filterValidAttendance(
        attendanceRecords,
        this.holidayList,
      );
      const date = this.dateRange.start;
      const month = date.getMonth(); // getMonth() returns 0–11, so add 1
      const year = date.getFullYear();
      var paidCount = 0;

      const filteredRecords = validRecords.filter((record) => {
        if (!record.punchDate) return false;

        const recordDate = new Date(record.punchDate);
        return (
          recordDate.getMonth() === month && recordDate.getFullYear() === year
        );
      });
      this.paidDays =
        filteredRecords.length + this.holidayCount + this.paidLeaveCount;
    } catch (error) {
      console.error("Failed to get attendance data:", error);
    }
  }

  filterValidAttendance(attendanceList: any[], holidayList: any[]): any[] {
    // Step 1: Convert holiday dates to a Set of ISO date strings
    const holidayDates = new Set(
      holidayList
        .filter((h) => h.status === "Active")
        .map((h) => new Date(h.holidayDate).toISOString().split("T")[0]),
    );

    // Step 2: Filter attendance records
    const filteredAttendance = attendanceList.filter((record) => {
      if (!record.punchDate) return false;

      const punchDate = new Date(record.punchDate);
      const dayOfWeek = punchDate.getDay(); // 0 = Sunday, 6 = Saturday
      const isoDate = punchDate.toISOString().split("T")[0];

      return (
        record.isAbsent === false &&
        dayOfWeek !== 0 && // Not Sunday
        dayOfWeek !== 6 && // Not Saturday
        !holidayDates.has(isoDate) // Not a holiday
      );
    });

    return filteredAttendance;
  }
  async calculateLeaves(employeeId) {
    var startDate, endDate;
    if (this.dateRange.start != null) {
      startDate = new Date(this.dateRange.start).toDateString();
    }
    if (this.dateRange.end != null) {
      endDate = new Date(this.dateRange.end).toDateString();
    }

    var newfilter = new Filter();
    newfilter.perPage = 1;
    newfilter.perPage = 1000;
    await this.EmployeeLeaveRequestService.getEmployeeLeaveRequest(
      newfilter,
      "",
      employeeId,
      "",
      "",
      startDate,
      endDate,
    ).then(async (response: any) => {
      var item = response.body;
      this.leaveList = response.body;
      if (item != null) {
        this.paidLeaveCount = item
          .filter((l) => l.leaveType && !l.leaveType.unpaidLeave)
          .reduce((sum, l) => sum + (l.totalDays || 0), 0);

        this.unpaidLeaveCount = item
          .filter((l) => l.leaveType && l.leaveType.unpaidLeave)
          .reduce((sum, l) => sum + (l.totalDays || 0), 0);
      }
    });
  }

  async calculateHolidays() {
    var newfilter = new Filter();
    newfilter.perPage = 1;
    newfilter.perPage = 1000;
    this.HolidayMasterService.getHolidayMaster(newfilter, "").then(
      (response: any) => {
        let startDate: Date | null = null;
        let endDate: Date | null = null;

        if (this.dateRange.start) {
          startDate = new Date(this.dateRange.start);
        }

        if (this.dateRange.end) {
          endDate = new Date(this.dateRange.end);
        }

        if (response.body != null) {
          // ✅ Filter and get count
          const holidaysInRange = response.body.filter((holiday) => {
            const holidayDate = new Date(holiday.holidayDate);
            return (
              (!startDate || holidayDate >= startDate) &&
              (!endDate || holidayDate <= endDate)
            );
          });
          this.holidayList = response.body;
          this.holidayCount = holidaysInRange.length;
        } else {
          this.holidayCount = 0;
          this.holidayList = [];
        }
      },
    );
  }

  async calculateSalaryComponents(annualCTC) {
    this.filter.page = 1;
    this.filter.perPage = 10000;
    const selectedId = "";
    let objectTempSalary;

    const monthlySalary = annualCTC / 12;
    const today = new Date();
    const currentYear = today.getFullYear(); // e.g., 2026
    const currentMonth = today.getMonth();

    const { workingDays, totalDays } = calculateWorkingDays(
      currentYear,
      currentMonth,
    );
    this.totalMonthDays = totalDays;
    this.totalWorkingDays = workingDays - this.holidayCount;
    console.log("un--paid--leave" + this.unpaidLeaveCount);
    const unpaidLeaveDays = this.unpaidLeaveCount;
    const totalPaidDays = this.paidDays; // e.g., 20
    const totalSalaryDays = workingDays; // e.g., 22
    const perDaySalary = monthlySalary / totalSalaryDays;
    const finalSalary = perDaySalary * totalPaidDays;

    const response: any =
      await this.PayScaletypeMasterService.getPayScaletypemaster(
        this.filter,
        selectedId,
      );
    this.lstPayScaleList = response.body;
    this.earningsList = response.body
      .filter((x) => x.payType !== "Subtract")
      .map((item) => ({
        id: item.id,
        pay_scale_type_master_id: item.id,
        description: item.payScaletype,
        calculation_type: item.formula,
        monthlyRate: this.onNameChange(
          item,
          "",
          monthlySalary,
          item.payType,
          "monthly",
        ),
        currentMonth: this.onNameChange(
          item,
          "",
          finalSalary,
          item.payType,
          "monthly",
        ),
        total: this.onNameChange(
          item,
          "",
          finalSalary,
          item.payType,
          "monthly",
        ),
        annual_salary: annualCTC,
      }))
      .sort((a, b) => parseFloat(b.monthlyRate) - parseFloat(a.monthlyRate));

    this.deductionsList = response.body
      .filter((x) => x.payType === "Subtract")
      .map((item) => ({
        id: item.id,
        pay_scale_type_master_id: item.salary,
        description: item.payScaletype,
        calculation_type: item.formula,
        monthlyRate: this.onNameChange(
          item,
          "",
          monthlySalary,
          item.payType,
          "monthly",
        ),
        currentMonth: this.onNameChange(
          item,
          "",
          finalSalary,
          item.payType,
          "monthly",
        ),
        total: this.onNameChange(
          item,
          "",
          finalSalary,
          item.payType,
          "monthly",
        ),
        annual_salary: annualCTC,
      }))
      .sort((a, b) => parseFloat(b.monthlyRate) - parseFloat(a.monthlyRate));

    this.deductionsList.forEach((deduction) => {
      deduction.isInitiallyVisible = deduction.total != null; // or check other condition
    });
    // const basicDA = this.monthlyPackage * 0.45;
    // const hra = this.monthlyPackage * 0.30;
    // const uniformAllowance = 1000;
    // const internetAllowance = 1000;
    // const childrenEducationAllowance = 200;
    // const fuelAllowance = 200;

    // // Calculate special allowance as remaining amount
    // const fixedAllowances = uniformAllowance + internetAllowance + childrenEducationAllowance + fuelAllowance;
    // const specialAllowance = this.monthlyPackage - (basicDA + hra + fixedAllowances);

    // // Pro-rate for current month based on working days (full attendance here)
    // const proRateFactor = this.totalWorkingDays / this.totalMonthDays;

    // this.earningsList = [
    //   { description: 'CTC + DA', monthlyRate: basicDA, currentMonth: basicDA * proRateFactor, arrears: 0, total: basicDA * proRateFactor },
    //   { description: 'HRA', monthlyRate: hra, currentMonth: hra * proRateFactor, arrears: 0, total: hra * proRateFactor },
    //   { description: 'Uniform Allowance', monthlyRate: uniformAllowance, currentMonth: uniformAllowance * proRateFactor, arrears: 0, total: uniformAllowance * proRateFactor },
    //   { description: 'Internet Allowance', monthlyRate: internetAllowance, currentMonth: internetAllowance * proRateFactor, arrears: 0, total: internetAllowance * proRateFactor },
    //   { description: 'Children Education Allowance', monthlyRate: childrenEducationAllowance, currentMonth: childrenEducationAllowance * proRateFactor, arrears: 0, total: childrenEducationAllowance * proRateFactor },
    //   { description: 'Fuel Allowance', monthlyRate: fuelAllowance, currentMonth: fuelAllowance * proRateFactor, arrears: 0, total: fuelAllowance * proRateFactor },
    //   { description: 'Special Allowance', monthlyRate: specialAllowance, currentMonth: specialAllowance * proRateFactor, arrears: 0, total: specialAllowance * proRateFactor }
    // ];
  }
  onNameChange(
    row: PayScaleMasterSalaryCalculation,
    selectedName: string,
    annualCTC: number,
    payType,
    duration: string,
  ) {
    row.payScaleName = selectedName;
    const matched = row;
    if (matched) {
      if (row.formula != undefined && matched.formula != undefined) {
        const components = row.formula
          .split(/([+\-*%/^])/)
          .map((s) => s.trim());
        console.log(components);

        if (components.some((x) => x.includes("(") && x.includes(")"))) {
          console.log(
            "This is not a normal formula , i has code with operator and number",
          );
          return this.calculateFormulaWithCodes(
            components,
            row,
            annualCTC,
            payType,
          );
        } else {
          if (duration == "annually") {
            if (components.length === 1) {
              const value = Number(components[0]);
              if (!isNaN(value)) {
                components.length = 0;
                components.push((value * 12).toString());
              }
            }
          }
          return this.BasicSalary_With_NoCode(
            components,
            row,
            annualCTC,
            payType,
          );
        }
      } else return 0;
    }
  }

  calculateFormulaWithCodes(
    components: string[],
    row: PayScaleMasterSalaryCalculation,
    annualCTC: number,
    payType: string,
  ) {
    let formulaWithValues = "";
    const basicSalary = annualCTC;

    const response = this.lstPayScaleList || [];
    const formulaMap = new Map<string, string>();

    // Create a map of code -> formula
    response.forEach((item: any) => {
      const code = item.code || "";
      formulaMap.set(code, item.formula); // e.g., '00003' -> 'CTC%10'
    });
    // var symbol = "";
    for (const component of components) {
      // var codeFirst = component.slice(1, -1);
      // if(codeFirst != "") {
      //   var actualItemFirst = response.find(x => x.code === codeFirst);
      //   symbol = actualItemFirst.payType === 'Subtract' ? '-' : '';
      // }

      if (component.toUpperCase() === "CTC") {
        const basicFormula = response.find((x) => x.payScaletype === "CTC");

        if (basicFormula) {
          let value = basicFormula.formula.replace(
            /CTC/g,
            basicSalary.toString(),
          );
          value = value.replace(/%(\d+(\.\d+)?)/g, "*$1/100");
          formulaWithValues += `(${eval(value)})`;
        } else {
          formulaWithValues += "0";
        }
      } else if (component.startsWith("(") && component.endsWith(")")) {
        const code = component.slice(1, -1);
        const actualItem = response.find((x) => x.code === code);

        if (actualItem) {
          let rawFormula = formulaMap.get(code) || "0";

          // rawFormula = rawFormula.replace(/CTC/g, basicSalary.toString());
          // rawFormula = rawFormula.replace(/%(\d+(\.\d+)?)/g, '*$1/100');

          // try {
          //   const value = eval(rawFormula);
          //   formulaWithValues += `${symbol}(${value})`;
          // } catch(e) {
          //   console.warn(`Failed to evaluate formula for (${code})`, e);
          //   formulaWithValues += '0';
          // }

          try {
            const resolvedFormula = resolveFormula(
              rawFormula,
              basicSalary,
              formulaMap,
            );
            const value = eval(resolvedFormula);
            formulaWithValues += `(${value})`;
          } catch (e) {
            console.warn(`Failed to evaluate formula for (${code})`, e);
            formulaWithValues += "0";
          }
        } else {
          formulaWithValues += "0";
        }
      } else if (["+", "-", "*", "/", "%", "(", ")"].includes(component)) {
        formulaWithValues += ` ${component} `;
      } else if (!isNaN(Number(component))) {
        formulaWithValues += component;
      } else {
        formulaWithValues += "0";
      }
    }

    console.log("Evaluating final formula:", formulaWithValues);

    try {
      //formulaWithValues = formulaWithValues.replace("%", "/");

      if (formulaWithValues.includes("%")) {
        // Replace CTC with actual salary
        let value = formulaWithValues
          .replace(/\s+/g, "")
          .replace(/CTC/g, basicSalary.toString());

        // Replace percentage cases like "number%5" or "CTC%5" with "*5/100"
        value = value.replace(/(\d+|\))%(\d+(\.\d+)?)/g, "$1*$2/100");

        formulaWithValues = value;
      }

      let result = eval(formulaWithValues);

      if (result < 0) {
        console.warn("Result is negative:", result);
      }
      result = result;
      result = Math.round(result);
      row.amount = result;
      return result;
    } catch (err) {
      console.error("Error evaluating formula:", formulaWithValues, err);
      row.amount = 0;
      return 0;
    }
  }

  BasicSalary_With_NoCode(
    components: string[],
    row: PayScaleMasterSalaryCalculation,
    annualCTC,
    payType: string,
  ) {
    let formulaWithValues = components
      .map((item) => {
        if (item === "CTC") {
          console.log("Annual ctc:", annualCTC);
          return annualCTC; // CTC salary
        }
        return item;
      })
      .join("");
    formulaWithValues = formulaWithValues.replace(
      /(\d+)%(\d+)/g,
      (match, baseValue, percentage) => {
        console.log("Match found:", match);
        console.log("Base Value:", baseValue);
        console.log("Percentage Value:", percentage);
        return `${baseValue}*${percentage}/100`;
      },
    );

    console.log("Formula with values:", formulaWithValues);
    try {
      let result = eval(formulaWithValues);
      if (result < 0) {
        console.log("Invalid formula: Result is negative");
        row.amount = result; // Store the result even if it's negative
      }
      if (result % 1 !== 0) {
        // Check if the result has a decimal point
        result = Math.round(result); // Round to nearest integer
        row.amount = result;
        console.log("Rounded Result:", result);
      }
      row.amount = result; // Set the calculated amount if it's valid
      // if (payType == 'Subtract')
      //   row.amount = -Math.abs(row.amount);
      return row.amount;
    } catch (error) {
      console.error("Error evaluating formula:", error);
      row.amount = 0;
    }
  }

  onRangeChange(range: string): void {
    this.selectedRange = range;
    this.dateRange = this.getDateRange(range);
    console.log("Date Range:", this.dateRange); // You can remove or emit this
  }

  getDateRange(range: string): { start: Date; end: Date } {
    const now = new Date();
    let start: Date;
    let end: Date;

    switch (range) {
      case "last_month":
        start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        end = new Date(now.getFullYear(), now.getMonth(), 0); // 0 gives last day of previous month
        break;

      case "last_3_months":
        start = new Date(now.getFullYear(), now.getMonth() - 3, 1);
        end = new Date(now.getFullYear(), now.getMonth(), 0); // last day of last completed month
        break;

      case "last_6_months":
        start = new Date(now.getFullYear(), now.getMonth() - 6, 1);
        end = new Date(now.getFullYear(), now.getMonth(), 0);
        break;

      case "last_1_year":
        start = new Date(now.getFullYear() - 1, now.getMonth(), 1);
        end = new Date(now.getFullYear(), now.getMonth(), 0);
        break;

      default:
        start = new Date();
        end = new Date();
    }

    this.Month = start.toLocaleString("default", { month: "long" });
    this.Year = start.getFullYear().toString();
    return { start, end };
  }

  downloadPDF() {
    this.isDownloadMode = true;
    setTimeout(() => {
      const content = document.getElementById("payslip-content");
      if (!content) return;

      const opt = {
        margin: [0.2, 0.2, 0.2, 0.2], // top, left, bottom, right
        filename: "payslip.pdf",
        image: { type: "jpeg", quality: 1 },
        html2canvas: {
          scale: 3, // High resolution
          useCORS: true,
          scrollY: 0, // Avoid scroll offset issues
        },
        jsPDF: {
          unit: "mm",
          format: "a4",
          orientation: "portrait",
        },
        pagebreak: { mode: ["avoid-all", "css", "legacy"] }, // Tries to avoid content splitting
      };

      html2pdf()
        .set(opt)
        .from(content)
        .toPdf()
        .get("pdf")
        .then((pdf: any) => {
          // Optional: Scale content to fit on one page if needed
          const totalPages = pdf.internal.getNumberOfPages();
          if (totalPages > 1) {
            console.warn("Content is long and will break into multiple pages.");
          }
        })
        .save();
    }, 0);
  }

  onCurrentMonthChange(index: number): void {
    const earning = this.earningsList[index];
    earning.total = earning.currentMonth + (earning.arrears || 0);
    this.calculateGrossEarnings();
  }
  calculateGrossEarnings(): void {
    this.grossEarnings = this.earningsList.reduce(
      (sum, item) => sum + (item.total || 0),
      0,
    );
    this.calculateNetSalary();
  }

  calculateNetSalary(): void {
    this.netSalary = this.grossEarnings - this.totalDeductions;
    this.netSalaryInWords = numberToWords(this.netSalary); // assume you have this function
  }

  gotoAttandenceForm() {
    this.router.navigate(["/hr/attendance"]);
  }

  onDeductionChange(index: number): void {
    const deduction = this.deductionsList[index];
    deduction.total = deduction.total; // Optional, if arrears are supported
    this.calculateTotalDeductions();
    this.calculateNetSalary();
  }

  calculateTotalDeductions(): void {
    this.totalDeductions = this.deductionsList.reduce(
      (sum, item) => sum + (item.total || 0),
      0,
    );
  }
}

function numberToWords(amount: number): string {
  const a = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const b = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  if (amount === 0) return "Zero Rupees Only";

  const numToWords = (num: number): string => {
    if (num < 20) return a[num];
    if (num < 100)
      return b[Math.floor(num / 10)] + (num % 10 ? " " + a[num % 10] : "");
    if (num < 1000)
      return (
        a[Math.floor(num / 100)] +
        " Hundred" +
        (num % 100 ? " " + numToWords(num % 100) : "")
      );
    if (num < 100000)
      return (
        numToWords(Math.floor(num / 1000)) +
        " Thousand" +
        (num % 1000 ? " " + numToWords(num % 1000) : "")
      );
    if (num < 10000000)
      return (
        numToWords(Math.floor(num / 100000)) +
        " Lakh" +
        (num % 100000 ? " " + numToWords(num % 100000) : "")
      );
    return (
      numToWords(Math.floor(num / 10000000)) +
      " Crore" +
      (num % 10000000 ? " " + numToWords(num % 10000000) : "")
    );
  };

  return numToWords(Math.floor(amount)) + " Rupees Only";
}

function calculateWorkingDays(
  year: number,
  month: number,
): {
  totalDays: number;
  weekendDays: number;
  workingDays: number;
} {
  // month is 0-based in JS/TS: Jan = 0, Dec = 11
  const totalDays = new Date(year, month, 0).getDate();

  let weekendDays = 0;

  for (let day = 1; day <= totalDays; day++) {
    const currentDate = new Date(year, month, day);
    const dayOfWeek = currentDate.getDay(); // 0 = Sunday, 6 = Saturday

    if (dayOfWeek === 0 || dayOfWeek === 6) {
      weekendDays++;
    }
  }
  const workingDays = totalDays - weekendDays;

  return {
    totalDays,
    weekendDays,
    workingDays,
  };
}

// Recursively resolve formulas by replacing code references like (00010)
function resolveFormula(
  formula: string,
  basicSalary: number,
  formulaMap: Map<string, string>,
): string {
  // Replace 'CTC' with actual salary
  formula = formula.replace(/CTC/g, basicSalary.toString());

  // Replace any nested codes like (00010) with their formulas recursively
  const codeRegex = /\((\d{5})\)/g;
  let match;

  while ((match = codeRegex.exec(formula)) !== null) {
    const code = match[1];
    const nestedFormula = formulaMap.get(code);
    if (nestedFormula) {
      const resolvedNestedFormula = resolveFormula(
        nestedFormula,
        basicSalary,
        formulaMap,
      );
      formula = formula.replace(`(${code})`, `(${resolvedNestedFormula})`);
    } else {
      formula = formula.replace(`(${code})`, "0");
    }
  }

  // Convert percentage notation: %10 => *10/100
  formula = formula.replace(/%(\d+(\.\d+)?)/g, "*$1/100");

  return formula;
}
