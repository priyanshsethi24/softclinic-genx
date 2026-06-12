import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WardmasterListComponent } from './wardmasterlist.component';

describe('WardmasterListComponent', () => {
  let component: WardmasterListComponent;
  let fixture: ComponentFixture<WardmasterListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WardmasterListComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WardmasterListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
