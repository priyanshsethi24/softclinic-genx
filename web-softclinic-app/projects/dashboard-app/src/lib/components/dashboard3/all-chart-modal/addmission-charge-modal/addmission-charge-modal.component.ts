import { ChangeDetectionStrategy, Component, HostListener, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'widget-addmission-charge-modal',
  templateUrl: './addmission-charge-modal.component.html',
  styleUrls: ['./addmission-charge-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AddmissionChargeModalComponent implements OnInit {
  admissionDischargedata: any[];
  AdmissionandDischargeName;
  @Input() data: any;
  componentKey: number = 0;
  barPadding = 5;
  groupPadding = 5;
  noDataMessage = 'Data Not Found';
  legendTitle = 'Legend';
  legendPosition = 'left';
  showLegend = true;
  showXAxis = true;
  showYAxis = true;
  xAxisLabel = 'name';
  yAxisLabel = 'value';
  autoScale = true;
  view: any[] = [600, 400];
  chartWidth = 600;
  chartHeight = 400;
  barChartColorScheme = {
    domain: ['#1E90FF', '#EA728A', '#FEB019', '#FF4560', '#775DD0']
  };

  @HostListener('window:resize', ['$event'])
  onResize() {
    const width = window.innerWidth;
    if(width <= 600) {
      this.chartWidth = 280;
      this.chartHeight = 300;
    } else if(width <= 992) {
      this.chartWidth = 550;
      this.chartHeight = 400;
    } else {
      this.chartWidth = 600;
      this.chartHeight = 400;
    }
  }


  constructor(public activeModal: NgbActiveModal) {
  }

  ngOnInit() {
    this.onResize();
    this.admissionDischargedata = this.data.admissionDischargedata;
    this.AdmissionandDischargeName = this.data.AdmissionandDischargeName;
  }

  hasChartData(chartData: any[]): boolean {
    if (!chartData || !chartData.length) return false;
    return chartData.some(item =>
      item?.series?.some(s => s?.value > 0)
    );
  }


  closeModal() {
    this.activeModal.close();
  }

}
