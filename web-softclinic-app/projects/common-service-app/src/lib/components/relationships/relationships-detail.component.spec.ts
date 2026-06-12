import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RelationshipsDetailComponent } from './relationships-detail.component';

describe('RelationshipsDetailComponent', () => {
  let component: RelationshipsDetailComponent;
  let fixture: ComponentFixture<RelationshipsDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RelationshipsDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RelationshipsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
