import type { Design } from '../catalog/types';
import { parseDeliveryDate } from '../orders/dates';
import type { Karigar, NewJobSlip, NewKarigar } from './types';

export type KarigarErrors = { name?: string; phone?: string };

export function validateKarigar(form: NewKarigar): KarigarErrors {
  const errors: KarigarErrors = {};
  if (!form.name.trim()) {
    errors.name = 'Karigar name is required';
  }
  if (form.phone && !/^\d{10}$/.test(form.phone)) {
    errors.phone = 'Enter a 10-digit mobile number';
  }
  return errors;
}

export type JobForm = {
  design: Design | null;
  karigar: Karigar | null;
  jobType: string;
  qty: string;
  rate: string;
  dueText: string;
  materials: string;
  instructions: string;
};

export const EMPTY_JOB_FORM: JobForm = {
  design: null,
  karigar: null,
  jobType: 'Stitching',
  qty: '',
  rate: '',
  dueText: '',
  materials: '',
  instructions: '',
};

export type JobErrors = {
  design?: string;
  karigar?: string;
  qty?: string;
  rate?: string;
  dueDate?: string;
};

export function validateJob(form: JobForm, today: Date): JobErrors {
  const errors: JobErrors = {};
  if (!form.design) {
    errors.design = 'Select a design';
  }
  if (!form.karigar) {
    errors.karigar = 'Select a karigar';
  }
  const qty = Number(form.qty);
  if (!Number.isInteger(qty) || qty <= 0) {
    errors.qty = 'Enter the number of pieces';
  }
  if (form.rate && !(Number(form.rate) >= 0)) {
    errors.rate = 'Enter a valid rate';
  }
  if (form.dueText.trim() && !parseDeliveryDate(form.dueText, today)) {
    errors.dueDate = 'Use DD/MM/YYYY, today or later';
  }
  return errors;
}

/** Call only after `validateJob` found no errors. */
export function toNewJob(form: JobForm, today: Date): NewJobSlip {
  const design = form.design as Design;
  const karigar = form.karigar as Karigar;
  return {
    designId: design.id,
    designName: design.name,
    karigarId: karigar.id,
    karigarName: karigar.name,
    jobType: form.jobType,
    qty: Number(form.qty),
    rate: Number(form.rate) || 0,
    dueDate: parseDeliveryDate(form.dueText, today) ?? '',
    instructions: form.instructions.trim(),
    materials: form.materials.trim(),
  };
}
