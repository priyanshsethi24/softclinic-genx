import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RateplanStandardAuditInformationComponent } from './rateplan-standard-audit-information.component';

describe('RateplanStandardAuditInformationComponent', () => {
  let component: RateplanStandardAuditInformationComponent;
  let fixture: ComponentFixture<RateplanStandardAuditInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RateplanStandardAuditInformationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RateplanStandardAuditInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
