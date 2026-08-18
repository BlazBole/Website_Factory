'use client';

import { useFormStatus } from 'react-dom';

type ConfirmSubmitButtonProps = {
  children: React.ReactNode;
  message: string;
  pendingText?: string;
};

export function ConfirmSubmitButton({
  children,
  message,
  pendingText = 'Izvajam ...',
}: ConfirmSubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      className="button button-danger"
      type="submit"
      disabled={pending}
      onClick={(event) => {
        if (!pending && !window.confirm(message)) event.preventDefault();
      }}
    >
      {pending ? pendingText : children}
    </button>
  );
}
