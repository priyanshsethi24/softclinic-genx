import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvoicesettlementModalComponent } from './invoicesettlement-modal.component';

describe('InvoicesettlementModalComponent', () => {
  let component: InvoicesettlementModalComponent;
  let fixture: ComponentFixture<InvoicesettlementModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InvoicesettlementModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InvoicesettlementModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
