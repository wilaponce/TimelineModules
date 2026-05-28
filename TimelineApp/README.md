# Timeline Walkway – Unified Media Support + Tracking

This build updates the project so it supports all requested media modes:

- YouTube
- direct video URLs
- images
- automatic media type detection
- HTML5 video player in the expanded card
- poster thumbnails for video files
- blob video support
- existing blob based tracking for viewed liked and shared
- share button from Font Awesome Free `share-nodes` placed left of the like button and one size smaller

## Media examples
The default moments now include:
- YouTube media
- direct MP4 and WebM video URLs
- image URLs

## Blob video support
You can add blob based video moments at runtime:

```js
const file = input.files[0]
window.timelineApp.addBlobVideoMoment(file, 'My uploaded clip', {
  poster: 'https://example.com/poster.jpg'
})
```

If you do not provide a poster the card will still work and show a video placeholder until the expanded HTML5 video player opens.

## Tracking helpers
```js
window.timelineApp.getTrackingSnapshots()
window.timelineApp.exportTrackingBlob()
```
