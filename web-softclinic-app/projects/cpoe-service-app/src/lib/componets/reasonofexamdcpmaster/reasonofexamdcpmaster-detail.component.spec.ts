import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ReasonofexamdcpmasterDetailComponent } from './reasonofexamdcpmaster-detail.component';

describe('ReasonofexamdcpmasterDetailComponent', () => {
  let component: ReasonofexamdcpmasterDetailComponent;
  let fixture: ComponentFixture<ReasonofexamdcpmasterDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ReasonofexamdcpmasterDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ReasonofexamdcpmasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
