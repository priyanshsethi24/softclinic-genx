import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { SoapNotesActivityComponent } from './soap-notes-activity.component';

describe('SoapNotesActivityComponent', () => {
  let component: SoapNotesActivityComponent;
  let fixture: ComponentFixture<SoapNotesActivityComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SoapNotesActivityComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SoapNotesActivityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
