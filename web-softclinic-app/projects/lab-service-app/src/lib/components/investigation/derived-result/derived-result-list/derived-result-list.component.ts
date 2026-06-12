import { Component, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ErrorResponse } from 'pck-api';
import { CommonMethod, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { CustomeCommonDropdownModel } from '../../../../models/investigation-model';
import { DerivedResultList } from '../../../../models/derived-result-list';
import { InvestigationService } from '../../../../services/investigation-service';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../../utilities/swal-loader-utility';
import { Observable, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { SharedService } from '../../../../services/shared.service';

@Component({
  selector: 'lab-derived-result-list',
  templateUrl: './derived-result-list.component.html',
  styleUrls: ['./derived-result-list.component.scss']
})
export class DerivedResultListComponent implements OnInit, OnChanges {
  @ViewChild('derivedResultList', { static: true }) public derivedResultListtable: InlineEditableTableComponent;

  @Input() item: DerivedResultList[];
  @Input() formulaCheckBox: boolean;
  @Input() formGroup: FormGroup;
  @Output() popUpCanceled = new EventEmitter();

  InvestigationData: CustomeCommonDropdownModel[] = [];
  removeText = this.translationService.translate("Common.YouWantToRemoveTheEnteredDetails");

  customLowWidth = '100px';
  customMediumWidth = '300px';
  customLargeWidth = '650px';
  errors: ErrorResponse[] = [];

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;
  derivedResultDataDisplay: any;
  InvestigationNameDisapy: any;

  ivids: any = [];
  derivedIds: any = [];

  constructor(private commonMethod: CommonMethod,
    private investigationService: InvestigationService,
    public sharedService: SharedService,
    public translationService: ResourceTranslationService) {
  }
  ngOnChanges(changes: SimpleChanges): void {
    if(!this.formulaCheckBox && changes.formulaCheckBox.previousValue != undefined && this.derivedResultListtable.dataSource.data.length > 0) {
      Swal.fire({
        title: 'Warning',
        text: this.removeText,
        icon: 'question',
        cancelButtonText: "<label>Cancel</label>",
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: "Ok",
      }).then((result) => {
        if(result.value) {
          this.derivedResultListtable.dataSource.data = [];
        } else {
          this.popUpCanceled.emit();
        }
      });
    }
  }

  ngOnInit() {
    this.bindcompo();
    this.investigationService.reverseSharingData.subscribe((res: any) => {
      var createFormula = '';
      // var alldata = res.AllInvestigation;
      res.Formula.forEach(element => {
        if (element) {
          if (this.commonMethod && this.commonMethod.operators && this.commonMethod.operators.length > 0 && this.commonMethod.operators.find(x => x == element)) {
            createFormula = createFormula + " " + element + " ";
          }

          if (Number(element)) {
            createFormula += " " + element;
          }

          if (res.AllInvestigation && res.AllInvestigation.length > 0 && res.AllInvestigation.find(x => x.id == element)) {
            createFormula = createFormula + res.AllInvestigation.find(x => x.id == element).displayName;
          }
        }
      });

      if(this.derivedResultListtable && this.derivedResultListtable.dataSource && this.derivedResultListtable.dataSource.data && this.derivedResultListtable.dataSource.data.length > 0 && res.Investigation) {
        console.log(this.derivedResultListtable.dataSource.data.find(x => x.investigationName === res.Investigation));
        if (this.derivedResultListtable.dataSource.data.find(x => x.investigationName === res.Investigation)) {
          this.derivedResultListtable.dataSource.data.find(x => x.investigationName === res.Investigation).formulaDisplay = createFormula;
          this.derivedResultListtable.dataSource.data.find(x => x.investigationName === res.Investigation).formula = JSON.stringify(res.Formula);
        }
      }
    });

    this.investigationService.investigationSelect.subscribe((res: any) => {
      this.removeCurrentInvestigationId(res);
    });

  }


  get f() {
    return this.formGroup.controls;
  }

  getInvestigationName(id: string) {
    // if(id) {
    //   return this.InvestigationData.find(x => x.id === id) ? this.InvestigationData.find(x => x.id === id).displayName : '';
    // }
    if(id) {
      var test = this.InvestigationData?.find(x => x.id === id) ? this.InvestigationData.find(x => x.id === id).displayName : "";
      // console.log(test);
      return test;
    }
  }



  public bindcompo() {
    this.derivedResultListtable.bind(() =>
      new Promise((resolve, reject) => {
        this.BindMasterData()
          .then(() => {

            this.derivedIds = this.item.map(x => x.investigationName);
            this.derivedIds.forEach(e => {
              this.ivids.push(e);
            });

            this.item.forEach(element => {
              this.ivids.push(element.investigationName);

              if(element.formula == "{}") {
                var obj = undefined;
              } else {
                var obj = JSON.parse(element.formula);
                var createFormula = '';

                obj.forEach(ele => {
                  if (this.commonMethod && this.commonMethod.operators && this.commonMethod.operators.length > 0 && this.commonMethod.operators.find(x => x == ele)) {
                  } else {
                    this.ivids.push(ele);
                  }
                });

                this.Bindformula(this.ivids).then(() => {
                  element.invName = this.InvestigationData.find(x => x.id == element.investigationName).displayName;
                  obj.forEach(element => {
                    if (element) {
                      if (this.commonMethod && this.commonMethod.operators && this.commonMethod.operators.length > 0 && this.commonMethod.operators.find(x => x == element)) {
                        createFormula = createFormula + " " + element + "   ";
                      }

                      if (Number(element)) {
                        createFormula += " " + element;
                      }

                      if (this.InvestigationData && this.InvestigationData.length > 0 && this.InvestigationData.find(x => x.id == element)) {
                        createFormula = createFormula + this.InvestigationData.find(x => x.id == element).displayName;
                      }
                    }
                  });
                  element.formulaDisplay = createFormula;
                });
              }
            });
            resolve(this.item);
          });
      })
    );

    this.derivedResultListtable.validateRow = ((row: DerivedResultList) => {
      // if(row.formulaDisplay.length > 0 && !row.isDerived) {
      if(row.formulaDisplay && !row.isDerived) {
        let oldResultType = this.item
        Swal.fire({
          title: 'Warning',
          text: this.removeText,
          icon: 'question',
          cancelButtonText: "<label>Cancel</label>",
          showCancelButton: true,
          confirmButtonColor: '#d33',
          cancelButtonColor: '#3085d6',
          confirmButtonText: "Ok",
        }).then((result) => {
          if(result.value) {
            this.derivedResultListtable.dataSource.data.find(x => x.investigationName === row.investigationName).formulaDisplay = '';
          }
          else {
            row.isDerived = true;
          }
        });

      }

      // var existingType1 = this.derivedResultListtable.dataSource.data.filter((x) => x.formula === row.formula);
      // if(existingType1[0].formula == null && existingType1[0].formula == undefined || existingType1[0].formula == "") {
      //   return 'Please add Formula';
      // }
      // // // this.formGroup.markAllAsTouched();      
      // // // if(row.isDerived == true && !!row.investigationName) {
      // // //   return 'Investigation name is required';
      // // // }  
      this.addDeleteItem(row);
    });

  }



  private Bindformula(removeElement): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getInvestigationData(removeElement),
      ]).then(function (response: any) {
        current.InvestigationData = response[0];
        resolve();
      });
    });
  }


  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.investigationService.InvestigationFetchOdata()
        //this.sharedService.getInvestigationData(removeElement)
      ]).then(function (response: any) {
        current.InvestigationData = current.investigationService.investigationData;
        current.removeCurrentInvestigationId(current.investigationService.investigationId);
        resolve();
      });
    });
  }

  removeCurrentInvestigationId(id: string) {
    /*--exclude current investigation id--*/
    // // var _index = this.InvestigationData.findIndex(x => x.id === id);
    // // if(_index >= 0) {
    // //   this.InvestigationData.splice(_index, 1);
    // //   this.InvestigationData = [...this.InvestigationData];
    // // }
    /*--end--*/
  }

  additem() {
    let item = new DerivedResultList();
    item.id = undefined;
    item.investigationName = undefined;
    item.formulaDisplay = "";
    item.formula = "";
    item.isDerived = false;
    item.srNo = this.getSRNumber();
    this.derivedResultListtable.addItem(item);
  }

  onRowDelete(row: any) {
    row.isDerived = false;
    this.addDeleteItem(row);
  }

  addDeleteItem(row: any) {
    if(row && row.investigationName) {
      if(this.InvestigationData && this.InvestigationData.length > 0) {
        this.investigationService.SharingData.next(row);
      }
    }
  }

  getSRNumber() {
    let TableRecord = this.derivedResultListtable.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.srNo; }));
    }
    return srno + 1;
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }

  public getEditModeStatus() {
    return this.derivedResultListtable.isEditMode();
  }
  onInvestigationNameSelection(event, row) {
    row.investigationName = event.item.id;

  }
  formatter(value: any) {
    if (value.name)
      return value.name;
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap(term => term === '' ? [] :
        new Promise((resolve, reject) => {
          this.BindMasterDataInvestigationName(term)
            .then((response) => {
              resolve(response);
              return response;
            });
        })
      ), catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  private BindMasterDataInvestigationName(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.investigationService.BindInvestigation(term)
      ]).then(function (response) {
        resolve(current.investigationService.investigationData);
      });
    });
  }

  Edititem(edititem: any) {
    if(this.derivedResultListtable.dataSource.data.length > 0) {
      this.derivedResultListtable.dataSource.data.forEach(element => {
        if (typeof (element.investigationName) != "string") {
          element.investigationName = element.investigationName.id;
        }
      });
      var investigationName = this.derivedResultListtable.dataSource.data.map(x => x.investigationName);
      this.sharedService.getInvestigationData(investigationName).then((response: any) => {
        this.InvestigationData = response;
      });
    }
  }

  editDataBind(event: any) {
    this.sharedService.getInvestigationData(event.investigationName).then((response: any) => {
      event.investigationName = response[0];
    });
  }
}
