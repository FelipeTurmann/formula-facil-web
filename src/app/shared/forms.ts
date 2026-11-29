import { AbstractControl, FormGroup, ValidationErrors } from '@angular/forms';
import { environment } from '../../environments/environment';
export function phoneValidator(control:AbstractControl):ValidationErrors|null {
  if(!control.value)return null;
  const raw=String(control.value);
  if(!/^[+0-9(). \-]+$/.test(raw))return {phone:true};
  let digits=raw.replace(/\D/g,'');if(digits.length>11&&digits.startsWith('55'))digits=digits.slice(2);
  return /^[1-9][1-9](?:[2-5]\d{7}|9\d{8})$/.test(digits)?null:{phone:true};
}
export function applyFieldErrors(form:FormGroup,error:{error?:{fieldErrors?:{field:string;message:string}[]}}):void {
  for(const field of error.error?.fieldErrors??[])form.get(field.field)?.setErrors({server:field.message});
}
export function pharmacyToday(zone=environment.pharmacyTimezone):string {
  const p=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  return ['year','month','day'].map(t=>p.find(v=>v.type===t)?.value).join('-');
}
export function calendarDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function isoCalendarDate(date: Date | null): string | null {
  if (!date) return null;
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function futureDate(control: AbstractControl<Date | null>): ValidationErrors | null {
  const date = isoCalendarDate(control.value);
  return date && date < pharmacyToday() ? { past: true } : null;
}
