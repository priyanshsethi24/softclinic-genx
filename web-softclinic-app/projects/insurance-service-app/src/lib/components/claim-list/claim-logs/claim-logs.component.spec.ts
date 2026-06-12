import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClaimLogsComponent } from './claim-logs.component';

describe('ClaimLogsComponent', () => {
  let component: ClaimLogsComponent;
  let fixture: ComponentFixture<ClaimLogsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClaimLogsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ClaimLogsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
