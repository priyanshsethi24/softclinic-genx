import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DischargeDatetimeComponent } from './discharge-datetime.component';

describe('DischargeDatetimeComponent', () => {
  let component: DischargeDatetimeComponent;
  let fixture: ComponentFixture<DischargeDatetimeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DischargeDatetimeComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DischargeDatetimeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
