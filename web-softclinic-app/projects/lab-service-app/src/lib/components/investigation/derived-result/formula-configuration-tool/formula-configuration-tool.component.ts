import { Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { CommonMethod, FormValidationService, GeneralNgSelectComponent, ResourceTranslationService } from 'pck-general-components';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../../utilities/swal-loader-utility';
import { CustomeCommonDropdownModel } from '../../../../models/investigation-model';
import { InvestigationService } from '../../../../services/investigation-service';
import { SharedService } from '../../../../services/shared.service';
@Component({
  selector: 'lab-formula-configuration-tool',
  templateUrl: './formula-configuration-tool.component.html',
  styleUrls: ['./formula-configuration-tool.component.scss']
})
export class FormulaConfigurationToolComponent implements OnInit, OnChanges {
  @ViewChild('generalNgSelect') public generalNgSelect: GeneralNgSelectComponent;
  @ViewChild('generalNgSelectMultiple') public generalNgSelectMultiple: GeneralNgSelectComponent;
  @Input() formulaCheckBox: boolean;

  derivedInvestigationData: CustomeCommonDropdownModel[] = [];
  InvestigationData: CustomeCommonDropdownModel[] = [];
  operators: string[] = ['+', '-', 'x', '/', '(', ')']

  fControl: FormControl = new FormControl(null);
  selectedId: any;
  multipleselectedId: any;
  operatorData: any;

  constructor(private commonMethod: CommonMethod,
    private investigationService: InvestigationService,
    public sharedService: SharedService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService) { }

  ngOnChanges(changes: SimpleChanges): void {
    var removeText = this.translationService.translate("Common.YouWantToRemoveTheEnteredDetails");
    if(!this.formulaCheckBox && changes.formulaCheckBox.previousValue != undefined) {
      Swal.fire({
        title: 'Warning',
        text: removeText,
        icon: 'question',
        cancelButtonText: "<label>Cancel</label>",
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: "Ok",
      }).then((result) => {
        if(result.value) {
          this.selectedId = "";
          this.clear();
          this.generalNgSelect.removeItem(this.derivedInvestigationData);
        } else {

        }
      });
    }
  }

  ngOnInit(): void {
    /*this.investigationService.fetchOdata("", "id,name,displayName,code").then((response: any) => {
      this.InvestigationData = response.value;

      this.commonMethod.BindOperators().then((response: any) => {
        this.InvestigationData = [...this.InvestigationData, ...response];
        this.generalNgSelectMultiple.setDataSource(this.InvestigationData);
      });
    });*/

    this.investigationService.SharingData.subscribe((res: any) => {
      this.sharedService.getInvestigationData(res.investigationName.id).then((response: any) => {
        //console.log(response);
        var findData = response[0];
        var index = this.derivedInvestigationData.findIndex(x => x.id == res.investigationName);
        console.log(this.derivedInvestigationData);
        console.log(index);
        if(findData && res.isDerived && index == -1) {
          this.derivedInvestigationData.push(findData);
          this.generalNgSelect.addItem(findData);
        } else if(findData && !res.isDerived && index > -1) {
          this.derivedInvestigationData.splice(index, 1);
          this.generalNgSelect.removeItem(this.derivedInvestigationData);
        }

        if(this.derivedInvestigationData && this.derivedInvestigationData.length > 0) {
          this.selectedId = this.derivedInvestigationData[0];
        } else {
          this.selectedId = "";
        }
      });

      /*var findData = this.InvestigationData.find(x => x.id == res.investigationName.id);
      var index = this.derivedInvestigationData.findIndex(x => x.id == res.investigationName);
      console.log(this.derivedInvestigationData);
      console.log(index);
      if(findData && res.isDerived && index == -1) {
        this.derivedInvestigationData.push(findData);
        this.generalNgSelect.addItem(findData);
      } else if(findData && !res.isDerived && index > -1) {
        this.derivedInvestigationData.splice(index, 1);
        this.generalNgSelect.removeItem(this.derivedInvestigationData);
      }

      if(this.derivedInvestigationData && this.derivedInvestigationData.length > 0) {
        this.selectedId = this.derivedInvestigationData[0].id;
      } else {
        this.selectedId = "";
      }*/
    });

    this.investigationService.investigationSelect.subscribe((res: any) => {
      console.log(res);
      this.removeCurrentInvestigationId(res);
    });
  }

  onKey(event) {
    if(event.target.value.length >= 3) {
      this.InvestigationData = [];
      var term = event.target.value;
      this.BindMasterLab(term).then(() => {
        console.log(this.InvestigationData)
        this.InvestigationData = [...this.InvestigationData, ...this.operatorData];
        this.generalNgSelectMultiple.setDataSource(this.InvestigationData);
      });
    }
  }

  private BindMasterLab(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.investigationService.BindInvestigation(term),
        this.commonMethod.BindOperators()
      ]).then(function (response: any) {
        current.InvestigationData = current.investigationService.investigationData;
        current.operatorData = response[1];
        resolve();
      });
    });
  }

  removeCurrentInvestigationId(id: string) {
    /*--exclude current investigation id--*/
    var _index = this.InvestigationData.findIndex(x => x.id === id);
    if(_index >= 0) {
      this.InvestigationData.splice(_index, 1);
      this.InvestigationData = [...this.InvestigationData];
    }
    /*--end--*/
  }

  clear() {
    this.multipleselectedId = '';
    this.generalNgSelectMultiple.selected = '';
  }

  Verify(msgRequired: boolean): boolean {
    try {
      var Formula = this.generalNgSelectMultiple.selected;
      var createFormula = '';
      if(Formula) {
        Formula.forEach(element => {
          if (element) {
            if (this.commonMethod && this.commonMethod.operators && this.commonMethod.operators.length > 0 && this.commonMethod.operators.find(x => x == element)) {
              createFormula = createFormula + " " + element + " ";
            } else if (this.InvestigationData && this.InvestigationData.length > 0) {   //&& this.InvestigationData.find(x => x.id == element)
              createFormula = createFormula + 1;
            }
          }
        });
      }

      eval(createFormula.replace(/x/gi, '*'));
      if(msgRequired) {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.FormulaIsCorrect")
        );
      }
      return true;
    } catch {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.FormulaIsIncorrect")
      );
      return false;
    }
  }

  Confirm() {
    if (this.Verify(false)) {
      var invs: string = '';
      this.generalNgSelectMultiple.selected.forEach(element => {
        if (element.length > 1) {
          invs += element + ',';
        }
      });
      this.sharedService.getInvestigationData(invs.slice(0, -1)).then((response: any) => {
        console.log(response);
        var obj = { 'Investigation': this.generalNgSelect.selected, 'Formula': this.generalNgSelectMultiple.selected, 'AllInvestigation': response };
        this.investigationService.reverseSharingData.next(obj);
        this.clear();
      });
    }
  }

  CreateNew(value) {
    var obj = new CustomeCommonDropdownModel();
    obj.id = value;
    obj.name = value;
    obj.displayName = value;
    this.InvestigationData.push(obj)
    this.generalNgSelectMultiple.addItem(obj);
  }

}

