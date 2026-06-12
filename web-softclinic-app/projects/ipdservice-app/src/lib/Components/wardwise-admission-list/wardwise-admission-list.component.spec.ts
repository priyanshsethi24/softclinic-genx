import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WardwiseAdmissionListComponent } from './wardwise-admission-list.component';

describe('WardwiseAdmissionListComponent', () => {
  let component: WardwiseAdmissionListComponent;
  let fixture: ComponentFixture<WardwiseAdmissionListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WardwiseAdmissionListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WardwiseAdmissionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
