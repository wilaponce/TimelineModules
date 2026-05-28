import { $, } from '../utils/dom.js';
import { clamp, lerp, easeOutCubic, easeOutExpo } from '../utils/math.js';
import { wrapTextLines } from '../utils/text.js';

export class ExpandedView {
  constructor(ui, overlayRoot) {
    this.ui = ui;
    this.overlayRoot = overlayRoot;
    this.state = null;
    this.activeMediaKey = null;
    this._likePath = null;
    this._sharePath = null;

    this.youtubeFrame = $.create('iframe', {
      className: 'media-overlay',
      allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
      allowFullscreen: true,
      title: 'Expanded YouTube player'
    });

    this.videoEl = $.create('video', {
      className: 'media-overlay',
      controls: true,
      playsInline: true,
      preload: 'metadata'
    });

    this.imageEl = $.create('img', {
      className: 'media-overlay',
      alt: 'Expanded media'
    });

    this.overlayRoot.append(this.youtubeFrame, this.videoEl, this.imageEl);
    this.hideAllMedia();
  }

  get isOpen() {
    return !!this.state;
  }

  get likePath() {
    if (!this._likePath) {
      this._likePath = new Path2D('M305 151.1L320 171.8L335 151.1C360 116.5 400.2 96 442.9 96C516.4 96 576 155.6 576 229.1L576 231.7C576 343.9 436.1 474.2 363.1 529.9C350.7 539.3 335.5 544 320 544C304.5 544 289.2 539.4 276.9 529.9C203.9 474.2 64 343.9 64 231.7L64 229.1C64 155.6 123.6 96 197.1 96C239.8 96 280 116.5 305 151.1z');
    }
    return this._likePath;
  }

  get sharePath() {
    if (!this._sharePath) {
      this._sharePath = new Path2D('M448 127.1C448 181 405 223.1 352 223.1C326.1 223.1 302.6 213.8 285.4 197.1L191.3 244.1C191.8 248 191.1 251.1 191.1 256C191.1 260 191.8 263.1 191.3 267.9L285.4 314.9C302.6 298.2 326.1 288 352 288C405 288 448 330.1 448 384C448 437 405 480 352 480C298.1 480 256 437 256 384C256 379.1 256.2 376 256.7 372.1L162.6 325.1C145.4 341.8 121.9 352 96 352C42.98 352 0 309 0 256C0 202.1 42.98 160 96 160C121.9 160 145.4 170.2 162.6 186.9L256.7 139.9C256.2 135.1 256 132 256 128C256 74.98 298.1 32 352 32C405 32 448 74.98 448 128L448 127.1zM95.1 287.1C113.7 287.1 127.1 273.7 127.1 255.1C127.1 238.3 113.7 223.1 95.1 223.1C78.33 223.1 63.1 238.3 63.1 255.1C63.1 273.7 78.33 287.1 95.1 287.1zM352 95.1C334.3 95.1 320 110.3 320 127.1C320 145.7 334.3 159.1 352 159.1C369.7 159.1 384 145.7 384 127.1C384 110.3 369.7 95.1 352 95.1zM352 416C369.7 416 384 401.7 384 384C384 366.3 369.7 352 352 352C334.3 352 320 366.3 320 384C320 401.7 334.3 416 352 416z');
    }
    return this._sharePath;
  }

  open(momentId, fromRect) {
    this.state = {
      momentId,
      fromRect: { ...fromRect },
      t: 0,
      closing: false,
      closeBtn: null,
      likeBtn: null,
      shareBtn: null
    };
  }

  close() {
    if (this.state) this.state.closing = true;
  }

  getCloseButton() { return this.state?.closeBtn || null; }
  getLikeButton() { return this.state?.likeBtn || null; }
  getShareButton() { return this.state?.shareBtn || null; }

  getTargetRect(viewport) {
    const availW = viewport.width - this.ui.expanded.marginX * 2;
    const availH = viewport.height - this.ui.expanded.safeTop - this.ui.expanded.safeBottom;
    const w = Math.min(this.ui.expanded.maxWidth, availW);
    const h = Math.min(this.ui.expanded.maxHeight, availH);
    const x = (viewport.width - w) / 2;
    const y = this.ui.expanded.safeTop + (availH - h) / 2;
    return { x, y, w, h };
  }

  easing(t) {
    return this.ui.expanded.anim.ease === 'easeOutExpo' ? easeOutExpo(t) : easeOutCubic(t);
  }

  hideAllMedia() {
    this.youtubeFrame.style.display = 'none';
    this.videoEl.style.display = 'none';
    this.imageEl.style.display = 'none';
    this.youtubeFrame.style.pointerEvents = 'none';
    this.videoEl.style.pointerEvents = 'none';
    this.imageEl.style.pointerEvents = 'none';
    if (this.activeMediaKey !== null) {
      this.youtubeFrame.src = 'about:blank';
      this.videoEl.pause();
      this.videoEl.removeAttribute('src');
      this.videoEl.load();
      this.imageEl.removeAttribute('src');
      this.activeMediaKey = null;
    }
  }

  syncMediaOverlay(moment, mediaRect) {
    const media = moment?.media?.[0];
    if (!media) {
      this.hideAllMedia();
      return;
    }

    const common = {
      left: `${mediaRect.x}px`,
      top: `${mediaRect.y}px`,
      width: `${mediaRect.w}px`,
      height: `${mediaRect.h}px`,
      borderRadius: `${this.ui.expanded.mediaCorner}px`
    };

    if (media.type === 'youtube' && media.embedUrl) {
      if (this.activeMediaKey !== media.embedUrl) {
        this.youtubeFrame.src = media.embedUrl;
        this.activeMediaKey = media.embedUrl;
      }
      Object.assign(this.youtubeFrame.style, common, { display: 'block', pointerEvents: 'auto' });
      this.videoEl.style.display = 'none';
      this.imageEl.style.display = 'none';
      return;
    }

    if (media.type === 'video' && media.url) {
      if (this.activeMediaKey !== media.url) {
        this.videoEl.src = media.url;
        this.videoEl.poster = media.poster || '';
        this.activeMediaKey = media.url;
      }
      Object.assign(this.videoEl.style, common, { display: 'block', pointerEvents: 'auto' });
      this.youtubeFrame.style.display = 'none';
      this.imageEl.style.display = 'none';
      return;
    }

    if (media.type === 'image' && media.url) {
      if (this.activeMediaKey !== media.url) {
        this.imageEl.src = media.url;
        this.activeMediaKey = media.url;
      }
      Object.assign(this.imageEl.style, common, { display: 'block', pointerEvents: 'auto' });
      this.youtubeFrame.style.display = 'none';
      this.videoEl.style.display = 'none';
      return;
    }

    this.hideAllMedia();
  }

  drawGlassCard(ctx, bgCanvas, rect) {
    const { x, y, w, h, r } = rect;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.clip();
    ctx.filter = `blur(${this.ui.expanded.glass.blurPx}px)`;
    ctx.drawImage(bgCanvas, 0, 0, window.innerWidth, window.innerHeight);
    ctx.filter = 'none';
    ctx.fillStyle = this.ui.expanded.glass.tint;
    ctx.fillRect(x, y, w, h);
    const hi = ctx.createLinearGradient(x, y, x, y + h);
    hi.addColorStop(0, this.ui.expanded.glass.highlight);
    hi.addColorStop(0.45, 'rgba(255,255,255,0.03)');
    hi.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = hi;
    ctx.fillRect(x, y, w, h);
    ctx.restore();

    ctx.save();
    ctx.shadowColor = this.ui.expanded.glass.shadow;
    ctx.shadowBlur = this.ui.expanded.glass.shadowBlur;
    ctx.strokeStyle = this.ui.expanded.glass.border;
    ctx.lineWidth = this.ui.expanded.glass.borderWidth;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.stroke();
    ctx.restore();
  }

  drawActionCircle(ctx, centerX, centerY, radius, bg, border) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = border;
    ctx.stroke();
    ctx.restore();
  }

  drawActionIcon(ctx, path, centerX, centerY, radius, scaleFactor, fill) {
    ctx.save();
    const base = path === this.sharePath ? 512 : 640;
    const iconSize = radius * scaleFactor;
    const iconScale = iconSize / base;
    const iconX = centerX - (base * iconScale) / 2;
    const iconY = centerY - (base * iconScale) / 2;
    ctx.translate(iconX, iconY);
    ctx.scale(iconScale, iconScale);
    ctx.fillStyle = fill;
    ctx.fill(path);
    ctx.restore();
  }

  drawTrackingPill(ctx, rect, moment) {
    const counts = moment.tracking?.snapshot?.counts || { views: 0, likes: 0, shares: 0 };
    const label = `BLOB • V ${counts.views} • S ${counts.shares} • L ${counts.likes}`;
    ctx.save();
    ctx.font = '12px system-ui';
    const width = ctx.measureText(label).width + 18;
    const x = rect.x + this.ui.expanded.inset;
    const y = rect.y + rect.h - 40;
    ctx.fillStyle = 'rgba(2,6,23,0.72)';
    ctx.beginPath();
    ctx.roundRect(x, y, width, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 9, y + 12);
    ctx.restore();
  }

  drawMediaFallback(ctx, moment, mediaRect) {
    const media = moment.media?.[0];
    const img = media?.img;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(mediaRect.x, mediaRect.y, mediaRect.w, mediaRect.h, this.ui.expanded.mediaCorner);
    ctx.clip();
    if (img && img.complete && img.naturalWidth > 0) {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const imgAR = iw / ih;
      const boxAR = mediaRect.w / mediaRect.h;
      let sx = 0, sy = 0, sw = iw, sh = ih;
      if (imgAR > boxAR) {
        sh = ih;
        sw = ih * boxAR;
        sx = (iw - sw) / 2;
      } else {
        sw = iw;
        sh = iw / boxAR;
        sy = (ih - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, mediaRect.x, mediaRect.y, mediaRect.w, mediaRect.h);
    } else {
      const pg = ctx.createLinearGradient(mediaRect.x, mediaRect.y, mediaRect.x, mediaRect.y + mediaRect.h);
      pg.addColorStop(0, 'rgba(140,208,255,0.12)');
      pg.addColorStop(1, 'rgba(0,0,0,0.22)');
      ctx.fillStyle = pg;
      ctx.fillRect(mediaRect.x, mediaRect.y, mediaRect.w, mediaRect.h);
    }
    ctx.restore();
  }

  draw(ctx, bgCanvas, moment, viewport) {
    if (!this.state || !moment) {
      this.state = null;
      this.hideAllMedia();
      return;
    }

    this.state.t += ((this.state.closing ? 0 : 1) - this.state.t) * this.ui.expanded.anim.speed;
    if (this.state.closing && this.state.t < 0.02) {
      this.state = null;
      this.hideAllMedia();
      return;
    }

    const et = this.easing(clamp(this.state.t, 0, 1));
    const from = this.state.fromRect;
    const to = this.getTargetRect(viewport);
    const rect = {
      x: lerp(from.x, to.x, et),
      y: lerp(from.y, to.y, et),
      w: lerp(from.w, to.w, et),
      h: lerp(from.h, to.h, et),
      r: lerp(Math.min(this.ui.card.radius, from.w / 6), this.ui.expanded.radius, et)
    };

    const closeX = rect.x + rect.w - (this.ui.closeBtn.inset + this.ui.closeBtn.radius);
    const closeY = rect.y + (this.ui.closeBtn.inset + this.ui.closeBtn.radius);
    const likeRadius = this.ui.closeBtn.radius;
    const shareRadius = Math.max(8, likeRadius - this.ui.share.sizeOffset);
    const gap = 10;
    const likeX = closeX - (likeRadius * 2 + 12);
    const shareX = likeX - (likeRadius + shareRadius + gap);
    this.state.closeBtn = { x: closeX, y: closeY, r: this.ui.closeBtn.radius };
    this.state.likeBtn = { x: likeX, y: closeY, r: likeRadius };
    this.state.shareBtn = { x: shareX, y: closeY, r: shareRadius };

    ctx.save();
    ctx.globalAlpha = 0.38 * et;
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(0, 0, viewport.width, viewport.height);
    ctx.restore();

    this.drawGlassCard(ctx, bgCanvas, rect);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, rect.r);
    ctx.clip();
    ctx.fillStyle = '#e5e7eb';
    ctx.font = `${this.ui.expanded.titleSize}px system-ui`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    const titleX = rect.x + this.ui.expanded.inset;
    const titleY = rect.y + this.ui.expanded.titleTop;
    const rightReserve = this.ui.closeBtn.inset + this.ui.closeBtn.radius * 6 + 54;
    const titleMaxW = Math.max(0, rect.w - this.ui.expanded.inset - rightReserve);
    const lines = wrapTextLines(ctx, moment.title, titleMaxW, this.ui.expanded.titleMaxLines);
    lines.forEach((line, index) => ctx.fillText(line, titleX, titleY + index * this.ui.expanded.titleLineHeight));
    ctx.restore();

    const mediaRect = {
      x: rect.x + this.ui.expanded.inset,
      y: rect.y + this.ui.expanded.mediaTop,
      w: Math.max(0, rect.w - this.ui.expanded.inset * 2),
      h: Math.max(0, rect.h - this.ui.expanded.mediaTop - this.ui.expanded.mediaBottomInset)
    };

    this.drawMediaFallback(ctx, moment, mediaRect);
    this.syncMediaOverlay(moment, mediaRect);
    this.drawTrackingPill(ctx, rect, moment);

    this.drawActionCircle(ctx, shareX, closeY, shareRadius, moment.tracking.shared ? this.ui.share.activeBg : this.ui.share.bg, moment.tracking.shared ? this.ui.share.activeBorder : this.ui.share.border);
    this.drawActionIcon(ctx, this.sharePath, shareX, closeY, shareRadius, this.ui.share.iconScale, moment.tracking.shared ? this.ui.share.activeFill : this.ui.share.fill);
    this.drawActionCircle(ctx, likeX, closeY, likeRadius, moment.liked ? this.ui.like.bgLiked : this.ui.like.bg, moment.liked ? this.ui.like.borderLiked : this.ui.like.border);
    this.drawActionIcon(ctx, this.likePath, likeX, closeY, likeRadius, this.ui.like.iconScale, moment.liked ? this.ui.like.fillLiked : this.ui.like.fill);

    ctx.save();
    ctx.strokeStyle = this.ui.closeBtn.stroke;
    ctx.lineWidth = this.ui.closeBtn.strokeWidth;
    ctx.beginPath();
    ctx.arc(closeX, closeY, this.ui.closeBtn.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(closeX - 5, closeY - 5);
    ctx.lineTo(closeX + 5, closeY + 5);
    ctx.moveTo(closeX + 5, closeY - 5);
    ctx.lineTo(closeX - 5, closeY + 5);
    ctx.stroke();
    ctx.restore();
  }
}
