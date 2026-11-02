"""Use a saved checkpoint outside the training script: load it, preprocess a new image exactly as in
training, and return the model's real output. Invalid input raises InvalidImageError, never a made-up prediction."""
import hashlib
from pathlib import Path

import torch

from . import preprocessing as prep
from .data import make_eval_transform
from .modeling import load_checkpoint


class Predictor:
    def __init__(self, checkpoint_path, device="cpu"):
        self.checkpoint_path = Path(checkpoint_path)
        self.device = torch.device(device)
        self.model, self.ckpt = load_checkpoint(self.checkpoint_path, self.device)
        self.classes = list(self.ckpt["classes"])
        self.transform = make_eval_transform(self.ckpt["mean"], self.ckpt["std"])   # the SAME eval transform as training
        digest = hashlib.sha256(self.checkpoint_path.read_bytes()).hexdigest()[:12]
        self.model_version = f"{self.ckpt['config']['run_name']}@{digest}"

    def predict(self, source) -> dict:
        """`source`: bytes, a file path, or a file-like object. Returns the predicted class and all probabilities."""
        image = prep.validate_input_image(source, size=self.ckpt["image_size"])   # may raise InvalidImageError
        batch = self.transform(image).unsqueeze(0).to(self.device)
        with torch.no_grad():
            probs = torch.softmax(self.model(batch), dim=1)[0].cpu().tolist()
        best = max(range(len(probs)), key=probs.__getitem__)
        return {
            "predicted_class": self.classes[best],
            "probabilities": {c: round(p, 4) for c, p in zip(self.classes, probs)},
            "model": {"architecture": self.ckpt["model_name"], "version": self.model_version,
                      "trained_for_epochs_best": self.ckpt["best_epoch"]},
            "note": "Model output for research use. Scores are not calibrated probabilities and this is not a diagnosis.",
        }
