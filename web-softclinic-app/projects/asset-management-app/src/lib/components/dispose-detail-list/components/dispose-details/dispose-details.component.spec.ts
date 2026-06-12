import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DisposeDetailsComponent } from './dispose-details.component';

describe('DisposeDetailsComponent', () => {
  let component: DisposeDetailsComponent;
  let fixture: ComponentFixture<DisposeDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DisposeDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DisposeDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
