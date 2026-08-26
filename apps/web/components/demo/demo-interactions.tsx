'use client';

import { useEffect } from 'react';

export function DemoInteractions() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-wf-site]');
    if (!root) return;

    root.classList.add('wf-js');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealItems = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));

    if (reducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            (entry.target as HTMLElement).classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        },
        { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
      );
      revealItems.forEach((item) => observer.observe(item));

      const visual = root.querySelector<HTMLElement>('[data-parallax]');
      const onPointerMove = (event: PointerEvent) => {
        if (!visual || event.pointerType === 'touch') return;
        const bounds = visual.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        visual.style.setProperty('--wf-pointer-x', `${x * 12}px`);
        visual.style.setProperty('--wf-pointer-y', `${y * 12}px`);
      };
      visual?.addEventListener('pointermove', onPointerMove);

      return () => {
        observer.disconnect();
        visual?.removeEventListener('pointermove', onPointerMove);
      };
    }

    return undefined;
  }, []);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-wf-site]');
    if (!root) return;

    const toggle = root.querySelector<HTMLButtonElement>('[data-menu-toggle]');
    const nav = root.querySelector<HTMLElement>('[data-menu]');
    const closeMenu = () => {
      toggle?.setAttribute('aria-expanded', 'false');
      nav?.classList.remove('is-open');
      document.body.classList.remove('wf-menu-open');
    };
    const onToggle = () => {
      const open = toggle?.getAttribute('aria-expanded') !== 'true';
      toggle?.setAttribute('aria-expanded', String(open));
      nav?.classList.toggle('is-open', open);
      document.body.classList.toggle('wf-menu-open', open);
    };
    toggle?.addEventListener('click', onToggle);
    nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

    const slotButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-booking-slot]'));
    const slotOutput = root.querySelector<HTMLElement>('[data-booking-selection]');
    const onSlotClick = (event: Event) => {
      const button = event.currentTarget as HTMLButtonElement;
      slotButtons.forEach((item) => {
        item.classList.toggle('is-selected', item === button);
        item.setAttribute('aria-pressed', String(item === button));
      });
      if (slotOutput) slotOutput.textContent = button.dataset.bookingSlot ?? 'Izbrani termin';
    };
    slotButtons.forEach((button) => button.addEventListener('click', onSlotClick));

    const form = root.querySelector<HTMLFormElement>('[data-demo-form]');
    const message = root.querySelector<HTMLElement>('[data-demo-form-message]');
    const onSubmit = (event: SubmitEvent) => {
      event.preventDefault();
      if (message) {
        message.hidden = false;
        message.focus();
      }
    };
    form?.addEventListener('submit', onSubmit);

    return () => {
      toggle?.removeEventListener('click', onToggle);
      nav?.querySelectorAll('a').forEach((link) => link.removeEventListener('click', closeMenu));
      slotButtons.forEach((button) => button.removeEventListener('click', onSlotClick));
      form?.removeEventListener('submit', onSubmit);
    };
  }, []);

  return null;
}
