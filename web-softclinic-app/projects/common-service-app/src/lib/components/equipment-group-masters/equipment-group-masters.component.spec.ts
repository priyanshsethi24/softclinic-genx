import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EquipmentGroupMastersComponent } from './equipment-group-masters.component';

describe('EquipmentGroupMastersComponent', () =>
{
  let component: EquipmentGroupMastersComponent;
  let fixture: ComponentFixture<EquipmentGroupMastersComponent>;

  beforeEach(async(() =>
  {
    TestBed.configureTestingModule({
      declarations: [EquipmentGroupMastersComponent]
    })
      .compileComponents();
  }));

  beforeEach(() =>
  {
    fixture = TestBed.createComponent(EquipmentGroupMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () =>
  {
    expect(component).toBeTruthy();
  });
});
