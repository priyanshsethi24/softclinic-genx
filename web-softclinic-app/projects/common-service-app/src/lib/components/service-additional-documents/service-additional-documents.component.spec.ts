import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceAdditionalDocumentsComponent } from './service-additional-documents.component';

describe('ServiceAdditionalDocumentsComponent', () => {
  let component: ServiceAdditionalDocumentsComponent;
  let fixture: ComponentFixture<ServiceAdditionalDocumentsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ServiceAdditionalDocumentsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceAdditionalDocumentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
