import { AllegrycategoryServices } from './../../services/allergycategory-service';
import { AllegryCategoryModel } from './../../models/allegrycategory-model';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { RejectedResponse } from 'pck-api';

@Component({
  selector: 'cpoe-allegry-category',
  templateUrl: './allegry-category.component.html',
  styleUrls: ['./allegry-category.component.scss']
})
export class AllegryCategoryComponent implements OnInit {
  @ViewChild("imagefile", { static: true }) imagefile: ElementRef;
  item: AllegryCategoryModel = new AllegryCategoryModel();
  addCustomUser = (term) => ({ id: term, name: term });
  module: string = "ALLERGYCATEGORY";
  fileList: FileList;

  formGroup = new FormGroup({
    Code: new FormControl(null),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;

  constructor(private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private allegrycategoryServices: AllegrycategoryServices) { }


  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.allegrycategoryServices
          .getAllegrycategory(id)
          .then((response) => {
            this.item = response;

          });
      } else {
        this.item = new AllegryCategoryModel();
        this.item.status = "ACTIVE";
      }
    });

  }
  get f() {
    return this.formGroup.controls;
  }
  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);
    try {
      this.submitted = true;
      this.formGroup.markAllAsTouched();
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(this.item.symbol == null || this.item.symbol == 'undefined' || this.item.symbol == "") {
        // this.toastr.error("Please Select Image");
        // (button as HTMLElement).removeAttribute('disabled');
      return;
        this.item.symbol = "";
      }
      if(this.item.id) {
        this.allegrycategoryServices.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("showSuccessToast.updated")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.allegrycategoryServices.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.recordsave")
            );
            (button as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }

    }
    catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }

  }


  onBackClick() {
    this.backToList();
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  private backToList() {
    this.router.navigate(["cpoe/allergycategory"]);
  }

  public picked(event) {
    this.fileList = event.target.files;
    if(this.fileList.length > 0) {
      const file: File = this.fileList[0];

      this.handleInputChange(file);
    } else {
      this.fileList = new FileList();

    }
  }
  handleInputChange(files) {
    var file = files;
    var pattern = /image-*/;
    var reader = new FileReader();
    if (!file.type.match(pattern)) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("showSuccessToast.imagefile")
      );
      return
    }
    reader.onloadend = this._handleReaderLoaded.bind(this)
    reader.onload = (_event) => {
      this.item.symbol = reader.result;
    };

    reader.readAsDataURL(file);
  }
  _handleReaderLoaded(e) {
    let reader = e.target;
    // var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    // this.item.symbol = base64result;
  }
  deleteimage() {
    this.item.symbol = "";

    this.imagefile.nativeElement.value = ""

  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}

