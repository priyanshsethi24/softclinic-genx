import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonDropdownModel, ResourceTranslationService } from 'pck-general-components';
import { SearchFilterDetailsModel } from '../../../models/search-filter-details-model';


@Component({
  selector: 'cpoe-search-filter-details',
  templateUrl: './search-filter-details.component.html',
  styleUrls: ['./search-filter-details.component.scss']
})
export class SearchFilterDetailsComponent implements OnInit {
  item: SearchFilterDetailsModel = new SearchFilterDetailsModel();
  serviceCenterData: CommonDropdownModel[] = [];
  modalityData: CommonDropdownModel[] = [];
  specialtyData: CommonDropdownModel[] = [];

  formGroup = new FormGroup({
    ServiceCenter: new FormControl(null),
    Modality: new FormControl(null),
    Specialty: new FormControl(null)
  });
  submitted = false;
  step = 0;
  constructor(
    public translationService: ResourceTranslationService
  ) { }

  ngOnInit() {
    this.item.onlyOrderingItemName = "OrderingParameters";
    this.item.allItems = true;
    this.item.medicationOrderPattern = "BrandName";
    this.item.validationMedicationAvailability = "AvailableDrugs";
    this.item.procedureTypeGroup = "Both";
  }

  get f() {
    return this.formGroup.controls;
  }

  OderingItemChange(item) {
    this.item.onlyOrderingItemName = item;
  }

  medicationOrdersChange(item) {
    this.item.medicationOrderPattern = item;
  }

  validationMedicationChange(item) {
    this.item.validationMedicationAvailability = item;
  }

  procedureTypeChange(item) {
    this.item.procedureTypeGroup = item;
  }

  onAllItemsChange(item) {
    this.item.allItems = !item.allItems;
  }

  onRadiologyChange(item) {
    this.item.radiology = !item.radiology;
  }

  onBloodUnitChange(item) {
    this.item.bloodUnit = !item.bloodUnit;
  }

  onNursingProcedureChange(item) {
    this.item.nursingProcedure = !item.nursingProcedure;
  }

  onMiscellaneousChange(item) {
    this.item.miscellaneous = !item.miscellaneous;
  }

  onDietChange(item) {
    this.item.diet = !item.diet;
  }

  onProcedureChange(item) {
    this.item.procedures = !item.procedures;
  }

  onMedicationsChange(item) {
    this.item.medications = !item.medications;
  }
  onLabChange(item) {
    this.item.lab = !item.lab;
  }

  onOrderSetsChange(item) {
    this.item.orderSets = !item.orderSets;
  }

  onPackagesChange(item) {
    this.item.packages = !item.packages;
  }

  onOnlyprofilesChange(item) {
    this.item.onlyprofiles = !item.onlyprofiles;
  }

  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }
  selectserviceCenter(event) {
    this.item.serviceCenter = event;
  }

  selectmodality(event) {
    this.item.modality = event;
  }

  selectspecialtye(event) {
    this.item.specialty = event;
  }
}
