import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SignAndForwardDetailsComponent } from './sign-and-forward-details.component';

describe('SignAndForwardDetailsComponent', () => {
  let component: SignAndForwardDetailsComponent;
  let fixture: ComponentFixture<SignAndForwardDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SignAndForwardDetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SignAndForwardDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
