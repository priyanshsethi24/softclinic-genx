import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BookedAppoinmntModalComponent } from './booked-appoinmnt-modal.component';

describe('BookedAppoinmntModalComponent', () => {
  let component: BookedAppoinmntModalComponent;
  let fixture: ComponentFixture<BookedAppoinmntModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BookedAppoinmntModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BookedAppoinmntModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
