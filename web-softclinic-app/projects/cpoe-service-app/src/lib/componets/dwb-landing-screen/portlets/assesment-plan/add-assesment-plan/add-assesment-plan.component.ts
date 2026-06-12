import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'cpoe-add-assesment-plan',
  templateUrl: './add-assesment-plan.component.html',
  styleUrls: ['./add-assesment-plan.component.scss']
})
export class AddAssesmentPlanComponent implements OnInit {
  assesmentPlanHeader: string;
  assesmentPlanListHeader: string;
  @Input() hide: boolean;
  @Output() onCancelClick = new EventEmitter();
  constructor(public translationService: ResourceTranslationService) { }

  ngOnInit() {
    this.assesmentPlanHeader = this.translationService.translate("DWB.AssesmentPlanHeader");
    this.assesmentPlanListHeader = this.translationService.translate("DWB.AssesmentPlanListHeader");
  }
  onCloseClick() {
    this.hide = false;
    this.onCancelClick.emit();
  }

}
