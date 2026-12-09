import { escapeHtml } from '../core/utils.js';
import { trapFocus } from './dom.js';
import { icon } from './icons.js';

let modalSequence = 0;

export class ModalManager {
  constructor(root) {
    this.root = root;
    this.current = null;
  }

  open({
    title = '',
    body = '',
    actions = [],
    dismissible = true,
    className = '',
    iconName = '',
    closeLabel = 'Close',
    onMount = null,
    onClose = null,
  } = {}) {
    this.close();
    const id = `modal-${++modalSequence}`;
    const previousFocus = document.activeElement;
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `<section class="modal-card ${escapeHtml(className)}" role="dialog" aria-modal="true" aria-labelledby="${id}-title">
      ${dismissible ? `<button type="button" class="modal-close icon-button" data-modal-close aria-label="${escapeHtml(closeLabel)}">${icon('close')}</button>` : ''}
      <header class="modal-header">
        ${iconName ? `<span class="modal-icon">${icon(iconName, { size: 30 })}</span>` : ''}
        <h2 id="${id}-title" class="modal-title">${escapeHtml(title)}</h2>
      </header>
      <div class="modal-body"></div>
      ${actions.length ? '<footer class="modal-actions"></footer>' : ''}
    </section>`;

    const dialog = backdrop.querySelector('.modal-card');
    const bodyNode = backdrop.querySelector('.modal-body');
    if (body instanceof Node) bodyNode.append(body);
    else bodyNode.innerHTML = body;

    let cleanupMount = null;
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      document.removeEventListener('keydown', onKeyDown);
      cleanupFocus?.();
      cleanupMount?.();
      backdrop.classList.remove('is-open');
      backdrop.classList.add('is-closing');
      const remove = () => {
        backdrop.remove();
        document.body.classList.remove('modal-open');
        if (previousFocus?.isConnected) previousFocus.focus?.();
        onClose?.();
      };
      setTimeout(remove, 160);
      if (this.current?.backdrop === backdrop) this.current = null;
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && dismissible) {
        event.preventDefault();
        close();
      }
    };

    if (actions.length) {
      const footer = backdrop.querySelector('.modal-actions');
      for (const action of actions) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `button ${action.variant ? `button-${action.variant}` : 'button-primary'}`;
        button.innerHTML = `${action.iconName ? icon(action.iconName) : ''}<span>${escapeHtml(action.label)}</span>`;
        button.addEventListener('click', async () => {
          if (button.disabled) return;
          const result = await action.onClick?.({ close, dialog });
          if (action.closeOnClick !== false && result !== false) close();
        });
        footer.append(button);
      }
    }

    backdrop.querySelectorAll('[data-modal-close]').forEach((button) => button.addEventListener('click', close));
    if (dismissible) {
      backdrop.addEventListener('click', (event) => {
        if (event.target === backdrop) close();
      });
    }

    this.root.append(backdrop);
    document.body.classList.add('modal-open');
    document.addEventListener('keydown', onKeyDown);
    const cleanupFocus = trapFocus(dialog);
    this.current = { backdrop, close, dialog };
    requestAnimationFrame(() => {
      backdrop.classList.add('is-open');
      const focusTarget = dialog.querySelector('[autofocus], input, button:not([disabled])');
      focusTarget?.focus?.();
    });
    if (onMount) cleanupMount = onMount(dialog, close) ?? null;
    return { element: dialog, close };
  }

  close() {
    this.current?.close?.();
    this.current = null;
  }
}
