import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CertificateDataMasterCreateComponent } from './certificate-data-master-create.component';

describe('CertificateDataMasterCreateComponent', () => {
  let component: CertificateDataMasterCreateComponent;
  let fixture: ComponentFixture<CertificateDataMasterCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CertificateDataMasterCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CertificateDataMasterCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
