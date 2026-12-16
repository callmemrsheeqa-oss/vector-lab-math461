# Vector Lab · MATH 461

An interactive laboratory for **Fundamentals of Machine Learning** by Ateeq Ur Rehman, BS Mathematics, Semester VII, CASPAM, Bahauddin Zakariya University, Multan.

## Try an experiment

Open `index.html` in a modern browser. No build, API key, or paid subscription is required.

1. **Labs → Linear regression** — reset the model, step through gradient descent and track training MSE. Save a baseline and change the learning rate.
2. **Datasets → Iris** — compare the distribution of petal length before and after standardization.
3. **Compare → Digits** — inspect class-level errors and macro F1 across four classifiers on the same held-out observations.
4. **Project** — draw a digit, inspect the nearest training images and change the number of neighbors.

## Course guide

The course contains 19 topics, 11 experiment pages, 30 practice questions and Python examples. Labs include interactive 2D plots, rotatable 3D views on selected methods, step controls and what-if comparisons.

| File | Purpose |
| --- | --- |
| index.html, style.css | Navigation, layout and responsive styling |
| app.js | Lessons, quiz, dataset explorer, evaluation and digit reader |
| lab.js | Canvas rendering and browser-side algorithms |
| course.js | Mathematical explanations and exercises |
| reproduce.py | Dataset preparation, model fitting and evaluation |
| data.js | Generated observations, split indices, predictions and embeddings |

## Reproduce the results

With Python 3.12 installed, run from the repository root:

```sh
python -m pip install numpy scikit-learn==1.8.0
python reproduce.py
```

This regenerates data.js. A stratified split reserves 25% for testing (seed 42). Scaling is fitted only on training rows. The comparison uses 3-NN, 7-NN, a depth-5 decision tree and Gaussian Naive Bayes. The digit reader computes neighbors in the browser. Hand-drawn digits can differ substantially from the reference data.

## Data and limitations

- [Iris](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_iris.html), [Wine](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_wine.html) and [Digits](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html) are distributed through scikit-learn. See the linked dataset descriptions for original sources and citations.
- Most algorithm labs use seeded synthetic observations. The Swiss roll uses precomputed embeddings. The face exercise illustrates a sliding-window contrast heuristic on a synthetic image.
- Course scope follows the CASPAM MATH 461 competition guide. ChatGPT assisted with implementation, examples and experimental code. Student review and individual customization remain pending.

## GitHub Pages

Use Settings → Pages → Deploy from a branch → main → / (root). All assets use relative paths.

## Motion and interaction

Drag the home surface or focus it and use arrow keys. Zoom, pause or reset the view with its controls. The decorative particle network adapts the author's supplier comparison background. Reduced-motion preferences disable ambient movement.

Each interactive algorithm opens in an automatic forward/reverse demonstration. The loop revisits earlier steps and varies one input. Pause freezes the current state. Changing a setting also pauses playback for manual experiments. Reset returns to step zero with current settings. Play resumes the demonstration. Reverse playback visualizes earlier states, not reverse training.

## Studio edition

The menu tracks completion, bookmarks and quiz answers in local storage. Switch between Auto demo, Algorithm steps (fixed data), and What-if sweep (fixed step). Change playback speed, scrub the timeline or export the plot. In Linear regression, the 3D mesh charts log(1 + mean squared error) over slope and intercept. Each worked walkthrough is an independent example.

Race runs three fresh classifiers on class-stratified splits seeded at 461. Rounding each class separately can produce a slightly different holdout size from the Python results. Distances use training-only z-scores. The centroid baseline assigns the nearest class mean. Simple CSV inputs stay in the browser. Supply a header, numeric predictors and one label column (2–20 classes, at least four observations per class). No quoted commas. The site stores preferences, not uploaded rows.
