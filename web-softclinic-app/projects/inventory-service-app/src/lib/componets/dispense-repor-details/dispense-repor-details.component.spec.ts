import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DispenseReporDetailsComponent } from './dispense-repor-details.component';

describe('DispenseReporDetailsComponent', () => {
  let component: DispenseReporDetailsComponent;
  let fixture: ComponentFixture<DispenseReporDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DispenseReporDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DispenseReporDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
