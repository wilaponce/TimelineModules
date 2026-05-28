import { UI } from '../config/ui.js';
import { $ } from '../utils/dom.js';
import { clamp, hitCircle } from '../utils/math.js';
import { MomentStore } from './MomentStore.js';
import { Renderer } from './Renderer.js';
import { ExpandedView } from './ExpandedView.js';
import { TrackingBlobManager } from './TrackingBlobManager.js';
import { DEFAULT_MOMENTS } from '../data/defaultMoments.js';

export class TimelineApp {
  constructor({ canvasSelector = '#c', overlaySelector = '#overlayHost', moments = window.moments || DEFAULT_MOMENTS } = {}) {
    this.ui = UI;
    this.canvas = $.q(canvasSelector);
    this.overlayRoot = $.q(overlaySelector);
    this.ctx = this.canvas.getContext('2d');
    this.bgCanvas = document.createElement('canvas');
    this.bgCtx = this.bgCanvas.getContext('2d');

    this.store = new MomentStore(moments);
    this.tracking = new TrackingBlobManager();
    this.tracking.initStore(this.store.getAll());
    this.expandedView = new ExpandedView(this.ui, this.overlayRoot);
    this.renderer = new Renderer(this.ui, this.ctx, this.bgCtx, this.bgCanvas);

    this.dpr = 1;
    this.cameraZ = 0;
    this.targetZ = 0;
    this.startY = null;
    this.consumedTap = false;
    this.running = false;

    this.handleResize = this.handleResize.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
    this.handleClick = this.handleClick.bind(this);
    this.loop = this.loop.bind(this);
  }

  get viewport() {
    return { width: window.innerWidth, height: window.innerHeight };
  }

  getPointer(event) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  handleResize() {
    this.dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1));
    const { width, height } = this.viewport;
    this.canvas.width = Math.floor(width * this.dpr);
    this.canvas.height = Math.floor(height * this.dpr);
    this.bgCanvas.width = Math.floor(width * this.dpr);
    this.bgCanvas.height = Math.floor(height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.bgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  move(delta) {
    this.targetZ = clamp(this.targetZ + delta, this.ui.camera.zMin, this.ui.camera.zMax);
  }

  tryCloseAt(px, py) {
    const btn = this.expandedView.getCloseButton();
    if (!btn) return false;
    if (hitCircle(px, py, btn.x, btn.y, btn.r + this.ui.closeBtn.hitPad)) {
      this.expandedView.close();
      return true;
    }
    return false;
  }

  tryExpandedLikeAt(px, py) {
    if (!this.expandedView.isOpen) return false;
    const btn = this.expandedView.getLikeButton();
    if (!btn) return false;
    if (hitCircle(px, py, btn.x, btn.y, btn.r + this.ui.like.hitPad)) {
      const moment = this.store.findById(this.expandedView.state.momentId);
      if (moment) this.tracking.toggleLiked(moment);
      return true;
    }
    return false;
  }

  tryExpandedShareAt(px, py) {
    if (!this.expandedView.isOpen) return false;
    const btn = this.expandedView.getShareButton();
    if (!btn) return false;
    if (hitCircle(px, py, btn.x, btn.y, btn.r + this.ui.share.hitPad)) {
      const moment = this.store.findById(this.expandedView.state.momentId);
      if (moment) this.shareMoment(moment);
      return true;
    }
    return false;
  }

  toggleLikeAt(px, py) {
    if (this.expandedView.isOpen) return false;
    const visible = this.store.getVisible(this.cameraZ, this.ui.depth);
    for (let i = visible.length - 1; i >= 0; i -= 1) {
      const moment = visible[i].moment;
      const btn = moment.likeButton;
      if (btn?.visible && hitCircle(px, py, btn.x, btn.y, btn.r + this.ui.like.hitPad)) {
        this.tracking.toggleLiked(moment);
        return true;
      }
    }
    return false;
  }

  shareAt(px, py) {
    if (this.expandedView.isOpen) return false;
    const visible = this.store.getVisible(this.cameraZ, this.ui.depth);
    for (let i = visible.length - 1; i >= 0; i -= 1) {
      const moment = visible[i].moment;
      const btn = moment.shareButton;
      if (btn?.visible && hitCircle(px, py, btn.x, btn.y, btn.r + this.ui.share.hitPad)) {
        this.shareMoment(moment);
        return true;
      }
    }
    return false;
  }

  async shareMoment(moment) {
    const media = moment.media?.[0] || {};
    const url = media.url || window.location.href;
    const payload = { title: moment.title, text: moment.title, url };
    try {
      if (navigator.share) await navigator.share(payload);
      else if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
      else {
        const area = document.createElement('textarea');
        area.value = url;
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      }
      this.tracking.markShared(moment);
      return true;
    } catch (error) {
      console.warn('Share cancelled or failed', error);
      return false;
    }
  }

  addBlobVideoMoment(blobOrFile, title = 'Blob video moment', options = {}) {
    const moment = this.store.add({
      title,
      media: [{
        blob: blobOrFile,
        mimeType: blobOrFile?.type || options.mimeType || 'video/mp4',
        poster: options.poster || '',
        fileName: options.fileName || blobOrFile?.name || 'blob-video'
      }],
      pop: !!options.pop
    });
    this.tracking.sync(moment, 'blob-added');
    return moment;
  }

  handlePointerDown(event) {
    const p = this.getPointer(event);
    this.consumedTap = false;
    if (this.tryCloseAt(p.x, p.y) || this.tryExpandedLikeAt(p.x, p.y) || this.tryExpandedShareAt(p.x, p.y)) {
      this.consumedTap = true;
      this.startY = null;
      return;
    }
    this.startY = p.y;
  }

  handlePointerUp(event) {
    const p = this.getPointer(event);
    if (this.consumedTap) return;
    if (this.tryCloseAt(p.x, p.y) || this.tryExpandedLikeAt(p.x, p.y) || this.tryExpandedShareAt(p.x, p.y)) return;

    if (this.startY !== null && !this.expandedView.isOpen) {
      const dy = p.y - this.startY;
      this.startY = null;
      if (Math.abs(dy) > 50) {
        this.move(dy < 0 ? this.ui.camera.step : -this.ui.camera.step);
        return;
      }
    }
    this.startY = null;

    if (!this.expandedView.isOpen) {
      if (this.shareAt(p.x, p.y) || this.toggleLikeAt(p.x, p.y)) return;
      if (p.y < this.ui.overlay.hotZone) return this.move(this.ui.camera.step);
      if (p.y > window.innerHeight - this.ui.overlay.hotZone) return this.move(-this.ui.camera.step);
    }

    if (!this.expandedView.isOpen) {
      const visible = this.store.getVisible(this.cameraZ, this.ui.depth);
      for (let i = visible.length - 1; i >= 0; i -= 1) {
        const moment = visible[i].moment;
        const rect = moment.screen;
        if (p.x >= rect.x && p.x <= rect.x + rect.w && p.y >= rect.y && p.y <= rect.y + rect.h) {
          this.tracking.markViewed(moment);
          this.expandedView.open(moment.id, rect);
          return;
        }
      }
    }
  }

  handleClick(event) {
    const p = this.getPointer(event);
    if (this.tryCloseAt(p.x, p.y) || this.tryExpandedShareAt(p.x, p.y)) return;
    this.tryExpandedLikeAt(p.x, p.y);
  }

  attachEvents() {
    $.on(window, 'resize', this.handleResize);
    $.on(this.canvas, 'pointerdown', this.handlePointerDown);
    $.on(this.canvas, 'pointerup', this.handlePointerUp);
    $.on(this.canvas, 'click', this.handleClick);
  }

  getTrackingSnapshots() {
    return this.tracking.collect(this.store.getAll());
  }

  exportTrackingBlob() {
    return this.tracking.exportBlob(this.store.getAll());
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.handleResize();
    this.attachEvents();
    requestAnimationFrame(this.loop);
  }

  loop() {
    this.cameraZ += (this.targetZ - this.cameraZ) * this.ui.camera.lerp;
    if (Math.abs(this.targetZ - this.cameraZ) < 0.5) this.cameraZ = this.targetZ;
    this.renderer.render(this.store, this.cameraZ, this.expandedView, this.viewport);
    requestAnimationFrame(this.loop);
  }
}
