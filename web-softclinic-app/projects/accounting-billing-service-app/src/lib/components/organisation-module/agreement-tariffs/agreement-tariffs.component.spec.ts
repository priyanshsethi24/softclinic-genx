import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgreementTariffsComponent } from './agreement-tariffs.component';

describe('AgreementTariffsComponent', () => {
  let component: AgreementTariffsComponent;
  let fixture: ComponentFixture<AgreementTariffsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AgreementTariffsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AgreementTariffsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
