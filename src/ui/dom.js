export function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key === 'style' && typeof value === 'object') Object.assign(node.style, value);
    else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key === 'html') node.innerHTML = value;
    else if (key === 'text') node.textContent = value;
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

export function qs(root, selector) {
  return root?.querySelector?.(selector) ?? null;
}

export function qsa(root, selector) {
  return [...(root?.querySelectorAll?.(selector) ?? [])];
}

export function on(target, event, handler, options) {
  target?.addEventListener?.(event, handler, options);
  return () => target?.removeEventListener?.(event, handler, options);
}

export function delegate(root, event, selector, handler, options) {
  const listener = (nativeEvent) => {
    const target = nativeEvent.target?.closest?.(selector);
    if (target && root.contains(target)) handler(nativeEvent, target);
  };
  root.addEventListener(event, listener, options);
  return () => root.removeEventListener(event, listener, options);
}

export function setHtml(root, html) {
  root.innerHTML = html;
  return root;
}

export function trapFocus(container) {
  const selector =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const onKeyDown = (event) => {
    if (event.key !== 'Tab') return;
    const focusable = [...container.querySelectorAll(selector)].filter(
      (node) => node.offsetParent !== null || node === document.activeElement,
    );
    if (focusable.length === 0) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
  container.addEventListener('keydown', onKeyDown);
  return () => container.removeEventListener('keydown', onKeyDown);
}

export function isTextInput(target) {
  return target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(target.tagName);
}
