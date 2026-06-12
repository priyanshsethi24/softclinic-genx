import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoadPreviousvVsitDataComponent } from './load-previousv-vsit-data.component';

describe('LoadPreviousvVsitDataComponent', () => {
  let component: LoadPreviousvVsitDataComponent;
  let fixture: ComponentFixture<LoadPreviousvVsitDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LoadPreviousvVsitDataComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LoadPreviousvVsitDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
