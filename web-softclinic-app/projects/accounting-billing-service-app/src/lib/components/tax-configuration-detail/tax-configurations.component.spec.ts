import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TaxConfigurationsComponent } from './tax-configurations.component';

describe('TaxConfigurationsComponent', () => {
  let component: TaxConfigurationsComponent;
  let fixture: ComponentFixture<TaxConfigurationsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TaxConfigurationsComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TaxConfigurationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
