import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'cpoe-add-objective',
  templateUrl: './add-objective.component.html',
  styleUrls: ['./add-objective.component.scss']
})
export class AddObjectiveComponent implements OnInit {
  physicalExaminationHeader: string;
  physicalExaminationListHeader: string;
  @Input() hide: boolean;
  @Output() onCancelClick = new EventEmitter();
  constructor(public translationService: ResourceTranslationService) { }

  ngOnInit() {
    this.physicalExaminationHeader = this.translationService.translate("DWB.PhysicalExaminationHeader");
    this.physicalExaminationListHeader = this.translationService.translate("DWB.PhysicalExaminationListHeader");
  }
  onCloseClick() {
    this.onCancelClick.emit();
  }
}
