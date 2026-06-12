import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FinancialClassMastersDetailComponent } from './financial-class-masters-detail.component';

describe('FinancialClassMastersDetailComponent', () => {
  let component: FinancialClassMastersDetailComponent;
  let fixture: ComponentFixture<FinancialClassMastersDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ FinancialClassMastersDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinancialClassMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
