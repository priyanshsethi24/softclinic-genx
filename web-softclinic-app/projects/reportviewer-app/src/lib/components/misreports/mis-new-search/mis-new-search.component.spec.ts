import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MisNewSearchComponent } from './mis-new-search.component';

describe('MisNewSearchComponent', () => {
  let component: MisNewSearchComponent;
  let fixture: ComponentFixture<MisNewSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MisNewSearchComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MisNewSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
