import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TaxConfigurationTableComponent } from './tax-configuration-table.component';

describe('TaxConfigurationTableComponent', () => {
  let component: TaxConfigurationTableComponent;
  let fixture: ComponentFixture<TaxConfigurationTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TaxConfigurationTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TaxConfigurationTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
