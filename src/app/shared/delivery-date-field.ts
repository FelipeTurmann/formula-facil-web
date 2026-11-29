import { Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DATE_LOCALE, MAT_NATIVE_DATE_FORMATS, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerIntl, MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FieldError } from './field-error';
import { calendarDate, pharmacyToday } from './forms';

@Component({
  selector: 'ff-delivery-date-field',
  imports: [
    ReactiveFormsModule, MatButtonModule, MatDatepickerModule, MatFormFieldModule,
    MatInputModule, FieldError
  ],
  providers: [
    ...provideNativeDateAdapter({
      ...MAT_NATIVE_DATE_FORMATS,
      display: {
        ...MAT_NATIVE_DATE_FORMATS.display,
        dateInput: { day: '2-digit', month: '2-digit', year: 'numeric' }
      }
    }),
    { provide: MAT_DATE_LOCALE, useValue: 'pt-BR' },
    {
      provide: MatDatepickerIntl,
      useFactory: () => Object.assign(new MatDatepickerIntl(), {
        calendarLabel: 'Calendário da previsão de entrega',
        openCalendarLabel: 'Abrir calendário',
        closeCalendarLabel: 'Fechar calendário',
        prevMonthLabel: 'Mês anterior',
        nextMonthLabel: 'Próximo mês',
        prevYearLabel: 'Ano anterior',
        nextYearLabel: 'Próximo ano',
        prevMultiYearLabel: 'Anos anteriores',
        nextMultiYearLabel: 'Próximos anos',
        switchToMonthViewLabel: 'Escolher dia',
        switchToMultiYearViewLabel: 'Escolher mês e ano'
      })
    }
  ],
  styles: [':host { display: block; min-width: 0; }', 'input[readonly] { cursor: pointer; }'],
  template: `
    <mat-form-field appearance="outline" floatLabel="always">
      <mat-label>{{ label() }}</mat-label>
      <input matInput readonly placeholder="dd/mm/aaaa" [matDatepicker]="picker" [formControl]="control()" [min]="minDate"
        (click)="picker.open()" (keydown.enter)="$event.preventDefault(); picker.open()"
        (keydown.space)="$event.preventDefault(); picker.open()" />
      @if (control().value) {
        <button mat-icon-button matSuffix type="button" aria-label="Limpar previsão" (click)="clear()">
          <span aria-hidden="true">×</span>
        </button>
      }
      <mat-datepicker-toggle matSuffix [for]="picker" />
      <mat-datepicker #picker [startAt]="control().value ?? minDate" />
      <mat-error><ff-field-error [control]="control()" /></mat-error>
    </mat-form-field>
  `
})
export class DeliveryDateField {
  readonly control = input.required<FormControl<Date | null>>();
  readonly label = input('Previsão de entrega');
  readonly minDate = calendarDate(pharmacyToday());

  clear(): void {
    this.control().setValue(null);
    this.control().markAsDirty();
  }
}
