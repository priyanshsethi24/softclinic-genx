import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HlsevensplitComponent } from './hlsevensplit.component';

describe('HlsevensplitComponent', () => {
  let component: HlsevensplitComponent;
  let fixture: ComponentFixture<HlsevensplitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HlsevensplitComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HlsevensplitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
