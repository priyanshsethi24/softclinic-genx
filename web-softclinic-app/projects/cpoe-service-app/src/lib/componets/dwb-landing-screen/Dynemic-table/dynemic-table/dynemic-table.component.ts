import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { NotesQuestionnaireModel } from '../../../../models/notes-questionnaire-model';
import { NotesQuestionnaireService } from '../../../../services/notes-questionnaire-service';
import { FormValidationService } from 'pck-general-components';

@Component({
  selector: 'cpoe-dynemic-table',
  templateUrl: './dynemic-table.component.html',
  styleUrls: ['./dynemic-table.component.css']
})
export class DynemicTableComponent implements OnInit {
  formGroup: FormGroup;
  @Output() closeModal = new EventEmitter<any>();
  rows: number = 0;
  columns: number = 0;
  rowHeaders: string[] = [];
  columnHeaders: string[] = [];
  savedData: any;
  submitted: boolean = false;

  @Input() notesItem: NotesQuestionnaireModel;
  @Output() TableData = new EventEmitter<any>();

  constructor(private fb: FormBuilder,
    private notesquestionnaireservice: NotesQuestionnaireService,
    private formValidationService: FormValidationService) {
    this.formGroup = new FormGroup({
      rows: new FormControl('', [Validators.required, Validators.min(1), Validators.max(15)]),
      columns: new FormControl('', [Validators.required, Validators.min(1), Validators.max(7)]),
      rowHeaders: new FormArray([]),
      columnHeaders: new FormArray([]),
    });
  }

  ngOnInit(): void {

    if (this.notesItem) {
      this.setFormValuesFromNotesItem(this.notesItem);
    }

    this.formGroup.get('rows')?.valueChanges.subscribe(value => {
      this.setRowHeaders(value);
    });

    this.formGroup.get('columns')?.valueChanges.subscribe(value => {
      this.setColumnHeaders(value);
    });
  }

  setFormValuesFromNotesItem(item: any): void {
    const rows = item.rowNo || 0;
    const columns = item.colNo || 0;

    this.formGroup.patchValue({
      rows: rows,
      columns: columns
    });

    this.setRowHeaders(item.rowHeader || this.generateEmptyArray(rows));
    this.setColumnHeaders(item.colHeader || this.generateEmptyArray(columns));
  }

  generateEmptyArray(count: number): string[] {
    return Array(count).fill('');
  }

  setRowHeaders(rowHeaders: string[] | null): void {
    const rowHeadersControl = this.formGroup.get('rowHeaders') as FormArray;
    rowHeadersControl.clear();

    if (rowHeaders && Array.isArray(rowHeaders)) {
      rowHeaders.forEach(header => {
        rowHeadersControl.push(new FormControl(header));
      });
    } else {
      const rowsCount = this.formGroup.get('rows')?.value || 0;
      for (let i = 0; i < rowsCount; i++) {
        rowHeadersControl.push(new FormControl(''));
      }
    }
  }

  setColumnHeaders(columnHeaders: string[] | null): void {
    const columnHeadersControl = this.formGroup.get('columnHeaders') as FormArray;
    columnHeadersControl.clear();

    if (columnHeaders && Array.isArray(columnHeaders)) {
      columnHeaders.forEach(header => {
        columnHeadersControl.push(new FormControl(header, Validators.required));
      });
    } else {
      const columnsCount = this.formGroup.get('columns')?.value || 0;
      for (let i = 0; i < columnsCount; i++) {
        columnHeadersControl.push(new FormControl('', Validators.required));
      }
    }
  }


  get rowHeaderControls() {
    return (this.formGroup.get('rowHeaders') as FormArray).controls;
  }

  get columnHeaderControls() {
    return (this.formGroup.get('columnHeaders') as FormArray).controls;
  }

  saveTableStructure(event): void {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    this.submitted = true;

    if (this.formGroup.invalid) {
      this.formValidationService.showFailerToast('Invalid Form Data');
      return;
    }

    const tableStructure = {
      rows: this.formGroup.get('rows')?.value,
      columns: this.formGroup.get('columns')?.value,
      rowHeaders: this.formGroup.get('rowHeaders')?.value,
      columnHeaders: this.formGroup.get('columnHeaders')?.value,
      id: this.savedData?.id || null  // If saved data exists, include the id for update
    };

    this.notesquestionnaireservice.sendTableData.next(tableStructure);
    this.TableData.emit(event);
  }

  private backToList() {
    this.closeModal.emit();
  }

  onBackClick() {
    this.backToList();
  }
}

