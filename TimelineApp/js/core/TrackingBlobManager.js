export class TrackingBlobManager {
  constructor(storageKey = 'timelineWalkwayTrackingBlobStore') {
    this.storageKey = storageKey;
  }

  loadStore() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  saveStore(store) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(store));
    } catch (error) {
      console.warn('Tracking store save failed', error);
    }
  }

  hydrate(moment) {
    const store = this.loadStore();
    const saved = store[moment.id];
    if (!saved) return;
    moment.tracking = {
      ...moment.tracking,
      viewed: !!saved.viewed,
      liked: !!saved.liked,
      shared: !!saved.shared,
      counts: {
        views: Number.isFinite(saved?.counts?.views) ? saved.counts.views : 0,
        likes: Number.isFinite(saved?.counts?.likes) ? saved.counts.likes : 0,
        shares: Number.isFinite(saved?.counts?.shares) ? saved.counts.shares : 0
      },
      lastAction: typeof saved.lastAction === 'string' ? saved.lastAction : null,
      lastUpdatedAt: typeof saved.lastUpdatedAt === 'string' ? saved.lastUpdatedAt : null,
      blob: null,
      blobUrl: null,
      snapshot: null
    };
    moment.liked = moment.tracking.liked;
  }

  initStore(moments = []) {
    moments.forEach((moment) => {
      this.hydrate(moment);
      this.sync(moment, 'init');
    });
  }

  buildSnapshot(moment) {
    return {
      id: moment.id,
      title: moment.title,
      viewed: moment.tracking.viewed,
      liked: moment.tracking.liked,
      shared: moment.tracking.shared,
      counts: { ...moment.tracking.counts },
      lastAction: moment.tracking.lastAction,
      lastUpdatedAt: moment.tracking.lastUpdatedAt,
      mediaUrl: moment.media?.[0]?.url || null,
      mediaType: moment.media?.[0]?.type || null,
      blobUrl: moment.tracking.blobUrl || null
    };
  }

  sync(moment, action = 'sync') {
    if (moment.tracking.blobUrl) URL.revokeObjectURL(moment.tracking.blobUrl);
    moment.tracking.lastAction = action;
    moment.tracking.lastUpdatedAt = new Date().toISOString();
    moment.tracking.liked = !!moment.liked;

    const snapshot = this.buildSnapshot(moment);
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const blobUrl = URL.createObjectURL(blob);

    moment.tracking.snapshot = { ...snapshot, blobUrl };
    moment.tracking.blob = blob;
    moment.tracking.blobUrl = blobUrl;

    const store = this.loadStore();
    store[moment.id] = moment.tracking.snapshot;
    this.saveStore(store);
    return moment.tracking.snapshot;
  }

  markViewed(moment) {
    moment.tracking.viewed = true;
    moment.tracking.counts.views += 1;
    return this.sync(moment, 'viewed');
  }

  toggleLiked(moment) {
    moment.liked = !moment.liked;
    if (moment.liked) moment.tracking.counts.likes += 1;
    return this.sync(moment, 'liked');
  }

  markShared(moment) {
    moment.tracking.shared = true;
    moment.tracking.counts.shares += 1;
    return this.sync(moment, 'shared');
  }

  collect(moments = []) {
    return moments.map((moment) => moment.tracking.snapshot || this.buildSnapshot(moment));
  }

  exportBlob(moments = []) {
    return new Blob([JSON.stringify(this.collect(moments), null, 2)], { type: 'application/json' });
  }
}
