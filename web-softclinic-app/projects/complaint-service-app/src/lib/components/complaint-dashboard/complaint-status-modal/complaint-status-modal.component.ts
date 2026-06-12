import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ComplaintService } from '../../../services/complaint.service';
import { SafeDateFormatter } from 'common-service-app';
import { Filter, TableComponent } from 'pck-general-components';
import { DatePipe } from '@angular/common';
import Swal from 'sweetalert2';

@Component({
  selector: 'complaint-status-modal',
  templateUrl: './complaint-status-modal.component.html',
  styleUrls: ['./complaint-status-modal.component.css']
})
export class ComplaintStatusModalComponent implements OnInit {
  @Input() status: string;
  @Input() title: string;
  tableListName: string = 'Complaint-Status-list';
  @ViewChild('listTable', { static: true }) public tableComponent: TableComponent;

  constructor(
    public activeModal: NgbActiveModal,
    private complaintService: ComplaintService,
    private datepipe: DatePipe
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  prepareDataSource(): void {
    this.tableComponent.bind(
      (filter: Filter) =>
        new Promise((resolve, reject) => {
          Swal.fire({
            title: "Loading...",
            allowOutsideClick: false,
            showCancelButton: false,
            showConfirmButton: false,
            willOpen: () => {
              Swal.showLoading();
            },
          });
          
          const statusParam = this.status ? `&status=${this.status}` : '';
          const url = `/complaint?itemId=&fromDate=&toDate=&assetTypeId=${statusParam}&${filter.getQueryString()}`;
          
          this.complaintService['getResponse'](url)
            .then((response: any) => {
              const transformedData = {
                ...response,
                body: (response.body || []).map(this.transformData.bind(this))
              };
              Swal.close();
              resolve(transformedData);
            })
            .catch((error) => {
              Swal.close();
              reject(error);
            });
        })
    );
  }

  transformData(item: any): any {
    return {
      complaintNumber: item.code || '-',
      category: item.complaintCategoryId || '-',
      priority: item.priority || '-',
      status: item.complaintStatus || '-',
      createdDate: SafeDateFormatter.format(this.datepipe, item.complaintDate, 'dd/MM/yyyy') || '-',
      assignedTo: item.assignedTo || '-'
    };
  }

  closeModal() {
    this.activeModal.close();
  }
}
