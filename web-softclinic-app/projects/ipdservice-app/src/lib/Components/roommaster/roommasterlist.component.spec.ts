import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RoommasterListComponent } from './roommasterlist.component';

describe('RoommasterListComponent', () => {
  let component: RoommasterListComponent;
  let fixture: ComponentFixture<RoommasterListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RoommasterListComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RoommasterListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
