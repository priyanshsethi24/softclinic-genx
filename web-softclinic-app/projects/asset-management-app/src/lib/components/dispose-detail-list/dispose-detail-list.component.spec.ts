import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DisposeDetailListComponent } from './dispose-detail-list.component';

describe('DisposeDetailListComponent', () => {
  let component: DisposeDetailListComponent;
  let fixture: ComponentFixture<DisposeDetailListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DisposeDetailListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DisposeDetailListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
