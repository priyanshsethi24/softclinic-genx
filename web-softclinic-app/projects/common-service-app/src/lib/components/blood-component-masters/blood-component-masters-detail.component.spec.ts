import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BloodComponentMastersDetailComponent } from './blood-component-masters-detail.component';

describe('BloodComponentMastersDetailComponent', () => {
  let component: BloodComponentMastersDetailComponent;
  let fixture: ComponentFixture<BloodComponentMastersDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ BloodComponentMastersDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BloodComponentMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
