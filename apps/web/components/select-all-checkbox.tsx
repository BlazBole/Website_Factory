'use client';

import { useEffect, useRef } from 'react';

export function SelectAllCheckbox({ formId, fieldName }: { formId: string; fieldName: string }) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const form = document.getElementById(formId);
    const master = ref.current;
    if (!(form instanceof HTMLFormElement) || !master) return;

    const boxes = (): HTMLInputElement[] =>
      Array.from(form.querySelectorAll(`input[type="checkbox"][name="${fieldName}"]`)).filter(
        (element): element is HTMLInputElement => element instanceof HTMLInputElement,
      );

    const sync = (): void => {
      const items = boxes();
      const checked = items.filter((item) => item.checked).length;
      master.checked = items.length > 0 && checked === items.length;
      master.indeterminate = checked > 0 && checked < items.length;
    };

    const toggle = (): void => {
      for (const item of boxes()) item.checked = master.checked;
      sync();
    };

    master.addEventListener('change', toggle);
    form.addEventListener('change', sync);
    sync();
    return () => {
      master.removeEventListener('change', toggle);
      form.removeEventListener('change', sync);
    };
  }, [fieldName, formId]);

  return <input ref={ref} aria-label="Izberi vsa podjetja na strani" className="table-checkbox" type="checkbox" />;
}
