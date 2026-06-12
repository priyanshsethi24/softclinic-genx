import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PortlateDetailsComponent } from './portlate-details.component';

describe('PortlateDetailsComponent', () => {
  let component: PortlateDetailsComponent;
  let fixture: ComponentFixture<PortlateDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PortlateDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PortlateDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
