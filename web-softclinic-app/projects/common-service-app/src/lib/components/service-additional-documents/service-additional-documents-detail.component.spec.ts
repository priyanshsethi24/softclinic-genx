import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceAdditionalDocumentsDetailComponent } from './service-additional-documents-detail.component';

describe('ServiceAdditionalDocumentsDetailComponent', () => {
  let component: ServiceAdditionalDocumentsDetailComponent;
  let fixture: ComponentFixture<ServiceAdditionalDocumentsDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceAdditionalDocumentsDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceAdditionalDocumentsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
