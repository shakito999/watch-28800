// Hand tracking on its own thread, so that drawing never waits for it. Classic worker: the wasm loader needs importScripts.
let T = null, c = null, g = null;
onmessage = async ({ data: m }) => {
  try {
    if (m.load) {
      const { FilesetResolver, HandLandmarker } = await import(m.base + 'vision_bundle.mjs');
      T = await HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(m.base + 'wasm'), m.options);
      postMessage({ ready: true }); return;
    }
    const w = m.bmp.width, h = m.bmp.height;
    if (!c || c.width !== w || c.height !== h) { c = new OffscreenCanvas(w, h); g = c.getContext('2d', { willReadFrequently: true }); }
    g.drawImage(m.bmp, 0, 0); m.bmp.close();
    const r = T.detectForVideo(g.getImageData(0, 0, w, h), m.t);
    postMessage({ r: { landmarks: r.landmarks, worldLandmarks: r.worldLandmarks, handedness: r.handedness ?? r.handednesses } });
  } catch (e) { postMessage({ error: String(e?.message ?? e).slice(0, 120) }); }
};
