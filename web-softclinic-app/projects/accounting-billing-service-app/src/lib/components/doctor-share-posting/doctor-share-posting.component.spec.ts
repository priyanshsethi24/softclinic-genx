import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DoctorSharePostingComponent } from './doctor-share-posting.component';

describe('DoctorSharePostingComponent', () => {
  let component: DoctorSharePostingComponent;
  let fixture: ComponentFixture<DoctorSharePostingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DoctorSharePostingComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DoctorSharePostingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
