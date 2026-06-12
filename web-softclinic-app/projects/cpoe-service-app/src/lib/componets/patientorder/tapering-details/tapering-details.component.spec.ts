import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TaperingDetailsComponent } from './tapering-details.component';

describe('TaperingDetailsComponent', () => {
  let component: TaperingDetailsComponent;
  let fixture: ComponentFixture<TaperingDetailsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TaperingDetailsComponent]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TaperingDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
