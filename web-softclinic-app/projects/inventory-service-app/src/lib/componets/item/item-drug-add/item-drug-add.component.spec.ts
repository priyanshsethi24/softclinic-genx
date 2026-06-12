import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemDrugAddComponent } from './item-drug-add.component';

describe('ItemDrugAddComponent', () => {
  let component: ItemDrugAddComponent;
  let fixture: ComponentFixture<ItemDrugAddComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemDrugAddComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemDrugAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
