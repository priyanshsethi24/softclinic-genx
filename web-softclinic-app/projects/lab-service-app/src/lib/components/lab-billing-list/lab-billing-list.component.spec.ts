import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LabBillingListComponent } from './lab-billing-list.component';

describe('LabBillingListComponent', () => {
  let component: LabBillingListComponent;
  let fixture: ComponentFixture<LabBillingListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LabBillingListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LabBillingListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
