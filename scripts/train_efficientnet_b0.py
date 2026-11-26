"""Train and export EfficientNet-B0 for PlantCare's 38-class ONNX contract.

All checkpoints and exports are written to a staging directory supplied by
--output-dir. This script never writes src/main/resources/models/model.onnx.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import random
import time
from pathlib import Path, PurePosixPath
from typing import Iterable

import numpy as np
import torch
from PIL import Image, ImageFile
from sklearn.metrics import f1_score
from torch import nn
from torch.utils.data import DataLoader, Subset, WeightedRandomSampler
from torchvision import datasets, models, transforms

# Do not silently train on corrupt/truncated files.
ImageFile.LOAD_TRUNCATED_IMAGES = False

# This order must remain byte-for-byte aligned with OnnxInferenceService.CLASSES.
JAVA_CLASSES = [
    "Apple___Apple_scab",
    "Apple___Black_rot",
    "Apple___Cedar_apple_rust",
    "Apple___healthy",
    "Blueberry___healthy",
    "Cherry___Powdery_mildew",
    "Cherry___healthy",
    "Corn___Cercospora_leaf_spot",
    "Corn___Common_rust",
    "Corn___Northern_Leaf_Blight",
    "Corn___healthy",
    "Grape___Black_rot",
    "Grape___Esca_(Black_Measles)",
    "Grape___Leaf_blight",
    "Grape___healthy",
    "Orange___Haunglongbing",
    "Peach___Bacterial_spot",
    "Peach___healthy",
    "Pepper___Bacterial_spot",
    "Pepper___healthy",
    "Potato___Early_blight",
    "Potato___Late_blight",
    "Potato___healthy",
    "Raspberry___healthy",
    "Soybean___healthy",
    "Squash___Powdery_mildew",
    "Strawberry___Leaf_scorch",
    "Strawberry___healthy",
    "Tomato___Bacterial_spot",
    "Tomato___Early_blight",
    "Tomato___Late_blight",
    "Tomato___Leaf_Mold",
    "Tomato___Septoria_leaf_spot",
    "Tomato___Spider_mites",
    "Tomato___Target_Spot",
    "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
    "Tomato___Tomato_mosaic_virus",
    "Tomato___healthy",
]

# Official PlantVillage folder names differ from PlantCare's persisted codes.
# This explicit one-to-one mapping controls the classifier output indices.
RAW_TO_JAVA_CLASS = {
    "Apple___Apple_scab": "Apple___Apple_scab",
    "Apple___Black_rot": "Apple___Black_rot",
    "Apple___Cedar_apple_rust": "Apple___Cedar_apple_rust",
    "Apple___healthy": "Apple___healthy",
    "Blueberry___healthy": "Blueberry___healthy",
    "Cherry_(including_sour)___Powdery_mildew": "Cherry___Powdery_mildew",
    "Cherry_(including_sour)___healthy": "Cherry___healthy",
    "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot": "Corn___Cercospora_leaf_spot",
    "Corn_(maize)___Common_rust_": "Corn___Common_rust",
    "Corn_(maize)___Northern_Leaf_Blight": "Corn___Northern_Leaf_Blight",
    "Corn_(maize)___healthy": "Corn___healthy",
    "Grape___Black_rot": "Grape___Black_rot",
    "Grape___Esca_(Black_Measles)": "Grape___Esca_(Black_Measles)",
    "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)": "Grape___Leaf_blight",
    "Grape___healthy": "Grape___healthy",
    "Orange___Haunglongbing_(Citrus_greening)": "Orange___Haunglongbing",
    "Peach___Bacterial_spot": "Peach___Bacterial_spot",
    "Peach___healthy": "Peach___healthy",
    "Pepper,_bell___Bacterial_spot": "Pepper___Bacterial_spot",
    "Pepper,_bell___healthy": "Pepper___healthy",
    "Potato___Early_blight": "Potato___Early_blight",
    "Potato___Late_blight": "Potato___Late_blight",
    "Potato___healthy": "Potato___healthy",
    "Raspberry___healthy": "Raspberry___healthy",
    "Soybean___healthy": "Soybean___healthy",
    "Squash___Powdery_mildew": "Squash___Powdery_mildew",
    "Strawberry___Leaf_scorch": "Strawberry___Leaf_scorch",
    "Strawberry___healthy": "Strawberry___healthy",
    "Tomato___Bacterial_spot": "Tomato___Bacterial_spot",
    "Tomato___Early_blight": "Tomato___Early_blight",
    "Tomato___Late_blight": "Tomato___Late_blight",
    "Tomato___Leaf_Mold": "Tomato___Leaf_Mold",
    "Tomato___Septoria_leaf_spot": "Tomato___Septoria_leaf_spot",
    "Tomato___Spider_mites Two-spotted_spider_mite": "Tomato___Spider_mites",
    "Tomato___Target_Spot": "Tomato___Target_Spot",
    "Tomato___Tomato_Yellow_Leaf_Curl_Virus": "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
    "Tomato___Tomato_mosaic_virus": "Tomato___Tomato_mosaic_virus",
    "Tomato___healthy": "Tomato___healthy",
}

# Dataset provenance recorded in every manifest/summary.
DATASET_REVISION = "9e97599868962bd0079b8db4b7f1efa9185fa1e7"
DATASET_ARCHIVE_SHA256 = "fba30c6a7965e49be94b47a62f8aff6cfb1c35c27f475f22092b56db41745e84"
TRAIN_SPLIT_SHA256 = "c43e0205b321d1c929116f5df1842348ac1e5c4861306e081416785d3c439dbd"
TEST_SPLIT_SHA256 = "7a7257dcb5f9456feae6ae81248d29c28f45dc4cd41a00c13a5c5c198c5f2f8b"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--data-root", type=Path, required=True, help="Extracted PlantVillage root")
    parser.add_argument("--output-dir", type=Path, required=True)
    parser.add_argument("--official-train-split", type=Path, required=True)
    parser.add_argument("--official-test-split", type=Path, required=True)
    parser.add_argument("--epochs", type=int, default=15)
    parser.add_argument("--freeze-epochs", type=int, default=3)
    parser.add_argument("--batch-size", type=int, default=8)
    parser.add_argument("--accumulation-steps", type=int, default=4)
    parser.add_argument("--workers", type=int, default=2)
    parser.add_argument("--seed", type=int, default=240)
    parser.add_argument("--no-pretrained", action="store_true")
    parser.add_argument("--no-balanced-sampler", action="store_true")
    parser.add_argument("--validate-only", action="store_true")
    parser.add_argument("--resume", type=Path, default=None)
    return parser.parse_args()


def seed_everything(seed: int) -> None:
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)
    torch.backends.cudnn.benchmark = True


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def find_imagefolder_root(data_root: Path) -> Path:
    expected = set(RAW_TO_JAVA_CLASS)
    direct_dirs = {entry.name for entry in data_root.iterdir() if entry.is_dir()} if data_root.is_dir() else set()
    if expected.issubset(direct_dirs):
        return data_root
    candidates: list[Path] = []
    for root, dirs, _files in os.walk(data_root):
        if expected.issubset(set(dirs)):
            candidates.append(Path(root))
    if not candidates:
        raise RuntimeError(f"Không tìm thấy thư mục PlantVillage có đủ 38 lớp trong {data_root}")
    candidates.sort(key=lambda path: (len(path.parts), str(path)))
    return candidates[0]


class RemappedImageFolder(datasets.ImageFolder):
    """ImageFolder whose targets follow PlantCare's fixed Java class order."""

    def __init__(self, root: str, transform=None):
        super().__init__(root, transform=transform)
        raw_classes = list(self.classes)
        if set(raw_classes) != set(RAW_TO_JAVA_CLASS) or len(raw_classes) != 38:
            raise RuntimeError(
                f"Dataset class set mismatch: found {len(raw_classes)}, expected exactly 38"
            )
        raw_targets = list(self.targets)
        self.classes = list(JAVA_CLASSES)
        self.class_to_idx = {name: index for index, name in enumerate(JAVA_CLASSES)}
        self.targets = [self.class_to_idx[RAW_TO_JAVA_CLASS[raw_classes[target]]] for target in raw_targets]
        self.samples = [
            (path, self.class_to_idx[RAW_TO_JAVA_CLASS[raw_classes[target]]])
            for path, target in self.samples
        ]
        self.imgs = self.samples


def read_split_file(path: Path) -> list[str]:
    entries = []
    for raw_line in path.read_text(encoding="utf-8-sig").splitlines():
        entry = raw_line.strip().replace("\\", "/")
        if entry and not entry.startswith("#"):
            entries.append(entry)
    if not entries:
        raise RuntimeError(f"Split file is empty: {path}")
    return entries


def make_official_splits(
    dataset: RemappedImageFolder,
    archive_root: Path,
    train_split_path: Path,
    test_split_path: Path,
    seed: int,
):
    path_to_index = {
        str(Path(path).resolve()).casefold(): index
        for index, (path, _target) in enumerate(dataset.samples)
    }
    archive_root = archive_root.resolve()

    def resolve_entry(entry: str) -> tuple[int, str, str]:
        normalized = entry.lstrip("﻿").replace("\\", "/")
        parts = PurePosixPath(normalized).parts
        if not normalized.startswith("raw/color/") or not parts or ".." in parts:
            raise RuntimeError(f"Invalid official split path: {entry}")
        if PurePosixPath(normalized).is_absolute() or ":" in parts[0]:
            raise RuntimeError(f"Absolute official split path: {entry}")
        candidate = (archive_root / Path(*parts)).resolve()
        if archive_root not in candidate.parents or not candidate.is_file():
            raise RuntimeError(f"Official split path not found under archive root: {entry}")
        key = str(candidate).casefold()
        if key not in path_to_index:
            raise RuntimeError(f"Official split path not found in ImageFolder: {entry}")
        raw_class = PurePosixPath(normalized).parent.name
        expected_class = RAW_TO_JAVA_CLASS.get(raw_class)
        if expected_class is None:
            raise RuntimeError(f"Unmapped raw class in split: {raw_class}")
        index = path_to_index[key]
        if JAVA_CLASSES[dataset.targets[index]] != expected_class:
            raise RuntimeError(f"Label mismatch for split path: {entry}")
        return index, normalized, raw_class

    train_entries = read_split_file(train_split_path)
    test_entries = read_split_file(test_split_path)
    official_train_records = [resolve_entry(entry) for entry in train_entries]
    official_test_records = [resolve_entry(entry) for entry in test_entries]
    if len(official_train_records) != 43596 or len(official_test_records) != 10709:
        raise RuntimeError(
            f"Unexpected official split sizes: train={len(official_train_records)}, "
            f"test={len(official_test_records)}"
        )

    train_indices = [record[0] for record in official_train_records]
    test_indices = [record[0] for record in official_test_records]
    if len(set(train_indices)) != len(train_indices) or len(set(test_indices)) != len(test_indices):
        raise RuntimeError("Duplicate image path in official split")
    if set(train_indices) & set(test_indices):
        raise RuntimeError("Official train/test split overlap detected")
    if set(train_indices) | set(test_indices) != set(range(len(dataset))):
        raise RuntimeError("Official split does not cover exactly all color images")

    class_train = {target: [] for target in range(len(JAVA_CLASSES))}
    for index in train_indices:
        class_train[dataset.targets[index]].append(index)
    if any(not indices for indices in class_train.values()):
        missing = [JAVA_CLASSES[target] for target, indices in class_train.items() if not indices]
        raise RuntimeError(f"Official train split is missing classes: {missing}")

    # Sort before shuffling so the manifest is stable even if filesystem order changes.
    for target in class_train:
        class_train[target].sort(key=lambda index: str(dataset.samples[index][0]).casefold())
    rng = random.Random(seed)
    train_indices_final: list[int] = []
    val_indices: list[int] = []
    for target, indices in class_train.items():
        indices = list(indices)
        rng.shuffle(indices)
        val_count = max(1, round(len(indices) * 0.15))
        val_indices.extend(indices[:val_count])
        train_indices_final.extend(indices[val_count:])
    rng.shuffle(train_indices_final)
    rng.shuffle(val_indices)
    test_indices = list(test_indices)
    rng.shuffle(test_indices)
    if set(train_indices_final) & set(val_indices) or set(train_indices_final) & set(test_indices) or set(val_indices) & set(test_indices):
        raise RuntimeError("Train/validation/test split overlap detected")
    if len(train_indices_final) != 37058 or len(val_indices) != 6538 or len(test_indices) != 10709:
        raise RuntimeError(
            f"Unexpected derived split sizes: train={len(train_indices_final)}, "
            f"validation={len(val_indices)}, test={len(test_indices)}"
        )
    return train_indices_final, val_indices, test_indices


def persist_manifest(
    path: Path,
    dataset: RemappedImageFolder,
    archive_root: Path,
    train_indices: list[int],
    val_indices: list[int],
    test_indices: list[int],
    train_split_path: Path,
    test_split_path: Path,
    seed: int,
) -> None:
    index_to_split = {index: "train" for index in train_indices}
    index_to_split.update({index: "validation" for index in val_indices})
    index_to_split.update({index: "test" for index in test_indices})
    records = []
    for index, (image_path, target) in enumerate(dataset.samples):
        split = index_to_split.get(index)
        if split is None:
            raise RuntimeError(f"Image index missing from manifest: {index}")
        absolute = Path(image_path).resolve()
        relative = str(absolute.relative_to(archive_root.resolve())).replace("\\", "/")
        raw_class = PurePosixPath(relative).parent.name
        records.append({
            "index": index,
            "id": relative,
            "path": relative,
            "raw_class": raw_class,
            "class_code": JAVA_CLASSES[target],
            "class_index": target,
            "official_split": "test" if split == "test" else "train",
            "split": split,
            "size_bytes": absolute.stat().st_size,
        })
    records.sort(key=lambda record: record["id"])
    payload = {
        "schema": "plantcare-b0-manifest-v1",
        "dataset": "mohanty/PlantVillage",
        "dataset_revision": DATASET_REVISION,
        "archive_sha256": DATASET_ARCHIVE_SHA256,
        "train_split_sha256": sha256_file(train_split_path),
        "expected_train_split_sha256": TRAIN_SPLIT_SHA256,
        "test_split_sha256": sha256_file(test_split_path),
        "expected_test_split_sha256": TEST_SPLIT_SHA256,
        "classes": JAVA_CLASSES,
        "raw_to_java_class": RAW_TO_JAVA_CLASS,
        "archive_root": str(archive_root),
        "seed": seed,
        "validation_ratio_of_official_train": 0.15,
        "counts": {
            "train": len(train_indices),
            "validation": len(val_indices),
            "test": len(test_indices),
            "all": len(records),
        },
        "records": records,
    }
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")


def build_model(pretrained: bool) -> nn.Module:
    weights = models.EfficientNet_B0_Weights.DEFAULT if pretrained else None
    model = models.efficientnet_b0(weights=weights)
    model.classifier[1] = nn.Linear(model.classifier[1].in_features, len(JAVA_CLASSES))
    return model


def make_transforms():
    mean = (0.485, 0.456, 0.406)
    std = (0.229, 0.224, 0.225)
    train_transform = transforms.Compose([
        transforms.RandomResizedCrop(224, scale=(0.65, 1.0), ratio=(0.75, 1.3333)),
        transforms.RandomHorizontalFlip(),
        transforms.RandomVerticalFlip(p=0.15),
        transforms.RandomRotation(12),
        transforms.ColorJitter(brightness=0.25, contrast=0.25, saturation=0.25, hue=0.05),
        transforms.ToTensor(),
        transforms.Normalize(mean, std),
        transforms.RandomErasing(p=0.15, scale=(0.02, 0.12), value="random"),
    ])
    # Must match Java's direct 224x224 geometry and ImageNet normalization.
    eval_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean, std),
    ])
    return train_transform, eval_transform


def make_loader(dataset, indices, batch_size, workers, sampler=None):
    kwargs = {
        "batch_size": batch_size,
        "shuffle": sampler is None,
        "sampler": sampler,
        "num_workers": workers,
        "pin_memory": torch.cuda.is_available(),
        "persistent_workers": workers > 0,
    }
    if workers > 0:
        kwargs["prefetch_factor"] = 2
    return DataLoader(Subset(dataset, indices), **kwargs)


def train_one_epoch(model, loader, criterion, optimizer, scaler, device, accumulation_steps, amp):
    model.train()
    optimizer.zero_grad(set_to_none=True)
    running_loss = 0.0
    seen = 0
    for step, (images, labels) in enumerate(loader):
        images = images.to(device, non_blocking=True)
        labels = labels.to(device, non_blocking=True)
        with torch.amp.autocast("cuda", dtype=torch.float16, enabled=amp):
            logits = model(images)
            loss = criterion(logits, labels) / accumulation_steps
        scaler.scale(loss).backward()
        if (step + 1) % accumulation_steps == 0 or step + 1 == len(loader):
            scaler.unscale_(optimizer)
            torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
            scaler.step(optimizer)
            scaler.update()
            optimizer.zero_grad(set_to_none=True)
        batch_size = labels.size(0)
        running_loss += loss.item() * accumulation_steps * batch_size
        seen += batch_size
    return running_loss / max(1, seen)


@torch.no_grad()
def evaluate(model, loader, criterion, device, amp):
    model.eval()
    running_loss = 0.0
    seen = 0
    all_labels: list[int] = []
    all_preds: list[int] = []
    for images, labels in loader:
        images = images.to(device, non_blocking=True)
        labels = labels.to(device, non_blocking=True)
        with torch.amp.autocast("cuda", dtype=torch.float16, enabled=amp):
            logits = model(images)
            loss = criterion(logits, labels)
        preds = logits.argmax(dim=1)
        batch_size = labels.size(0)
        running_loss += loss.item() * batch_size
        seen += batch_size
        all_labels.extend(labels.cpu().tolist())
        all_preds.extend(preds.cpu().tolist())
    if not all_labels:
        raise RuntimeError("Evaluation loader is empty")
    labels_array = np.array(all_labels)
    preds_array = np.array(all_preds)
    accuracy = float(np.mean(labels_array == preds_array))
    macro_f1 = float(f1_score(all_labels, all_preds, average="macro", zero_division=0))
    return running_loss / max(1, seen), accuracy, macro_f1


def make_optimizer(model, stage: int):
    if stage == 0:
        for parameter in model.features.parameters():
            parameter.requires_grad = False
        return torch.optim.AdamW(
            [parameter for parameter in model.parameters() if parameter.requires_grad],
            lr=1e-3,
            weight_decay=1e-4,
        )
    for parameter in model.features.parameters():
        parameter.requires_grad = True
    return torch.optim.AdamW([
        {"params": model.features.parameters(), "lr": 2e-5},
        {"params": model.classifier.parameters(), "lr": 2e-4},
    ], weight_decay=1e-4)


def save_checkpoint(path: Path, state: dict) -> None:
    temporary = path.with_suffix(path.suffix + ".tmp")
    torch.save(state, temporary)
    os.replace(temporary, path)


def export_and_verify(model, output_path: Path, eval_dataset, test_indices):
    import onnx
    import onnxruntime as ort

    model = model.to("cpu").eval()
    sample_indices = test_indices[:5]
    if len(sample_indices) < 3:
        raise RuntimeError("Need at least 3 test images for ONNX parity")
    batch = torch.stack([eval_dataset[index][0] for index in sample_indices])
    with torch.no_grad():
        torch_logits = model(batch).numpy()
    torch.onnx.export(
        model,
        batch,
        output_path,
        input_names=["pixel_values"],
        output_names=["logits"],
        dynamic_axes={"pixel_values": {0: "batch_size"}, "logits": {0: "batch_size"}},
        opset_version=18,
        do_constant_folding=True,
        dynamo=False,
    )
    onnx_model = onnx.load(str(output_path))
    onnx.checker.check_model(onnx_model)
    if len(onnx_model.graph.input) != 1 or len(onnx_model.graph.output) != 1:
        raise RuntimeError("ONNX must have exactly one input and one output")
    if onnx_model.graph.input[0].name != "pixel_values" or onnx_model.graph.output[0].name != "logits":
        raise RuntimeError("ONNX input/output names do not match Java contract")
    session = ort.InferenceSession(str(output_path), providers=["CPUExecutionProvider"])
    ort_logits = session.run(["logits"], {"pixel_values": batch.numpy()})[0]
    max_abs_diff = float(np.max(np.abs(torch_logits - ort_logits)))
    mean_abs_diff = float(np.mean(np.abs(torch_logits - ort_logits)))
    torch_top = torch_logits.argmax(axis=1).tolist()
    ort_top = ort_logits.argmax(axis=1).tolist()
    expected_shape = (len(sample_indices), len(JAVA_CLASSES))
    if tuple(ort_logits.shape) != expected_shape:
        raise RuntimeError(f"Unexpected ONNX output shape: {ort_logits.shape}; expected {expected_shape}")
    if max_abs_diff > 1e-4 or torch_top != ort_top:
        raise RuntimeError(
            f"PyTorch/ONNX parity failed: max_abs_diff={max_abs_diff}, "
            f"torch_top={torch_top}, ort_top={ort_top}"
        )
    return {
        "opset": 18,
        "input_name": "pixel_values",
        "output_name": "logits",
        "output_shape": list(ort_logits.shape),
        "max_abs_diff": max_abs_diff,
        "mean_abs_diff": mean_abs_diff,
        "top_indices_match": True,
        "sample_indices": sample_indices,
    }


def main() -> None:
    args = parse_args()
    if args.epochs < 1 and not args.validate_only:
        raise RuntimeError("--epochs must be >= 1 unless --validate-only is used")
    if args.batch_size < 1 or args.accumulation_steps < 1:
        raise RuntimeError("batch size and accumulation steps must be positive")
    seed_everything(args.seed)
    args.output_dir.mkdir(parents=True, exist_ok=True)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    amp = device.type == "cuda"
    print(json.dumps({
        "device": str(device),
        "gpu": torch.cuda.get_device_name(0) if amp else None,
        "cuda": torch.version.cuda,
        "amp_fp16": amp,
        "batch_size": args.batch_size,
        "accumulation_steps": args.accumulation_steps,
        "workers": args.workers,
    }, ensure_ascii=False), flush=True)

    archive_root = args.data_root.resolve()
    image_root = find_imagefolder_root(archive_root)
    train_transform, eval_transform = make_transforms()
    train_base = RemappedImageFolder(str(image_root), transform=train_transform)
    eval_base = RemappedImageFolder(str(image_root), transform=eval_transform)
    if train_base.classes != JAVA_CLASSES or eval_base.classes != JAVA_CLASSES:
        raise RuntimeError("Dataset class order does not match PlantCare Java class order")
    if len(train_base) != 54305 or len(eval_base) != 54305:
        raise RuntimeError(f"Unexpected color image count: {len(train_base)}")

    train_indices, val_indices, test_indices = make_official_splits(
        train_base,
        archive_root,
        args.official_train_split.resolve(),
        args.official_test_split.resolve(),
        args.seed,
    )
    manifest_path = args.output_dir / "manifest.json"
    persist_manifest(
        manifest_path,
        train_base,
        archive_root,
        train_indices,
        val_indices,
        test_indices,
        args.official_train_split.resolve(),
        args.official_test_split.resolve(),
        args.seed,
    )
    split_info = {
        "image_root": str(image_root),
        "classes": len(JAVA_CLASSES),
        "images": len(train_base),
        "split": {"train": len(train_indices), "validation": len(val_indices), "test": len(test_indices)},
        "manifest": str(manifest_path.resolve()),
    }
    print(json.dumps(split_info, ensure_ascii=False), flush=True)
    if args.validate_only:
        print(json.dumps({"validation": "passed", **split_info}, ensure_ascii=False), flush=True)
        return

    train_targets = np.array(train_base.targets)[train_indices]
    counts = np.bincount(train_targets, minlength=len(JAVA_CLASSES)).astype(np.float64)
    if np.any(counts <= 0):
        raise RuntimeError("At least one training class has zero images")
    sampler = None
    if not args.no_balanced_sampler:
        weights = 1.0 / counts
        sample_weights = torch.as_tensor(weights[train_targets], dtype=torch.double)
        sampler = WeightedRandomSampler(sample_weights, num_samples=len(sample_weights), replacement=True)
    train_loader = make_loader(train_base, train_indices, args.batch_size, args.workers, sampler=sampler)
    val_loader = make_loader(eval_base, val_indices, args.batch_size, args.workers)
    test_loader = make_loader(eval_base, test_indices, args.batch_size, args.workers)

    model = build_model(not args.no_pretrained).to(device)
    criterion = nn.CrossEntropyLoss(label_smoothing=0.1)
    stage = 0
    optimizer = make_optimizer(model, stage)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=max(1, args.epochs))
    scaler = torch.amp.GradScaler("cuda", enabled=amp)
    start_epoch = 0
    best_f1 = -1.0
    best_epoch = -1
    history: list[dict] = []
    last_path = args.output_dir / "efficientnet_b0_last.pt"
    best_path = args.output_dir / "efficientnet_b0_best.pt"

    if args.resume:
        checkpoint = torch.load(args.resume, map_location=device, weights_only=False)
        if checkpoint.get("classes") != JAVA_CLASSES:
            raise RuntimeError("Resume checkpoint class order mismatch")
        if checkpoint.get("split") != split_info["split"]:
            raise RuntimeError("Resume checkpoint split sizes mismatch")
        start_epoch = int(checkpoint["epoch"])
        stage = int(checkpoint.get("stage", 1 if start_epoch >= args.freeze_epochs else 0))
        if stage != 0:
            optimizer = make_optimizer(model, stage)
            scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
                optimizer, T_max=max(1, args.epochs - args.freeze_epochs)
            )
        model.load_state_dict(checkpoint["model_state"])
        optimizer.load_state_dict(checkpoint["optimizer_state"])
        if checkpoint.get("scheduler_state"):
            scheduler.load_state_dict(checkpoint["scheduler_state"])
        if checkpoint.get("scaler_state"):
            scaler.load_state_dict(checkpoint["scaler_state"])
        best_f1 = float(checkpoint.get("best_f1", -1.0))
        best_epoch = int(checkpoint.get("best_epoch", -1))
        history = list(checkpoint.get("history", []))
        print(json.dumps({"resumed_from": str(args.resume), "start_epoch": start_epoch}, ensure_ascii=False), flush=True)

    for epoch in range(start_epoch, args.epochs):
        if epoch >= args.freeze_epochs and stage == 0:
            stage = 1
            optimizer = make_optimizer(model, stage)
            scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
                optimizer, T_max=max(1, args.epochs - args.freeze_epochs)
            )
        started = time.perf_counter()
        train_loss = train_one_epoch(
            model, train_loader, criterion, optimizer, scaler, device,
            args.accumulation_steps, amp,
        )
        val_loss, val_acc, val_f1 = evaluate(model, val_loader, criterion, device, amp)
        scheduler.step()
        metrics = {
            "epoch": epoch + 1,
            "train_loss": train_loss,
            "val_loss": val_loss,
            "val_accuracy": val_acc,
            "val_macro_f1": val_f1,
            "seconds": time.perf_counter() - started,
        }
        history.append(metrics)
        if val_f1 > best_f1:
            best_f1 = val_f1
            best_epoch = epoch + 1
            best_state = {
                "epoch": epoch + 1,
                "stage": stage,
                "model_state": model.state_dict(),
                "optimizer_state": optimizer.state_dict(),
                "scheduler_state": scheduler.state_dict(),
                "scaler_state": scaler.state_dict(),
                "metrics": metrics,
                "history": history,
                "best_f1": best_f1,
                "best_epoch": best_epoch,
                "classes": JAVA_CLASSES,
                "split": split_info["split"],
                "arch": "torchvision.efficientnet_b0",
            }
            save_checkpoint(best_path, best_state)
        last_state = {
            "epoch": epoch + 1,
            "stage": stage,
            "model_state": model.state_dict(),
            "optimizer_state": optimizer.state_dict(),
            "scheduler_state": scheduler.state_dict(),
            "scaler_state": scaler.state_dict(),
            "metrics": metrics,
            "history": history,
            "best_f1": best_f1,
            "best_epoch": best_epoch,
            "classes": JAVA_CLASSES,
            "split": split_info["split"],
            "arch": "torchvision.efficientnet_b0",
        }
        save_checkpoint(last_path, last_state)
        print(json.dumps(metrics, ensure_ascii=False), flush=True)

    if not best_path.exists():
        raise RuntimeError("No best checkpoint was produced")
    checkpoint = torch.load(best_path, map_location=device, weights_only=False)
    model.load_state_dict(checkpoint["model_state"])
    test_loss, test_acc, test_f1 = evaluate(model, test_loader, criterion, device, amp)
    onnx_path = args.output_dir / "efficientnet_b0_plantcare_38.onnx"
    parity = export_and_verify(model, onnx_path, eval_base, test_indices)
    summary = {
        "arch": "EfficientNet-B0",
        "pretrained_imagenet": not args.no_pretrained,
        "device": str(device),
        "gpu": torch.cuda.get_device_name(0) if amp else None,
        "amp_fp16": amp,
        "classes": JAVA_CLASSES,
        "dataset_revision": DATASET_REVISION,
        "archive_sha256": DATASET_ARCHIVE_SHA256,
        "split": split_info["split"],
        "best_epoch": best_epoch,
        "best_val_macro_f1": best_f1,
        "test": {"loss": test_loss, "accuracy": test_acc, "macro_f1": test_f1},
        "onnx": str(onnx_path.resolve()),
        "onnx_verification": parity,
        "input": {"shape": ["batch", 3, 224, 224], "mean": [0.485, 0.456, 0.406], "std": [0.229, 0.224, 0.225]},
        "history": history,
    }
    (args.output_dir / "classes.json").write_text(json.dumps(JAVA_CLASSES, ensure_ascii=False, indent=2), encoding="utf-8")
    (args.output_dir / "training_summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False), flush=True)


if __name__ == "__main__":
    main()
