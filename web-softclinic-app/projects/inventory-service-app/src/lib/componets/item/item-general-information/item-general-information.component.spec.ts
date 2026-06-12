import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemGeneralInformationComponent } from './item-general-information.component';

describe('ItemGeneralInformationComponent', () => {
  let component: ItemGeneralInformationComponent;
  let fixture: ComponentFixture<ItemGeneralInformationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ItemGeneralInformationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemGeneralInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
