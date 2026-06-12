import { ChangeDetectionStrategy, Component, HostListener, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'widget-patient-registration-modal',
  templateUrl: './patient-registration-modal.component.html',
  styleUrls: ['./patient-registration-modal.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientRegistrationModalComponent implements OnInit {

  patientchartStatus: any[];
  patientStatusTitle;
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
  barChartColorScheme = {
    domain: ['#1E90FF', '#EA728A', '#FEB019', '#FF4560', '#775DD0']
  };
  chartWidth = 600;
  chartHeight = 400;

  @HostListener('window:resize', ['$event'])
  onResize() {
    const width = window.innerWidth;
    if(width <= 600) {
      this.chartWidth = 250;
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
    this.patientchartStatus = this.data.patientStatusData;
    this.patientStatusTitle = this.data.patientStatusTitle;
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
