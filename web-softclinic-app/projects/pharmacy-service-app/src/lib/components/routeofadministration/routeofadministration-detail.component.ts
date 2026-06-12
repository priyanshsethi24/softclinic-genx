import { Component, HostListener, OnInit } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormValidationService } from "pck-general-components";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { cloneDeep } from "lodash-es";
import { RouteofAdministrationModel } from '../../models/routeofadministration-model';
import { RouteofAdministrationService } from '../../services/routeofadministration-service';
import { RejectedResponse } from "pck-api";
import { L10nTranslationService } from 'angular-l10n';

@Component({
  selector: 'pharmacy-routeofadministration-detail',
  templateUrl: './routeofadministration-detail.component.html',
  styleUrls: ['./routeofadministration-detail.component.scss']
})
export class RouteofadministrationDetailComponent implements OnInit {

  item: RouteofAdministrationModel;
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$"), Validators.required]),
    Status: new FormControl(null)
  });
  submitted = false;
  module: string = "ROUTE_OF_ADMINISTRATION";
  title: string;

  constructor(private RouteofAdministrationService: RouteofAdministrationService,
    private router: Router,
    private route: ActivatedRoute,
    public translationService: L10nTranslationService,
    private formValidationService: FormValidationService) { }

  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.RouteofAdministrationService.getRouteofAdministration(id).then((response) => {
          this.item = response;
        });
      }
      else {
        this.item = new RouteofAdministrationModel();
        this.item.status = "ACTIVE";
      }
    });
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      const fakeEvent = { target: document.createElement('button'), srcElement: document.createElement('button') };
      this.save(fakeEvent);
    }
    if (event.code === 'Escape') {
      event.preventDefault();
      this.backToList();
    }
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.backToList();
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        buttonElement.removeAttribute('disabled');
      return;
      }
      if(this.item.id) {
        this.RouteofAdministrationService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          buttonElement.removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            buttonElement.removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      } else {
        this.RouteofAdministrationService.create(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          buttonElement.removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            buttonElement.removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    }


    catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }
  onReset() {
    this.submitted = false;
    this.formGroup.reset();
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["pharmacy/routeofadministration"]);
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
