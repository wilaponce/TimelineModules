import { fitTextEllipsis } from '../utils/text.js';

export class Renderer {
  constructor(ui, ctx, bgCtx, bgCanvas) {
    this.ui = ui;
    this.ctx = ctx;
    this.bgCtx = bgCtx;
    this.bgCanvas = bgCanvas;
    this._likePath = null;
    this._sharePath = null;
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

  drawPath(gctx, viewport) {
    const nearW = viewport.width * this.ui.walkway.laneNear;
    const farW = viewport.width * this.ui.walkway.laneFar;
    const hy = viewport.height * this.ui.walkway.horizon;

    gctx.beginPath();
    gctx.moveTo((viewport.width - nearW) / 2, viewport.height);
    gctx.lineTo((viewport.width + nearW) / 2, viewport.height);
    gctx.lineTo((viewport.width + farW) / 2, hy);
    gctx.lineTo((viewport.width - farW) / 2, hy);
    gctx.closePath();

    const grad = gctx.createLinearGradient(0, viewport.height, 0, hy);
    grad.addColorStop(0, '#2b3446');
    grad.addColorStop(1, '#0e1116');
    gctx.fillStyle = grad;
    gctx.fill();
  }

  drawMediaPlaceholder(gctx, media, tx, ty, tw, th, scale) {
    const grad = gctx.createLinearGradient(tx, ty, tx, ty + th);
    grad.addColorStop(0, this.ui.mediaThumb.placeholderBgTop);
    grad.addColorStop(1, this.ui.mediaThumb.placeholderBgBottom);
    gctx.fillStyle = grad;
    gctx.fillRect(tx, ty, tw, th);

    const accent = media.type === 'youtube'
      ? this.ui.mediaThumb.youtubeAccent
      : media.type === 'video'
        ? this.ui.mediaThumb.videoAccent
        : this.ui.mediaThumb.imageAccent;

    const badgeW = Math.max(68, 82 * scale);
    const badgeH = Math.max(18, 24 * scale);
    const badgeX = tx + 10 * scale;
    const badgeY = ty + 10 * scale;
    gctx.fillStyle = accent;
    gctx.beginPath();
    gctx.roundRect(badgeX, badgeY, badgeW, badgeH, 10 * scale);
    gctx.fill();

    gctx.fillStyle = '#ffffff';
    gctx.font = `bold ${Math.max(10, 10 * scale)}px system-ui`;
    gctx.textBaseline = 'middle';
    gctx.fillText(media.type.toUpperCase(), badgeX + 11 * scale, badgeY + badgeH / 2);

    if (media.type !== 'image') {
      const playX = tx + tw / 2;
      const playY = ty + th / 2;
      gctx.fillStyle = 'rgba(255,255,255,0.95)';
      gctx.beginPath();
      gctx.moveTo(playX - 8 * scale, playY - 11 * scale);
      gctx.lineTo(playX + 11 * scale, playY);
      gctx.lineTo(playX - 8 * scale, playY + 11 * scale);
      gctx.closePath();
      gctx.fill();
    }
  }

  drawMediaThumb(gctx, moment, cw, ch, scale, dz) {
    if (scale < this.ui.mediaThumb.minVisibleScale) return;
    const inset = this.ui.mediaThumb.inset * scale;
    const footerH = dz < this.ui.depth.textVisibleZ ? this.ui.footer.height * scale : 0;
    const tx = inset;
    const ty = inset;
    const tw = Math.max(0, cw - inset * 2);
    const th = Math.max(0, ch - inset * 2 - footerH);
    if (tw <= 0 || th <= 0) return;

    gctx.save();
    gctx.beginPath();
    gctx.roundRect(tx, ty, tw, th, this.ui.mediaThumb.corner * scale);
    gctx.clip();

    const media = moment.media?.[0];
    const img = media?.img;
    if (img && img.complete && img.naturalWidth > 0) {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const imgAR = iw / ih;
      const boxAR = tw / th;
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
      gctx.drawImage(img, sx, sy, sw, sh, tx, ty, tw, th);
    } else if (media) {
      this.drawMediaPlaceholder(gctx, media, tx, ty, tw, th, scale);
    } else {
      const pg = gctx.createLinearGradient(tx, ty, tx, ty + th);
      pg.addColorStop(0, 'rgba(140,208,255,0.12)');
      pg.addColorStop(1, 'rgba(0,0,0,0.28)');
      gctx.fillStyle = pg;
      gctx.fillRect(tx, ty, tw, th);
    }

    const og = gctx.createLinearGradient(tx, ty, tx, ty + th);
    og.addColorStop(0, this.ui.mediaThumb.overlayTop);
    og.addColorStop(1, this.ui.mediaThumb.overlayBottom);
    gctx.fillStyle = og;
    gctx.fillRect(tx, ty, tw, th);
    gctx.restore();
  }

  drawActionCircle(gctx, centerX, centerY, radius, bg, border) {
    gctx.save();
    gctx.shadowColor = 'rgba(0,0,0,0.28)';
    gctx.shadowBlur = 12;
    gctx.fillStyle = bg;
    gctx.beginPath();
    gctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    gctx.fill();
    gctx.lineWidth = 1.8;
    gctx.strokeStyle = border;
    gctx.stroke();
    gctx.restore();
  }

  drawActionIcon(gctx, path, centerX, centerY, radius, scaleFactor, fill) {
    gctx.save();
    const base = path === this.sharePath ? 512 : 640;
    const iconSize = radius * scaleFactor;
    const iconScale = iconSize / base;
    const iconX = centerX - (base * iconScale) / 2;
    const iconY = centerY - (base * iconScale) / 2;
    gctx.translate(iconX, iconY);
    gctx.scale(iconScale, iconScale);
    gctx.fillStyle = fill;
    gctx.fill(path);
    gctx.restore();
  }

  drawLikeAndShareButtons(gctx, moment, cw, ch, scale) {
    if (scale < this.ui.like.minVisibleScale) {
      moment.likeButton = { x: 0, y: 0, r: 0, visible: false };
      moment.shareButton = { x: 0, y: 0, r: 0, visible: false };
      return null;
    }

    const likeRadius = Math.max(10, this.ui.like.radius * scale);
    const shareRadius = Math.max(8, likeRadius - this.ui.share.sizeOffset);
    const pad = Math.max(8, this.ui.like.pad * scale);
    const gap = Math.max(6, this.ui.share.gap * scale);

    const likeCenterX = cw - pad - likeRadius;
    const likeCenterY = ch - pad - likeRadius;
    const shareCenterX = likeCenterX - likeRadius - shareRadius - gap;
    const shareCenterY = likeCenterY;

    moment.likeButton = { x: likeCenterX + moment.screen.x, y: likeCenterY + moment.screen.y, r: likeRadius, visible: true };
    moment.shareButton = { x: shareCenterX + moment.screen.x, y: shareCenterY + moment.screen.y, r: shareRadius, visible: true };

    this.drawActionCircle(
      gctx,
      shareCenterX,
      shareCenterY,
      shareRadius,
      moment.tracking.shared ? this.ui.share.activeBg : this.ui.share.bg,
      moment.tracking.shared ? this.ui.share.activeBorder : this.ui.share.border
    );
    this.drawActionIcon(
      gctx,
      this.sharePath,
      shareCenterX,
      shareCenterY,
      shareRadius,
      this.ui.share.iconScale,
      moment.tracking.shared ? this.ui.share.activeFill : this.ui.share.fill
    );

    this.drawActionCircle(
      gctx,
      likeCenterX,
      likeCenterY,
      likeRadius,
      moment.liked ? this.ui.like.bgLiked : this.ui.like.bg,
      moment.liked ? this.ui.like.borderLiked : this.ui.like.border
    );
    this.drawActionIcon(
      gctx,
      this.likePath,
      likeCenterX,
      likeCenterY,
      likeRadius,
      this.ui.like.iconScale,
      moment.liked ? this.ui.like.fillLiked : this.ui.like.fill
    );

    return { reservedWidth: likeRadius * 2 + shareRadius * 2 + gap + pad * 1.5 };
  }

  drawMoment(gctx, moment, cameraZ, viewport) {
    const dz = moment.z - cameraZ;
    if (dz < this.ui.depth.zNear || dz > this.ui.depth.zFar) return;

    const t = dz / this.ui.depth.zFar;
    const scale = Math.pow(1 - t, this.ui.card.scalePower);
    const laneW = viewport.width * (this.ui.walkway.laneNear * Math.pow(1 - t, 1.6) + this.ui.walkway.laneFar * t);
    const x = viewport.width / 2 + moment.side * laneW * this.ui.card.sideOffset;
    const y = viewport.height - Math.pow(dz, this.ui.card.yCurvePower) * this.ui.card.yCurveScale;
    const cw = this.ui.card.width * scale;
    const ch = this.ui.card.height * scale;
    moment.screen = { x: x - cw / 2, y: y - ch, w: cw, h: ch };

    gctx.save();
    gctx.globalAlpha = Math.max(0.18, 1 - t);
    if (moment.pop && dz < this.ui.card.popGlowZ) {
      gctx.shadowColor = '#8cd0ff';
      gctx.shadowBlur = 30 * scale;
    }

    gctx.translate(moment.screen.x, moment.screen.y);
    gctx.fillStyle = '#111827';
    gctx.strokeStyle = moment.pop ? '#8cd0ff' : '#2a2f3a';
    gctx.lineWidth = 2;
    gctx.beginPath();
    gctx.roundRect(0, 0, cw, ch, this.ui.card.radius * scale);
    gctx.fill();
    gctx.stroke();
    gctx.clip();
    gctx.shadowBlur = 0;

    this.drawMediaThumb(gctx, moment, cw, ch, scale, dz);

    let actionMeta = null;
    if (dz < this.ui.depth.textVisibleZ) {
      const fh = this.ui.footer.height * scale;
      gctx.fillStyle = this.ui.footer.bg;
      gctx.fillRect(0, ch - fh, cw, fh);
      actionMeta = this.drawLikeAndShareButtons(gctx, moment, cw, ch, scale);

      const fontSize = this.ui.footer.fontSize * scale;
      gctx.fillStyle = '#e5e7eb';
      gctx.font = `${fontSize}px system-ui`;
      gctx.textBaseline = 'middle';
      gctx.textAlign = 'left';
      const padX = this.ui.footer.paddingX * scale;
      const reserve = actionMeta ? actionMeta.reservedWidth : this.ui.footer.paddingRight * scale;
      const maxTextW = Math.max(0, cw - padX - reserve);
      gctx.fillText(fitTextEllipsis(gctx, moment.title, maxTextW), padX, ch - fh / 2);
    } else {
      actionMeta = this.drawLikeAndShareButtons(gctx, moment, cw, ch, scale);
    }

    if (!actionMeta) {
      moment.likeButton = { x: 0, y: 0, r: 0, visible: false };
      moment.shareButton = { x: 0, y: 0, r: 0, visible: false };
    }

    gctx.restore();
  }

  drawOverlay(viewport) {
    this.ctx.save();
    this.ctx.fillStyle = this.ui.overlay.arrowColor;
    this.ctx.font = this.ui.overlay.arrowFont;
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'alphabetic';
    this.ctx.fillText('▲', viewport.width / 2, this.ui.overlay.arrowPadTop);
    this.ctx.fillText('▼', viewport.width / 2, viewport.height - this.ui.overlay.arrowPadBottom);
    this.ctx.restore();
  }

  render(store, cameraZ, expandedView, viewport) {
    this.bgCtx.clearRect(0, 0, viewport.width, viewport.height);
    this.drawPath(this.bgCtx, viewport);
    const visible = store.getVisible(cameraZ, this.ui.depth);
    visible.forEach(({ moment }) => this.drawMoment(this.bgCtx, moment, cameraZ, viewport));

    this.ctx.clearRect(0, 0, viewport.width, viewport.height);
    this.ctx.drawImage(this.bgCanvas, 0, 0, viewport.width, viewport.height);
    this.drawOverlay(viewport);

    if (expandedView.isOpen) {
      const moment = store.findById(expandedView.state.momentId);
      expandedView.draw(this.ctx, this.bgCanvas, moment, viewport);
    }

    return visible;
  }
}
