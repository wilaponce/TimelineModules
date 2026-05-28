import { $ } from './utils/dom.js';
import { TimelineApp } from './core/TimelineApp.js';

$.ready(() => {
  const app = new TimelineApp();
  window.timelineApp = app;
  app.start();
});
