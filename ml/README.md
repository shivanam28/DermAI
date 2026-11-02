# DermAI model training (`ml/`)

Reusable code for training, evaluating and using the DermAI skin-lesion classifier on PAD-UFES-20. The notebooks `05` to `09` call this package and show the results; `ml/train.py` and `ml/predict.py` are the command-line equivalents.

## Status: implemented, verified, and not yet verified

| Part | Status |
|---|---|
| Preprocessing, manifest checks, early stopping, config, metrics, run comparison, input validation | Implemented; **18 tests passed** in the author's environment (no PyTorch needed) |
| Datasets/transforms, model building, training loop, checkpointing, inference | Implemented; **not executed by the author** (PyTorch was not available there). You verify it with the sanity test and the checks in notebook 05 |
| Results of any training run | **None exist yet.** Nothing in this package contains fabricated results |
| FastAPI inference endpoint, lesion detection model | Designed only / blocked (see notebooks 08 and 09) |

## Install and run

```powershell
pip install -r ml\requirements.txt          # if torch fails on Python 3.13, create a Python 3.12 environment
cd ml; python -m pytest -v; cd ..           # framework-free tests
jupyter lab                                  # then open notebooks 05, 06, 07, 08, 09 in order
```
Or from the command line (DermAI folder): `python ml/train.py --run-name m1_weighted --model mobilenet_v3_large --epochs 10 --class-weights` and `python ml/predict.py photo.jpg --checkpoint runs/m1_weighted/best.pt`.

## Layout
```
ml/dermai_ml/preprocessing.py  manifest loading and checks, THE preprocessing function, cache, class weights, input validation
ml/dermai_ml/controls.py       TrainConfig, EarlyStopper, history plot
ml/dermai_ml/data.py           transforms (augmentation for training only), Dataset, DataLoaders
ml/dermai_ml/modeling.py       MobileNetV3-Large / EfficientNet-B0 with a new head, freezing, checkpoint loading
ml/dermai_ml/training.py       the training loop, checkpoint selection, verification, tiny-batch sanity test
ml/dermai_ml/evaluation.py     metrics, classification tables, confusion matrices, bootstrap interval, run comparison
ml/dermai_ml/inference.py      Predictor: load checkpoint, validate input, return the real model output
runs/<run_name>/               best.pt, config.json, history.csv, history.png, summary.json  (created by training)
```

## How this makes an experiment trustworthy
| Question | Answer in this code |
|---|---|
| Reproducible? | `config.json` (all settings, seed), `summary.json` (library versions, device, duration), one saved split. CPU training is repeatable in practice but not guaranteed bit-for-bit |
| Leakage? | `run_experiment` gets only train and validation tables; the manifest loader refuses a patient in two splits; class weights use training labels only; the test split is loaded only in notebook 07 behind a guard |
| Best checkpoint? | Highest validation macro-F1 (`monitor`), written to disk the moment it occurs; `verify_best_checkpoint` reloads it from disk and re-scores it |
| History? | Per epoch: learning rate, train/validation loss, accuracy, macro-F1, balanced accuracy, seconds, `is_best` |
| Failure analysis? | Tiny-batch overfit test; best-vs-last epoch; per-class tables, confusion matrices and misclassified melanomas in notebook 07 |

## Training settings (defaults, all in `TrainConfig`)
Pretrained backbone frozen, new classification head trained first; AdamW, learning rate 1e-3, weight decay 1e-4; batch 32; up to 10 epochs; ReduceLROnPlateau (factor 0.5, patience 1) and early stopping (patience 4) on validation macro-F1; optional fine-tuning of the last blocks at 1e-4. These are starting values, not tuned optima.

## Limitations
Melanoma has 52 images in the whole dataset (10 in validation, 8 in test), so melanoma results are unstable. One split, one seed, one dataset. Raw model scores are not calibrated probabilities. Nothing here is a medical diagnosis.

## Verification log (fill in)
- `pytest` in `ml/`: ______ passed
- Notebook 05 tiny-batch test: loss ______ -> ______
- Best-checkpoint check: match = ______ ; best epoch ______ vs last epoch ______
