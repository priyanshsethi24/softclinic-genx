import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BillAdjustmentAddServicesComponent } from './bill-adjustment-add-services.component';

describe('BillAdjustmentAddServicesComponent', () => {
  let component: BillAdjustmentAddServicesComponent;
  let fixture: ComponentFixture<BillAdjustmentAddServicesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BillAdjustmentAddServicesComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BillAdjustmentAddServicesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
