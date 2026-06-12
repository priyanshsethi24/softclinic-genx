import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AllegrycategoryDetailComponent } from './allegrycategory-detail.component';

describe('AllegrycategoryDetailComponent', () => {
  let component: AllegrycategoryDetailComponent;
  let fixture: ComponentFixture<AllegrycategoryDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AllegrycategoryDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AllegrycategoryDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
