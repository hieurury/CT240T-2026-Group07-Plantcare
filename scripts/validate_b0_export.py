"""Validate and re-export a staged EfficientNet-B0 checkpoint.

The exporter uses opset 18 and checks parity on real PlantVillage images. It
never writes src/main/resources/models/model.onnx.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
from pathlib import Path

import numpy as np
import onnx
import onnxruntime as ort
import torch
from PIL import Image
from torchvision import models, transforms


def load_training_constants(script_path: Path):
    spec = importlib.util.spec_from_file_location("train_b0", script_path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Cannot load training script: {script_path}")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.JAVA_CLASSES


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--checkpoint", type=Path, required=True)
    parser.add_argument("--image-root", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--training-script", type=Path, default=Path("scripts/train_efficientnet_b0.py"))
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    classes = load_training_constants(args.training_script.resolve())
    checkpoint = torch.load(args.checkpoint, map_location="cpu", weights_only=False)
    if checkpoint.get("classes") != classes:
        raise RuntimeError("Checkpoint class order does not match PlantCare Java class order")

    model = models.efficientnet_b0(weights=None)
    model.classifier[1] = torch.nn.Linear(model.classifier[1].in_features, len(classes))
    model.load_state_dict(checkpoint["model_state"])
    model.eval()

    image_paths = sorted(args.image_root.rglob("*.JPG"))[:2]
    image_paths += sorted(args.image_root.rglob("*.jpg"))[:2]
    image_paths += sorted(args.image_root.rglob("*.PNG"))[:1]
    image_paths += sorted(args.image_root.rglob("*.png"))[:1]
    image_paths = list(dict.fromkeys(image_paths))[:5]
    if len(image_paths) < 3:
        raise RuntimeError("Need at least three real images for parity validation")

    preprocess = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize((0.485, 0.456, 0.406), (0.229, 0.224, 0.225)),
    ])
    batch = torch.stack([preprocess(Image.open(path).convert("RGB")) for path in image_paths])
    with torch.no_grad():
        torch_logits = model(batch).numpy()

    args.output.parent.mkdir(parents=True, exist_ok=True)
    torch.onnx.export(
        model,
        batch,
        args.output,
        input_names=["pixel_values"],
        output_names=["logits"],
        dynamic_axes={"pixel_values": {0: "batch_size"}, "logits": {0: "batch_size"}},
        opset_version=18,
        do_constant_folding=True,
        dynamo=False,
    )
    onnx_model = onnx.load(str(args.output))
    onnx.checker.check_model(onnx_model)
    session = ort.InferenceSession(str(args.output), providers=["CPUExecutionProvider"])
    ort_logits = session.run(["logits"], {"pixel_values": batch.numpy()})[0]
    max_abs_diff = float(np.max(np.abs(torch_logits - ort_logits)))
    mean_abs_diff = float(np.mean(np.abs(torch_logits - ort_logits)))
    torch_top = torch_logits.argmax(axis=1).tolist()
    ort_top = ort_logits.argmax(axis=1).tolist()
    if ort_logits.shape != (len(image_paths), len(classes)):
        raise RuntimeError(f"Unexpected ONNX output shape: {ort_logits.shape}")
    if max_abs_diff > 1e-4 or torch_top != ort_top:
        raise RuntimeError(
            f"PyTorch/ONNX parity failed: max_abs_diff={max_abs_diff}, "
            f"torch_top={torch_top}, ort_top={ort_top}"
        )

    result = {
        "checkpoint": str(args.checkpoint.resolve()),
        "output": str(args.output.resolve()),
        "classes": len(classes),
        "input_shape": ["batch", 3, 224, 224],
        "output_shape": list(ort_logits.shape),
        "opset": 18,
        "image_samples": [str(path) for path in image_paths],
        "max_abs_diff": max_abs_diff,
        "mean_abs_diff": mean_abs_diff,
        "top_indices_match": True,
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
