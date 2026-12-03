"""Export the trained model (StandardScaler + RandomForest) to JSON for the browser.

Run from the project folder:  .venv\\Scripts\\python tools\\export_forest.py
Writes web/public/model/forest.json. The browser recogniser (web/src/lib/localRecognizer.js)
computes the same 98 features as server.py and walks these trees, so it gives the
same letters as the server for the same hand points.
"""
import json
import os

import joblib
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL = os.path.join(ROOT, "asl_model_improved_continued.joblib")
OUT = os.path.join(ROOT, "web", "public", "model", "forest.json")


def main():
    pipe = joblib.load(MODEL)
    scaler = pipe.named_steps["standardscaler"]
    forest = pipe.named_steps["randomforestclassifier"]

    trees = []
    for est in forest.estimators_:
        t = est.tree_
        # Leaves: class probabilities, kept sparse as [classIndex, probability] pairs.
        feature, threshold, left, right, leaf = [], [], [], [], []
        for n in range(t.node_count):
            if t.children_left[n] == -1:
                v = t.value[n][0]
                v = v / v.sum()
                pairs = [[int(c), round(float(p), 5)] for c, p in enumerate(v) if p > 0]
                feature.append(-1)
                threshold.append(0)
                left.append(len(leaf))  # index into `leaf`
                right.append(-1)
                leaf.append(pairs)
            else:
                feature.append(int(t.feature[n]))
                threshold.append(float(t.threshold[n]))  # trees compare float32(x) <= this
                left.append(int(t.children_left[n]))
                right.append(int(t.children_right[n]))
        trees.append({"f": feature, "t": threshold, "l": left, "r": right, "v": leaf})

    data = {
        "classes": [str(c) for c in forest.classes_],
        "mean": scaler.mean_.tolist(),
        "scale": scaler.scale_.tolist(),
        "trees": trees,
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, separators=(",", ":"))
    print(f"{len(trees)} trees, {sum(len(t['f']) for t in trees)} nodes -> {OUT} ({os.path.getsize(OUT) / 1e6:.1f} MB)")


if __name__ == "__main__":
    main()
