import { Moment } from '../core/Moment.js';

export const DEFAULT_MOMENTS = [
  new Moment({
    id: 0,
    z: 300,
    side: -1,
    title: 'Reuters explainer on Hormuz control',
    pop: true,
    media: [{ type: 'youtube', url: 'https://www.youtube.com/watch?v=v0L9gCv_1kI' }]
  }),
  new Moment({
    id: 1,
    z: 700,
    side: 1,
    title: 'Direct MP4 video with poster thumbnail',
    pop: true,
    media: [{
      url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
      poster: 'https://interactive-examples.mdn.mozilla.net/media/examples/framed-droste.jpg',
      title: 'Direct MP4 sample'
    }]
  }),
  new Moment({
    id: 2,
    z: 1100,
    side: -1,
    title: 'Image media item with automatic detection',
    media: [{ url: 'https://placehold.co/1200x800/0b1220/8cd0ff?text=Image+Moment' }]
  }),
  new Moment({
    id: 3,
    z: 1500,
    side: 1,
    title: 'Another direct WebM video example',
    pop: true,
    media: [{
      url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.webm',
      poster: 'https://placehold.co/1200x800/111827/22c55e?text=Video+Poster'
    }]
  }),
  new Moment({
    id: 4,
    z: 1900,
    side: -1,
    title: 'YouTube moment stays supported',
    media: [{ type: 'youtube', url: 'https://www.youtube.com/watch?v=yLot6GxUmdw' }]
  }),
  new Moment({
    id: 5,
    z: 2300,
    side: 1,
    title: 'Blob video support via app helper',
    media: [{ url: 'https://placehold.co/1200x800/111827/8b5cf6?text=Use+addBlobVideoMoment(file,+title)' }]
  })
];
