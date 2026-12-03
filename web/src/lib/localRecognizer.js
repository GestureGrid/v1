// Letter recognition in the browser: the same 98 hand features as server.py's
// compute_features_from_landmarks, fed through the same trained random forest
// (exported to /model/forest.json by tools/export_forest.py).

let loading = null

/** Loads the model once. Resolves to the model, or null if it can't be fetched. */
export function loadForest() {
  if (!loading) {
    loading = fetch('/model/forest.json')
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null)
  }
  return loading
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const norm3 = (v) => Math.hypot(v[0], v[1], v[2])
const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const unit = (v) => {
  const n = norm3(v) + 1e-9
  return [v[0] / n, v[1] / n, v[2] / n]
}
const TIPS = [4, 8, 12, 16, 20]
const TRIPLETS = [[2, 3, 4], [5, 6, 8], [9, 10, 12], [13, 14, 16], [17, 18, 20]]

/** pts: 21 [x, y, z] points, x and y as 0-1 fractions of the image (as MediaPipe gives them). */
export function handFeatures(pts) {
  const wrist = pts[0]
  let span = 0
  for (let i = 0; i < 21; i++) for (let j = 0; j < 21; j++) span = Math.max(span, dist2(pts[i], pts[j]))
  span = Math.max(span, 1e-6)

  const f = []
  for (const p of pts) {
    const r = sub(p, wrist)
    f.push(r[0] / span, r[1] / span, r[2] / span)
  }
  for (const i of TIPS) f.push(dist2(pts[i], wrist) / span)
  for (let i = 0; i < TIPS.length; i++) {
    for (let j = i + 1; j < TIPS.length; j++) f.push(dist2(pts[TIPS[i]], pts[TIPS[j]]) / span)
  }
  for (const [a, b, c] of TRIPLETS) {
    const u1 = unit(sub(pts[a], pts[b]))
    const u2 = unit(sub(pts[c], pts[b]))
    const cos = Math.min(1, Math.max(-1, u1[0] * u2[0] + u1[1] * u2[1] + u1[2] * u2[2]))
    f.push((Math.acos(cos) * 180) / Math.PI / 180)
  }
  for (const i of TIPS) f.push(...unit(sub(pts[i], wrist)))
  return f
}

/**
 * Same output shape as the server's /predict: { pred, conf, top: [[letter, p] x3] }.
 * Probabilities are the average of every tree's leaf, as scikit-learn computes them.
 */
export function predictLetter(model, pts) {
  const x = handFeatures(pts).map((v, i) => Math.fround((v - model.mean[i]) / model.scale[i]))
  const probs = new Float64Array(model.classes.length)
  for (const tree of model.trees) {
    let n = 0
    while (tree.f[n] !== -1) n = x[tree.f[n]] <= tree.t[n] ? tree.l[n] : tree.r[n]
    for (const [c, p] of tree.v[tree.l[n]]) probs[c] += p
  }
  for (let c = 0; c < probs.length; c++) probs[c] /= model.trees.length
  const order = [...probs.keys()].sort((a, b) => probs[b] - probs[a] || a - b)
  return {
    pred: model.classes[order[0]],
    conf: probs[order[0]],
    top: order.slice(0, 3).map((c) => [model.classes[c], probs[c]]),
  }
}
