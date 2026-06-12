import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddMediacationsComponent } from './add-mediacations.component';

describe('AddMediacationsComponent', () => {
  let component: AddMediacationsComponent;
  let fixture: ComponentFixture<AddMediacationsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddMediacationsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddMediacationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
