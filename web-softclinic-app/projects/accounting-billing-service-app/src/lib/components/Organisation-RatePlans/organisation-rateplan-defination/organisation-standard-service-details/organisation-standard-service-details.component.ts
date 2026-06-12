import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../../../services/shared.service';
import { MatPaginator } from '@angular/material/paginator';
// import { RatePlanDefinitionModel, RateplanDetails } from '../../../../models/reteplan-definition-model';
import { OrganisationRatePlanService } from '../../../../services/organisation-rateplan-service';
import { OrganisationRatePlanDefinitionModel, OrganisationRatePlanDetails } from '../../../../models/organisation-rateplan-definition-model';

// import { RatePlanService } from '../../../../services/rateplan.service';


@Component({
    selector: 'acc-organisation-standard-service-details',
    templateUrl: './organisation-standard-service-details.component.html',
    styleUrls: ['./organisation-standard-service-details.component.scss']
})
export class OrganisationStandardServiceDetailsComponent implements OnInit {

    @ViewChild("listTable", { static: true }) public tableComponent: InlineEditableTableComponent;
    @ViewChild(MatPaginator) paginator: MatPaginator;
    @Input() serviceDetailsformGroup: FormGroup;
    itemRatePlan = new OrganisationRatePlanDefinitionModel;
    @Output() serviceDetails = new EventEmitter<any>();
    item: OrganisationRatePlanDetails;
    customLargeWidth = '650px';
    baseRateId: string;
    serviceId: string;
    selectedFilter: any;
    fetchingData = false;
    serviceData: any;
    classData: any;
    data = [];
    submitted = false;
    private regex: RegExp = new RegExp(/^\d*\.?\d{0,5}$/g);
    private specialKeys: Array<string> = ['Backspace', 'Tab', 'End', 'Home', 'ArrowLeft', 'ArrowRight', 'Del', 'Delete'];
    constructor(public sharedService: SharedService,
        public organisationRatePlanService: OrganisationRatePlanService,
        public formValidationService: FormValidationService,
        public translationService: ResourceTranslationService,) {
        this.organisationRatePlanService.organisationBaseRateServiceType.subscribe((value) => {
            this.showServiceEntries(value);
        });
    }

    ngOnInit(): void {
        this.data = this.itemRatePlan.organisationRatePlanDetails;
        console.log(this.itemRatePlan.organisationRatePlanDetails);
        this.Bindeditformgroup();
        this.sharedService.fetchOdataBedClass("", "*").then((res) => {
            this.classData = res.value;
        })
    }

    ngAfterViewInit() {
        this.tableComponent.dataSource.paginator = this.paginator;
    }

    numberOnly(event) {
        let value = event.target.value;
        if (this.specialKeys.indexOf(event.key) !== -1) {
            return;
        }
        let current: string = value;
        const position = event.target.selectionStart;
        const next: string = [current.slice(0, position), event.key == 'Decimal' ? '.' : event.key, current.slice(position)].join('');
        if (next && !String(next).match(this.regex)) {
            event.preventDefault();
        }
    }

    prepareDataSource() {
        if(this.fetchingData) {
            return;
        }
        this.fetchingData = true;
        this.tableComponent.bind(() =>
            new Promise((resolve, reject) => {
                if(this.classData.length > 0) {
                    var prepareData = new Array<OrganisationRatePlanDetails>();

                    // Add existing data to prepareData, ensuring no duplicates
                    this.itemRatePlan.organisationRatePlanDetails.forEach(service => {
                        const isBillClassIdInvalid = !service.billClassId || service.billClassId === '00000000-0000-0000-0000-000000000000';
                        if (!isBillClassIdInvalid) {
                            service.className = this.classData.find(x => x.id == service.billClassId)?.name;
                            if(service.facilityId == this.itemRatePlan.facilityId) {
                                // Check if the service already exists to avoid duplicates
                                const exists = prepareData.some(x =>
                                    x.billClassId === service.billClassId &&
                                    x.serviceId === service.serviceId &&
                                    x.facilityId === service.facilityId
                                );
                                if(!exists) {
                                    prepareData.push(service);
                                }
                            }
                        }
                    });

                    // Identify remaining classes that don't have corresponding services
                    const remainingClass = this.classData.filter(classdata => {
                        return classdata.facilityId === this.itemRatePlan.facilityId &&
                            !this.itemRatePlan.organisationRatePlanDetails.some(f => f.billClassId === classdata.id);
                    });

                    // Add records for services with invalid billClassId (or no matching class)
                    this.itemRatePlan.organisationRatePlanDetails.forEach(service => {
                        const isBillClassIdInvalid = !service.billClassId || service.billClassId === '00000000-0000-0000-0000-000000000000';
                        if (isBillClassIdInvalid) {
                            const facilityclass = this.classData.filter(x => x.facilityId === this.itemRatePlan.facilityId);
                            facilityclass.forEach(classdata => {
                                var data = new OrganisationRatePlanDetails();
                                data.code = service.code;
                                data.serviceId = service.serviceId;
                                data.serviceName = service.serviceName;
                                data.serviceGroupId = service.serviceGroupId;
                                data.serviceGroup = service.serviceGroup;
                                data.serviceTypeId = service.serviceTypeId;
                                data.serviceType = service.serviceType;
                                data.billClassId = classdata.id;
                                data.className = classdata.name;
                                data.allowMinMaxAmount = service.allowMinMaxAmount;
                                data.defaultRate = service.defaultRate;
                                data.minimumRate = service.minimumRate;
                                data.maximumRate = service.maximumRate;
                                data.ratePlanId = service.ratePlanId;
                                data.facilityId = this.itemRatePlan.facilityId;

                                // Ensure we don't add duplicates for the same class and service
                                const exists = prepareData.some(x =>
                                    x.billClassId === classdata.id &&
                                    x.serviceId === service.serviceId &&
                                    x.facilityId === this.itemRatePlan.facilityId
                                );
                                if(!exists) {
                                    prepareData.push(data);
                                }
                            });
                        }
                    });

                    // Now, add remaining classes if no data already exists in prepareData for that service/class combination
                    if(remainingClass.length > 0) {
                        remainingClass.forEach(classdata => {
                            // We need to ensure that we only add new records from remainingClass if they don't already exist
                            this.itemRatePlan.organisationRatePlanDetails.forEach(service => {
                                const validData = prepareData.length === 0 || // If prepareData is empty, add the data directly
                                    !prepareData.some(x =>
                                        x.billClassId === classdata.id &&
                                        x.serviceId === service.serviceId &&
                                        x.facilityId === service.facilityId
                                    );

                                // Only add new data if it's valid (doesn't already exist)
                                if(validData) {
                                    var data = new OrganisationRatePlanDetails();
                                    data.code = service.code;
                                    data.serviceId = service.serviceId;
                                    data.serviceName = service.serviceName;
                                    data.serviceGroupId = service.serviceGroupId;
                                    data.serviceGroup = service.serviceGroup;
                                    data.serviceTypeId = service.serviceTypeId;
                                    data.serviceType = service.serviceType;
                                    data.billClassId = classdata.id;
                                    data.className = classdata.name;
                                    data.allowMinMaxAmount = service.allowMinMaxAmount;
                                    data.ratePlanId = service.ratePlanId;
                                    data.facilityId = this.itemRatePlan.facilityId;

                                    // Ensure we don't add duplicates for the same service/class
                                    const exists = prepareData.some(x =>
                                        x.billClassId === classdata.id &&
                                        x.serviceId === service.serviceId &&
                                        x.facilityId === this.itemRatePlan.facilityId
                                    );
                                    if(!exists) {
                                        prepareData.push(data);
                                    }
                                }
                            });
                        });
                    }

                    // Sort the prepareData by serviceName, className, and facilityId
                    prepareData.sort((a, b) => {
                        const serviceNameComparison = a.serviceName.toString().trim().localeCompare(b.serviceName.toString().trim());
                        if(serviceNameComparison !== 0) {
                            return serviceNameComparison;
                        }
                        const classNameComparison = a.className.toString().trim().localeCompare(b.className.toString().trim());
                        if(classNameComparison !== 0) {
                            return classNameComparison;
                        }
                        return a.facilityId.toString().trim().localeCompare(b.facilityId.toString().trim());
                    });

                    // Assign the sorted data to the original details
                    this.itemRatePlan.organisationRatePlanDetails = prepareData;
                }
                resolve(this.itemRatePlan.organisationRatePlanDetails);
            })
        );
        this.tableComponent.refresh();
    }

    private BindMasterData(): Promise<void> {
        return new Promise((resolve, reject) => {
            let current = this;
            Promise.all<any>([
                // this.sharedService.getBaseRatePlanDetails(value.baseRateId, value.serviceType),
                // this.itemRatePlan.baseRefTariffId && this.itemRatePlan.baseRefTariffId != '00000000-0000-0000-0000-000000000000' ?
                //     this.sharedService.getBaseRatePlanDetails(this.itemRatePlan.baseRefTariffId, this.selectedFilter.filterby, this.selectedFilter.filterValue) :
                this.sharedService.getServiceByFilter(this.selectedFilter.filterby, this.selectedFilter.filterValue)

            ]).then(function (response: any) {
                current.itemRatePlan.organisationRatePlanDetails = response[0];
                resolve();
            });
        });
    }

    onRowEdit(event: any) {
        // event.defaultRate = event.ratePlanRate;
        this.submitted = true;
        if(this.serviceDetailsformGroup.invalid) {
            return;
        }
    }
    saveData(row: any) {
        // row.defaultRate = row.ratePlanRate;
        if(!row.allowMinMaxAmount) {
            row.minimumRate = row.defaultRate;
            row.maximumRate = row.defaultRate;
        }
        else {
            if(row.minimumRate && row.maximumRate) {
                if (Number(row.minimumRate) > Number(row.maximumRate)) {
                    this.formValidationService.showFailerToast(this.translationService.translate('Insurance.MaxRateValidation'));
                }
                else if (row.defaultRate && ((Number(row.defaultRate) < Number(row.minimumRate)) || (Number(row.defaultRate) > Number(row.maximumRate)))) {
                    this.formValidationService.showFailerToast(this.translationService.translate('Insurance.RatePlanValidation'));
                }
            }
            this.submitted = true;
            if(this.serviceDetailsformGroup.invalid) {
                return;
            }
        }
    }

    Bindeditformgroup() {
        this.serviceDetailsformGroup = new FormGroup({
            Rateplan: new FormControl(),
        });
    }

    showServiceEntries(value) {
        this.selectedFilter = value;
        // this.prepareDataSource();
    }
}



