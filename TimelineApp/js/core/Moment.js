import { normalizeMedia } from '../utils/media.js';

export class Moment {
  constructor(data = {}, index = 0) {
    this.id = index;
    this.z = 0;
    this.side = 1;
    this.title = '';
    this.pop = false;
    this.liked = false;
    this.media = [];
    this.screen = { x: 0, y: 0, w: 0, h: 0 };
    this.likeButton = { x: 0, y: 0, r: 0, visible: false };
    this.shareButton = { x: 0, y: 0, r: 0, visible: false };
    this.tracking = {
      viewed: false,
      liked: false,
      shared: false,
      counts: { views: 0, likes: 0, shares: 0 },
      lastAction: null,
      lastUpdatedAt: null,
      blob: null,
      blobUrl: null,
      snapshot: null
    };
    this.assign(data, index);
  }

  assign(data = {}, index = 0) {
    const m = data && typeof data === 'object' ? data : {};
    this.id = m.id ?? this.id ?? index;
    this.z = Number.isFinite(m.z) ? m.z : this.z;
    this.side = m.side === -1 ? -1 : 1;
    this.title = typeof m.title === 'string' ? m.title : this.title;
    this.pop = !!m.pop;
    this.liked = !!(m?.tracking?.liked ?? m.liked);
    this.media = Array.isArray(m.media) ? m.media.map((item, idx) => normalizeMedia(item, idx)) : [];
    this.tracking = {
      viewed: !!m?.tracking?.viewed,
      liked: this.liked,
      shared: !!m?.tracking?.shared,
      counts: {
        views: Number.isFinite(m?.tracking?.counts?.views) ? m.tracking.counts.views : 0,
        likes: Number.isFinite(m?.tracking?.counts?.likes) ? m.tracking.counts.likes : (this.liked ? 1 : 0),
        shares: Number.isFinite(m?.tracking?.counts?.shares) ? m.tracking.counts.shares : 0
      },
      lastAction: typeof m?.tracking?.lastAction === 'string' ? m.tracking.lastAction : null,
      lastUpdatedAt: typeof m?.tracking?.lastUpdatedAt === 'string' ? m.tracking.lastUpdatedAt : null,
      blob: null,
      blobUrl: null,
      snapshot: null
    };
    this.prepareMedia();
    return this;
  }

  prepareMedia() {
    this.media.forEach((item) => {
      const imageUrl = item.poster || item.thumbUrl || (item.type === 'image' ? item.url : '');
      if (imageUrl && (!item.img || !(item.img instanceof Image))) {
        item.img = new Image();
        item.img.decoding = 'async';
        item.img.referrerPolicy = 'no-referrer';
        item.img.src = imageUrl;
      }
    });
  }

  static from(data = {}, index = 0) {
    return data instanceof Moment ? data : new Moment(data, index);
  }
}
