import { Component, OnInit } from '@angular/core';
import { CertificatemasterService } from '../../../services/certificatemaster-service';
import { SharedService } from '../../../services/shared.service';
import { ResourceTranslationService } from 'pck-general-components';
import { ActivatedRoute, Router } from '@angular/router';
import { certificateMasterData } from '../../../models/certificate-model';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { FormGroup } from '@angular/forms';

@Component({
  selector: 'cmn-cerificate-data-preview',
  templateUrl: './cerificate-data-preview.component.html',
  styleUrls: ['./cerificate-data-preview.component.css']
})
export class CerificateDataPreviewComponent implements OnInit {
  item: certificateMasterData = new certificateMasterData();
  config: AngularEditorConfig = {
    editable: false,
    spellcheck: true,
    sanitize: false,
    height: '',
    minHeight: '5rem',
    placeholder: 'Enter text here...',
    translate: 'no',
    toolbarHiddenButtons: [
      ['insertImage', 'insertVideo']  // Hide these two buttons
    ]
  };
  formGroup = new FormGroup({});
  constructor(
    public certificatemasterService: CertificatemasterService,
    public sharedService: SharedService,
    public translationService: ResourceTranslationService,
    private route: ActivatedRoute,
    public router: Router,
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.certificatemasterService
          .getCertificate(id)
          .then((response) => {
            this.item = response;
          });
      }
      else {
        this.item = new certificateMasterData();
        this.item.status = "ACTIVE";
      }
    });
  }

  onBackClick() {
    this.backToList();
  }

  backToList() {
    this.router.navigate(["generalmaster/certificatemaster"]);
  }

}
