import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CertificateDataMasterComponent } from './certificate-data-master.component';

describe('CertificateDataMasterComponent', () => {
  let component: CertificateDataMasterComponent;
  let fixture: ComponentFixture<CertificateDataMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CertificateDataMasterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CertificateDataMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
