import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReasonofexamdcpmasterComponent } from './reasonofexamdcpmaster.component';

describe('ReasonofexamdcpmasterComponent', () => {
  let component: ReasonofexamdcpmasterComponent;
  let fixture: ComponentFixture<ReasonofexamdcpmasterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReasonofexamdcpmasterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReasonofexamdcpmasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
