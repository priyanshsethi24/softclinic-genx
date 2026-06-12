import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SampleReceiveAcceptanceComponent } from './sample-receive-acceptance.component';

describe('SampleReceiveAcceptanceComponent', () => {
  let component: SampleReceiveAcceptanceComponent;
  let fixture: ComponentFixture<SampleReceiveAcceptanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SampleReceiveAcceptanceComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SampleReceiveAcceptanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
