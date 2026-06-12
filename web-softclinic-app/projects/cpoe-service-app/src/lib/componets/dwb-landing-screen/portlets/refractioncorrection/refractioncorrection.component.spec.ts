import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RefractioncorrectionComponent } from './refractioncorrection.component';

describe('RefractioncorrectionComponent', () => {
  let component: RefractioncorrectionComponent;
  let fixture: ComponentFixture<RefractioncorrectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RefractioncorrectionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RefractioncorrectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
