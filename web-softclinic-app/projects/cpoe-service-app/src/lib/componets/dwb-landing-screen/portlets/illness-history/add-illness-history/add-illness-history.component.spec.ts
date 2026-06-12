import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddIllnessHistoryComponent } from './add-illness-history.component';

describe('AddIllnessHistoryComponent', () => {
  let component: AddIllnessHistoryComponent;
  let fixture: ComponentFixture<AddIllnessHistoryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddIllnessHistoryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddIllnessHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
