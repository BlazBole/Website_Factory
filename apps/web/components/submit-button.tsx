'use client';

import { useFormStatus } from 'react-dom';

type SubmitButtonProps = {
  children: React.ReactNode;
  pendingText?: string;
  variant?: 'primary' | 'secondary' | 'danger';
  className?: string;
};

export function SubmitButton({
  children,
  pendingText = 'Shranjujem ...',
  variant = 'primary',
  className = '',
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      className={`button button-${variant} ${className}`.trim()}
      type="submit"
      disabled={pending}
    >
      {pending ? pendingText : children}
    </button>
  );
}
