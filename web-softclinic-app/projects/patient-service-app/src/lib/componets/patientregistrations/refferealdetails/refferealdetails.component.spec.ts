import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RefferealdetailsComponent } from './refferealdetails.component';

describe('RefferealdetailsComponent', () => {
  let component: RefferealdetailsComponent;
  let fixture: ComponentFixture<RefferealdetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RefferealdetailsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RefferealdetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
