import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { FormControl, Validators } from '@angular/forms';
import { Component, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CityModel } from '../../models/city-model';
import { CityService } from '../../services/city-service';
import { CountryModel } from '../../models/country-model';

@Component({
  selector: 'cmn-csvimport',
  templateUrl: './csvimport.component.html',
  styleUrls: ['./csvimport.component.css']
})
export class CsvimportComponent implements OnInit {
  item: any;
  lines: any;
  data: any;
  stordata = [];
  longdata: [] = [];
  formGroup = new FormGroup({

  });
  constructor(private cityService: CityService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  ngOnInit() {
  }
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

    this.item = [];
    for(var i = 1; i < this.longdata.length; i++) {
      ///////For city
      //   var ab = new CityModel();
      //   this.stordata = this.longdata;

      //   var k = 0;

      //   //  for(var j = 0; j < this.stordata[i][k].length; j++) {
      //   ab.cityName = this.stordata[i][k];
      //   ab.code = this.stordata[i][++k];
      //   ab.countryID = this.stordata[i][++k];
      //   ab.place = this.stordata[i][++k];
      //   ab.shortName = this.stordata[i][++k];
      //   ab.stateID = this.stordata[i][++k];
      //   ab.status = this.stordata[i][++k];
      //   this.cityService.create(ab).then(
      //     () => {

      //       console.log("Insert data");

      //     }
      //   );
      var item = new CountryModel();
    }

  }

  public changeListener(files: any) {
    console.log(files);
    if(files) {
      let file: File = files.target.files[0];;
      console.log(file.name);
      console.log(file.size);
      console.log(file.type);
      let reader: FileReader = new FileReader();
      reader.readAsText(file);
      this.data = [];
      reader.onload = (e) => {
        let csv: string = reader.result as string;
        let allTextLines = csv.split(/\r|\n|\r/);
        let headers = allTextLines[0].split(',');
        this.lines = [];
        for(let i = 0; i < allTextLines.length; i++) {
          // split content based on comma  
          let data = allTextLines[i].split(',');
          if(data.length === headers.length) {
            let tarr = [];
            for(let j = 0; j < headers.length; j++) {
              tarr.push(data[j]);
            }
            this.lines.push(tarr);
          }
        }
        this.longdata = this.lines;
      }
    }
  }


}
