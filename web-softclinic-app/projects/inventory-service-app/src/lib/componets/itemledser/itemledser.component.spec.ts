import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemledserComponent } from './itemledser.component';

describe('ItemledserComponent', () => {
  let component: ItemledserComponent;
  let fixture: ComponentFixture<ItemledserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemledserComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemledserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
