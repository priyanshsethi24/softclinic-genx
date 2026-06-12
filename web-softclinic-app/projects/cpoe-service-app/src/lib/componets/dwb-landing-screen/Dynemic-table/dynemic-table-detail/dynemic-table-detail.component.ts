import {
  Component,
  Input,
  OnInit,
  Output,
  EventEmitter,
  OnDestroy,
} from "@angular/core";
import { PatientConsultationSoapNotesService } from "../../../../services/patient-consultation-soap-notes-service";
import { Subscription } from "rxjs";

@Component({
  selector: "cpoe-dynemic-table-detail",
  templateUrl: "./dynemic-table-detail.component.html",
  styleUrls: ["./dynemic-table-detail.component.css"],
})
export class DynemicTableDetailComponent implements OnInit, OnDestroy {
  @Input() item: any;
  @Output() dynemicData = new EventEmitter<any>();
  rows: number = 0;
  columns: number = 0;
  rowHeaders: string[] = [];
  columnHeaders: string[] = [];
  tableData: string[][] = [];
  private mySubscription: Subscription;

  constructor(
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService
  ) {}

  ngOnInit(): void {
    if (this.item) {
      this.item.notesQuestionnaire.forEach((element) => {
        this.columns = element.colNo || 0;
        this.rows = element.rowNo || 0;
        this.columnHeaders = element.colHeader || [];
        this.rowHeaders = element.rowHeader || [];
      });

      this.initializeTableData();
    }

    this.mySubscription =
      this.patientConsultationSoapNotesService.tableVales.subscribe((value) => {
        if (Array.isArray(value) && value.length > 0) {
          var firstResponse = value.filter(
            (x) => x.answerList && x.answerList.length > 0
          );
          if (firstResponse.length === 0) {
            const groupedData = [];
            value.forEach((element) => {
              element.forEach((item) => {
                if (item.answer && item.answer.length > 0) {
                  groupedData.push(item);
                }
              });
            });
            firstResponse = groupedData;
          }

          if (firstResponse && firstResponse.length > 0) {
            const actualRows = this.rowHeaders.length || this.rows || 0;
            const actualColumns = this.columnHeaders.length || this.columns || 0;
            this.tableData = Array.from({ length: actualRows }, () => Array(actualColumns).fill(""));
            
            firstResponse.forEach((model, index) => {
              if (index < actualRows) {
                let rowData = model.answerList || (Array.isArray(model.answer) ? model.answer : [model.answer]);
                if (rowData.length > 0 && this.rowHeaders.includes(rowData[0])) {
                  rowData = rowData.slice(1);
                }
                rowData.forEach((val, colIdx) => {
                  if (colIdx < actualColumns) {
                    this.tableData[index][colIdx] = val;
                  }
                });
              }
            });

            this.dynemicData.emit(this.tableData);
          }
        } else {
          this.initializeTableData();
          this.dynemicData.emit("Clear");
        }
      });
  }

  initializeTableData(): void {
    const actualRows = this.rowHeaders.length || this.rows || 0;
    const actualColumns = this.columnHeaders.length || this.columns || 0;
    this.tableData = Array.from({ length: actualRows }, () =>
      Array(actualColumns).fill("")
    );
  }

  updateTableData(rowIndex: number, colIndex: number, event: any): void {
    this.tableData[rowIndex][colIndex] = event.target.value;
    this.dynemicData.emit(this.tableData);
  }

  trackByIndex(index: number): number {
    return index;
  }

  ngOnDestroy(): void {
    // Unsubscribe when the component is destroyed
    if (this.mySubscription) {
      this.mySubscription.unsubscribe();
    }
  }
}
