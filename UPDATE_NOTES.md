# Update 1 (copy these files over the old ones)

| File | Change |
|---|---|
| `ml/dermai_ml/modeling.py` | New `read_checkpoint()`; `load_checkpoint()` now opens checkpoints on PyTorch 2.6+ (fixes the `UnpicklingError` about `TorchVersion`). Existing checkpoints work without retraining |
| `ml/dermai_ml/training.py` | New checkpoints store the library version as plain text; continuing from the best weights uses the tolerant loader |
| `ml/dermai_ml/benchmark.py` | NEW: inference-time measurement (model only and end to end) |
| `notebooks/06_train_efficientnet_b0.ipynb` | Notes on the weighting/decision mismatch and the head-size confound |
| `notebooks/06b_model_selection.ipynb` | NEW: missing run, per-class validation analysis, seed study, inference time, selection rule |

After copying, restart the Jupyter kernel so the changed modules are reloaded. You can remove the `add_safe_globals` line you added to notebook 05.
