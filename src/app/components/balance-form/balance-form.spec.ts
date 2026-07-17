import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BalanceForm } from './balance-form';

describe('BalanceForm', () => {
  let component: BalanceForm;
  let fixture: ComponentFixture<BalanceForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BalanceForm],
    }).compileComponents();

    fixture = TestBed.createComponent(BalanceForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
