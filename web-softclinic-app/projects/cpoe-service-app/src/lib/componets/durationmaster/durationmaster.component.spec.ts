import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DurationmasterComponent } from './durationmaster.component';

describe('DurationmasterComponent', () => {
  let component: DurationmasterComponent;
  let fixture: ComponentFixture<DurationmasterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DurationmasterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DurationmasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
