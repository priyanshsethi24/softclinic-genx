import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicationDateTimeFormatsComponent } from './application-date-time-formats.component';

describe('ApplicationDateTimeFormatsComponent', () => {
  let component: ApplicationDateTimeFormatsComponent;
  let fixture: ComponentFixture<ApplicationDateTimeFormatsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ApplicationDateTimeFormatsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ApplicationDateTimeFormatsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
