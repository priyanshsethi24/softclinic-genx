import { id } from 'date-fns/locale';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { BankDetails } from '../../models/bank-details';
import { FormGroup } from '@angular/forms';
import { CommonDropdownModel, Filter, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { EmployeeService } from '../../services/employee-service';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: 'hr-bank-details',
  templateUrl: './bank-details.component.html',
  styleUrls: ['./bank-details.component.css']
})
export class BankDetailsComponent implements OnInit {

  //@ViewChild('employeeCategoryDDL', { static: true })
  @Input() item: BankDetails;
  @Input() formGroup: FormGroup;
  // @Input() submitted: boolean;

  bankData: CommonDropdownModel[];
  Filter: Filter = new Filter();


  constructor(private employeeService: EmployeeService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    public formValidationService: FormValidationService) {
  }

  ngOnInit() {
    this.getbankData();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onBankChnageChange(id) {
    this.item.bankId = id;
  }

  public async getbankData() {
    try {
      this.Filter.perPage = 1500;

      const response = await this.sharedService.getBankData(this.Filter, "");

      if(response && response.body) {
        const result = response.body;
        this.bankData = result.map((x: any) => ({
          id: x.id,
          name: x.name,
          displayName: x.displayName
        }));
        console.log('Bank data loaded:', this.bankData);
      } else {
        console.warn('Bank data response is empty or invalid:', response);
      }

    } catch(error) {
      console.error('Error loading bank data', error);
    }
  }


}
