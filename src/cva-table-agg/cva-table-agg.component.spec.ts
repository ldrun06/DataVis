import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CvaTableAggComponent } from './cva-table-agg.component';

describe('CvaTableAggComponent', () => {
  let component: CvaTableAggComponent;
  let fixture: ComponentFixture<CvaTableAggComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CvaTableAggComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CvaTableAggComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
