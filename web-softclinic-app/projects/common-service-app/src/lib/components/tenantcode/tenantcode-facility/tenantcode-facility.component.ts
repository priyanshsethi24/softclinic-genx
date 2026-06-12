import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { TenantCodeConfigurationFacility, TenantcodeModel } from '../../../models/tenantcode-model';
import { ErrorResponse } from 'pck-api';
import { CommonDropdownModel, CommonMethod, InlineEditableTableComponent } from 'pck-general-components';
import { TenantcodeService } from '../../../services/tenantcode-service';

@Component({
  selector: 'cmn-tenantcode-facility',
  templateUrl: './tenantcode-facility.component.html',
  styleUrls: ['./tenantcode-facility.component.scss']
})
export class TenantcodeFacilityComponent implements OnInit {
  @Input() facilityCodeSetup: TenantCodeConfigurationFacility[];
  @Input() viewMode;
  @Output() closeModal = new EventEmitter<TenantCodeConfigurationFacility[]>();
  @ViewChild('codeTable', { static: true })
  private codeTable: InlineEditableTableComponent;
  IdFormatListData: CommonDropdownModel[] = [];
  seperatorListData: CommonDropdownModel[] = [];
  resetMonthListData: CommonDropdownModel[] = [];
  public errors: ErrorResponse[] = [];

  constructor(public common: CommonMethod,
    private tenantcodeService: TenantcodeService) { }

  ngOnInit(): void {
    this.tenantcodeService.getidformatlist().then((response: any) => {
      this.IdFormatListData = response;
    });
    this.tenantcodeService.getseperatorlist().then((response: any) => {
      this.seperatorListData = response;
    });
    //retrive reset month data
    this.tenantcodeService.getresetmonthlist().then((response: any) => {
      this.resetMonthListData = response;
    });
    console.log(this.facilityCodeSetup);
    this.bindtablecompo();
    console.log(this.viewMode);
  }

  public bindtablecompo() {
    this.codeTable.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.facilityCodeSetup);
      })
    );
    // this.codeTable.refresh();
  }

  onRowEdit(item: any) {
    item.codeSample = this.getCode(item);
  }

  private getCode(codeType) {
    var retcodeformat = '';
    if(codeType.prefix != '') {
      if(codeType.seperator != "None") {
        retcodeformat += codeType.prefix + codeType.seperator;
      }
      else {
        retcodeformat += codeType.prefix;
      }
    }

    if(codeType.formatType != '' && codeType.formatType != "None") {
      if(codeType.seperator != "None") {
        retcodeformat += codeType.formatType + codeType.seperator;
      }
      else {
        retcodeformat += codeType.formatType;
      }
    }

    var genno = '';
    if (codeType.codeDigit > 0)
      genno = "x".padStart(codeType.codeDigit, 'x');

    retcodeformat += genno;
    return retcodeformat;
  }

  getSeperatorListName(id: string) {
    return id;
  }

  getIdFormatName(id: string) {
    return id;
  }

  getResetMonthName(id: string) {
    return id;
  }

  formatTypeChange(row: TenantCodeConfigurationFacility) {
    if (row.formatType.replace(' ', '') === 'UserDefined') {
      row.codeDigit = 0;
      row.resetMonth = '';
      row.prefix = '';
      row.seperator = '';
    }
    else if (row.formatType.replace(' ', '') != 'Year') {
      row.resetMonth = '';
      row.codeDigit = 5;
    }
    else {
      row.codeDigit = 5;
    }
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }

  validateNumber(event) {
    if (event.which > 48 && event.which <= 57)
      return true;
    else
      return false;
  }

  onClosePopUp() {
    this.closeModal.emit();
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.closeModal.emit(this.facilityCodeSetup);
  }
}
