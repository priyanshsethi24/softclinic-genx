import { ResourceTranslationService } from 'pck-general-components';
import { SalaryOverviewModel } from './../../../models/salary-overview-model';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'hr-generate-salary',
  templateUrl: './generate-salary.component.html',
  styleUrls: ['./generate-salary.component.css']
})
export class GenerateSalaryComponent implements OnInit {

  @Input() item: SalaryOverviewModel;
  @Output() closeModal = new EventEmitter<any>();

  constructor(public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    console.log(this.item);
  }

  onBackClick() {
    this.closeModal.emit();
  }
}
