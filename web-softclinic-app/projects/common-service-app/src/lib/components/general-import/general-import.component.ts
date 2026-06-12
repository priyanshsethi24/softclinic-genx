import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CsvExportService, FormValidationService, ResourceTranslationService, TableColumn } from 'pck-general-components';
import { CountryModel } from '../../models/country-model';

@Component({
  selector: 'gc-general-import',
  templateUrl: './general-import.component.html',
  styleUrls: ['./general-import.component.scss']
})
export class GeneralImportComponent implements OnInit {
  @ViewChild("importview", { static: true }) importview: ElementRef;
  @ViewChild('csvFileReader', { static: true }) csvFileReader: ElementRef;

  modal: any;
  item: any;
  lines: any;
  data: any;
  stordata = [];
  records: any[] = [];
  headers: any[];
  samplerecords: any;
  sampleheaders: string[];
  samplemodelheaders: string[];

  constructor(public modalService: NgbModal,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private csvexportservice: CsvExportService) { }

  ngOnInit() {
  }
  public changeListener(files: any) {
    if(files) {
      let file: File = files.target.files[0];
      if (!file.name.endsWith(".csv")) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.OnlyCSV")
        );
        return;
      };
      let reader: FileReader = new FileReader();
      reader.readAsText(file);
      this.data = [];
      reader.onload = (e) => {
        let csv = reader.result;
        let allTextLines = (<string>csv).split(/\r\n|\n/);
        this.headers = this.getHeaderArray(allTextLines);
        this.records = this.getDataRecordsArrayFromCSVFile(allTextLines, this.headers.length);
      };
      reader.onerror = function() {
        console.log('error is occured while reading file!');
      };
    }
  }
  getDataRecordsArrayFromCSVFile(csvRecordsArray: any, headerLength: any) {
    let csvArr = [];

    for(let i = 1; i < csvRecordsArray.length; i++) {
      let curruntRecord = (<string>csvRecordsArray[i]).split(',');
      if(curruntRecord.length == headerLength) {
        let csvRecord: CountryModel = new CountryModel();
        csvRecord.code = curruntRecord[0].trim();
        csvRecord.name = curruntRecord[1].trim();
        csvRecord.shortName = curruntRecord[2].trim();
        csvRecord.telephoneCode = curruntRecord[3].trim();
        csvRecord.status = "Active";
        csvArr.push(csvRecord);
      }
    }
    return csvArr;
  }
  getHeaderArray(csvRecordsArr: any) {
    this.headers = (<string>csvRecordsArr[1]).split(',');
    let headerArray = [];
    for(let j = 0; j < this.headers.length; j++) {
      headerArray.push(this.headers[j]);
    }
    return headerArray;
  }
  isValidCSVFile(file: any) {
    return file.name.endsWith(".csv");
  }

  OenImportDialog() {
    this.modal = this.modalService.open(this.importview, {
      ariaLabelledBy: 'modal-basic-title',
      size: "xl",
    });
  }
  ImportFile() { }

  SampleDataDownload() {
    this.sampleheaders = ["Country Code", "Country Name", "Country Short Name", "Country Telephone Code", "Status"];
    this.samplemodelheaders = ["code", "name", "shortName", "telephoneCode", "status"];
    this.samplerecords = [
      { code: "SC-00099", name: "Seychelles", shortName: "Seychelles", telephoneCode: "", status: "Active" },
      { code: "SC-00106", name: "Cote D Ivoire", shortName: "COT", telephoneCode: "", status: "Active" },
      { code: "SC-00107", name: "Sudan", shortName: "Sudan", telephoneCode: "", status: "Active" },
      { code: "SC-00108", name: "Afghanistan", shortName: "AF", telephoneCode: "", status: "Active" },
      { code: "SC-00109", name: "Dr Congo", shortName: "DRC", telephoneCode: "", status: "Active" }
    ];
  }
  public infodetailColumns: TableColumn[];

  DownloadSampleData() {
    this.csvexportservice.exportFileData(this.infodetailColumns, this.samplerecords);
  }
}
