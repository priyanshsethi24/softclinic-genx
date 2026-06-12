import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HlsevensplitDetailComponent } from './hlsevensplit-detail.component';

describe('HlsevensplitDetailComponent', () => {
  let component: HlsevensplitDetailComponent;
  let fixture: ComponentFixture<HlsevensplitDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ HlsevensplitDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HlsevensplitDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
