'use client';

import { useEffect } from 'react';

export function DemoInteractions() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-wf-site]');
    if (!root) return;

    root.classList.add('wf-js');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealItems = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));

    let revealObserver: IntersectionObserver | null = null;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
    } else {
      revealObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            (entry.target as HTMLElement).classList.add('is-visible');
            revealObserver?.unobserve(entry.target);
          }
        },
        { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
      );
      revealItems.forEach((item) => revealObserver?.observe(item));
    }

    const header = root.querySelector<HTMLElement>('[data-header]');
    const updateHeader = () => header?.classList.toggle('is-scrolled', window.scrollY > 24);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });

    const visual = root.querySelector<HTMLElement>('[data-parallax]');
    const onPointerMove = (event: PointerEvent) => {
      if (!visual || reducedMotion || event.pointerType === 'touch') return;
      const bounds = visual.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      visual.style.setProperty('--wf-pointer-x', `${x * 12}px`);
      visual.style.setProperty('--wf-pointer-y', `${y * 12}px`);
    };
    const resetParallax = () => {
      visual?.style.removeProperty('--wf-pointer-x');
      visual?.style.removeProperty('--wf-pointer-y');
    };
    visual?.addEventListener('pointermove', onPointerMove);
    visual?.addEventListener('pointerleave', resetParallax);

    const serviceCards = Array.from(root.querySelectorAll<HTMLElement>('[data-service-card]'));
    const cardCleanups: Array<() => void> = [];
    if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
      serviceCards.forEach((card) => {
        const onCardMove = (event: PointerEvent) => {
          const bounds = card.getBoundingClientRect();
          const x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
          const y = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height));
          card.style.setProperty('--wf-card-x', `${x * 100}%`);
          card.style.setProperty('--wf-card-y', `${y * 100}%`);
          card.style.setProperty('--wf-card-rx', `${(0.5 - y) * 3.2}deg`);
          card.style.setProperty('--wf-card-ry', `${(x - 0.5) * 3.2}deg`);
        };
        const onCardLeave = () => {
          card.style.setProperty('--wf-card-rx', '0deg');
          card.style.setProperty('--wf-card-ry', '0deg');
        };
        card.addEventListener('pointermove', onCardMove);
        card.addEventListener('pointerleave', onCardLeave);
        cardCleanups.push(() => {
          card.removeEventListener('pointermove', onCardMove);
          card.removeEventListener('pointerleave', onCardLeave);
        });
      });
    }

    return () => {
      revealObserver?.disconnect();
      window.removeEventListener('scroll', updateHeader);
      visual?.removeEventListener('pointermove', onPointerMove);
      visual?.removeEventListener('pointerleave', resetParallax);
      cardCleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-wf-site]');
    if (!root) return;

    const toggle = root.querySelector<HTMLButtonElement>('[data-menu-toggle]');
    const nav = root.querySelector<HTMLElement>('[data-menu]');
    const menuLabel = toggle?.querySelector<HTMLElement>('.wf-menu-label');
    let focusBeforeMenu: HTMLElement | null = null;

    const focusableItems = () => Array.from(
      nav?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? [],
    );

    const closeMenu = (restoreFocus = false) => {
      toggle?.setAttribute('aria-expanded', 'false');
      toggle?.setAttribute('aria-label', 'Odpri glavni meni');
      if (menuLabel) menuLabel.textContent = 'Meni';
      nav?.classList.remove('is-open');
      document.body.classList.remove('wf-menu-open');
      if (restoreFocus) focusBeforeMenu?.focus();
    };

    const openMenu = () => {
      focusBeforeMenu = document.activeElement instanceof HTMLElement ? document.activeElement : toggle;
      toggle?.setAttribute('aria-expanded', 'true');
      toggle?.setAttribute('aria-label', 'Zapri glavni meni');
      if (menuLabel) menuLabel.textContent = 'Zapri';
      nav?.classList.add('is-open');
      document.body.classList.add('wf-menu-open');
      window.setTimeout(() => focusableItems()[0]?.focus(), 90);
    };

    const onToggle = () => {
      const shouldOpen = toggle?.getAttribute('aria-expanded') !== 'true';
      if (shouldOpen) openMenu();
      else closeMenu(true);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (toggle?.getAttribute('aria-expanded') !== 'true') return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu(true);
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusableItems();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    const onResize = () => {
      if (window.innerWidth > 860) closeMenu(false);
    };

    const menuLinks = Array.from(nav?.querySelectorAll<HTMLAnchorElement>('a') ?? []);
    const onMenuLinkClick = () => closeMenu(false);

    toggle?.addEventListener('click', onToggle);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize, { passive: true });
    menuLinks.forEach((link) => link.addEventListener('click', onMenuLinkClick));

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
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      menuLinks.forEach((link) => link.removeEventListener('click', onMenuLinkClick));
      slotButtons.forEach((button) => button.removeEventListener('click', onSlotClick));
      form?.removeEventListener('submit', onSubmit);
      document.body.classList.remove('wf-menu-open');
    };
  }, []);

  return null;
}
