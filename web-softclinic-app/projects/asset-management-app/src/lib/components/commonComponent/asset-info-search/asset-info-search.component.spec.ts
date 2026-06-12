import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssetInfoSearchComponent } from './asset-info-search.component';

describe('AssetInfoSearchComponent', () => {
  let component: AssetInfoSearchComponent;
  let fixture: ComponentFixture<AssetInfoSearchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssetInfoSearchComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssetInfoSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
