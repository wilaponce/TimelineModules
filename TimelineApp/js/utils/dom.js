export const $ = {
  q(selector, root = document) {
    return root.querySelector(selector);
  },
  on(target, eventName, handler, options) {
    if (target) target.addEventListener(eventName, handler, options);
    return target;
  },
  ready(callback) {
    if (document.readyState !== 'loading') callback();
    else document.addEventListener('DOMContentLoaded', callback, { once: true });
  },
  create(tag, props = {}) {
    const el = document.createElement(tag);
    Object.assign(el, props);
    return el;
  }
};
