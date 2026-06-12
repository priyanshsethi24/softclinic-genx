import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssetStaticMastersComponent } from './asset-static-masters.component';

describe('AssetStaticMastersComponent', () => {
  let component: AssetStaticMastersComponent;
  let fixture: ComponentFixture<AssetStaticMastersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AssetStaticMastersComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssetStaticMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
