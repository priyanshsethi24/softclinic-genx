import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { DerivedResultsModel } from '../../../models/derived-results-model';
import { InvestigationService } from '../../../services/investigation-service';
import { DerivedResultListComponent } from './derived-result-list/derived-result-list.component';
@Component({
  selector: 'lab-derived-result',
  templateUrl: './derived-result.component.html',
  styleUrls: ['./derived-result.component.scss']
})
export class DerivedResultComponent implements OnInit {

  @Input() item: DerivedResultsModel;
  @Input() formGroup: FormGroup;
  @ViewChild('DerivedResultListComponent', { static: false })
  public DerivedResultListComponent: DerivedResultListComponent;
  public checkedChecBox = false;

  constructor() {
  }

  ngOnInit(): void {
  }

  public getEditModeStatus() {
    if (this.DerivedResultListComponent && this.DerivedResultListComponent.derivedResultListtable && this.DerivedResultListComponent.derivedResultListtable.isEditMode()) {
      return this.DerivedResultListComponent.derivedResultListtable.isEditMode();
    }
  }
  FormulaCheckChange() {
    this.item.isResultDerivedWithFormula = !this.item.isResultDerivedWithFormula
  }
  FormulaCheckUndo() {
    this.item.isResultDerivedWithFormula = true;
  }
}
