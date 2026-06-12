import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Top5doctorsdetailsComponent } from './top5doctorsdetails.component';

describe('Top5doctorsdetailsComponent', () => {
  let component: Top5doctorsdetailsComponent;
  let fixture: ComponentFixture<Top5doctorsdetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ Top5doctorsdetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(Top5doctorsdetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
