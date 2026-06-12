import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MisResultsComponent } from './mis-results.component';

describe('MisResultsComponent', () => {
  let component: MisResultsComponent;
  let fixture: ComponentFixture<MisResultsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MisResultsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MisResultsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
