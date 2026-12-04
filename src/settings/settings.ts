/** Business defaults the owner can change. Stored on this device. */
export type Settings = {
  /** GST % pre-filled on new orders and purchase orders. */
  defaultGst: number;
  /** Days after the invoice date that payment is due, pre-filled on invoices. */
  creditDays: number;
};

export const DEFAULT_SETTINGS: Settings = { defaultGst: 5, creditDays: 30 };

export type SettingsForm = { defaultGst: string; creditDays: string };

export type SettingsErrors = Partial<Record<keyof SettingsForm, string>>;

export const toForm = (settings: Settings): SettingsForm => ({
  defaultGst: String(settings.defaultGst),
  creditDays: String(settings.creditDays),
});

/** What is wrong with the typed values, by field. Empty when they can be saved. */
export function validateSettings(form: SettingsForm): SettingsErrors {
  const errors: SettingsErrors = {};
  const gst = Number(form.defaultGst);
  if (form.defaultGst.trim() === '' || !(gst >= 0 && gst <= 100)) {
    errors.defaultGst = 'Enter a percentage from 0 to 100';
  }
  const days = Number(form.creditDays);
  if (
    form.creditDays.trim() === '' ||
    !Number.isInteger(days) ||
    days < 0 ||
    days > 365
  ) {
    errors.creditDays = 'Enter whole days, from 0 to 365';
  }
  return errors;
}

/** The settings to save. Call only after `validateSettings` finds no errors. */
export const fromForm = (form: SettingsForm): Settings => ({
  defaultGst: Number(form.defaultGst),
  creditDays: Number(form.creditDays),
});

/**
 * Settings saved by an older version may lack newer fields, or hold nonsense.
 * Anything missing or unusable falls back to its default.
 */
export function normalizeSettings(saved: Partial<Settings> | null): Settings {
  const gst = saved?.defaultGst;
  const days = saved?.creditDays;
  return {
    defaultGst:
      typeof gst === 'number' && gst >= 0 && gst <= 100
        ? gst
        : DEFAULT_SETTINGS.defaultGst,
    creditDays:
      typeof days === 'number' && Number.isInteger(days) && days >= 0
        ? days
        : DEFAULT_SETTINGS.creditDays,
  };
}
