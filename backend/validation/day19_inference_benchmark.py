
import json
import time
import gc
from pathlib import Path

import h5py
import numpy as np
import psutil
import torch

from backend.models.cnn3d_model import TerraSpectra3DCNN


PROJECT_ROOT = Path(__file__).resolve().parents[2]

DATASET_PATH = (
    PROJECT_ROOT / "datasets/processed/processed_hyperspectral.h5"
)

MODEL_PATH = PROJECT_ROOT / "models/terraspectra_3dcnn.pth"

OUTPUT_DIR = PROJECT_ROOT / "outputs/day19"
REPORT_PATH = OUTPUT_DIR / "day19_benchmark_report.json"

BATCH_SIZES = [16, 32, 64, 128]
PATCH_SIZE = 5
SPECTRAL_BANDS = 224

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


def validate_inputs():
    if not DATASET_PATH.exists():
        raise FileNotFoundError(DATASET_PATH)

    if not MODEL_PATH.exists():
        raise FileNotFoundError(MODEL_PATH)


def load_model():
    print("Loading TerraSpectra 3D-CNN model...")

    model = TerraSpectra3DCNN().to(DEVICE)

    checkpoint = torch.load(
        MODEL_PATH,
        map_location=DEVICE,
        weights_only=True
    )

    model.load_state_dict(checkpoint)
    model.eval()

    print("Model loaded on:", DEVICE)

    return model


def load_dataset():
    print("Loading hyperspectral dataset...")

    with h5py.File(DATASET_PATH, "r") as file:
        cube = file["processed_cube"][:]

    if cube.ndim != 3:
        raise ValueError(
            f"Expected a 3D hyperspectral cube, got {cube.shape}"
        )

    if cube.shape[2] != SPECTRAL_BANDS:
        raise ValueError(
            f"Expected {SPECTRAL_BANDS} bands, got {cube.shape[2]}"
        )

    return cube.astype(np.float32)


def create_patches(cube):
    height, width, bands = cube.shape
    radius = PATCH_SIZE // 2

    padded = np.pad(
        cube,
        (
            (radius, radius),
            (radius, radius),
            (0, 0)
        ),
        mode="reflect"
    )

    patches = []

    for row in range(height):
        for col in range(width):
            patch = padded[
                row:row + PATCH_SIZE,
                col:col + PATCH_SIZE,
                :
            ]

            patch = np.transpose(patch, (2, 0, 1))
            patches.append(patch)

    return np.asarray(patches, dtype=np.float32)


def synchronize_device():
    if DEVICE.type == "cuda":
        torch.cuda.synchronize()


def benchmark_batch_size(model, patches, batch_size):
    total_samples = len(patches)

    start_memory = psutil.Process().memory_info().rss

    if DEVICE.type == "cuda":
        torch.cuda.reset_peak_memory_stats()
        torch.cuda.synchronize()

    start_time = time.perf_counter()

    predicted_count = 0

    with torch.inference_mode():
        for start in range(0, total_samples, batch_size):
            batch = patches[start:start + batch_size]

            batch_tensor = torch.from_numpy(
                batch[:, np.newaxis, :, :, :]
            ).to(DEVICE)

            outputs = model(batch_tensor)

            predicted_count += outputs.shape[0]

    synchronize_device()

    elapsed = time.perf_counter() - start_time

    end_memory = psutil.Process().memory_info().rss

    peak_gpu_memory_mb = None

    if DEVICE.type == "cuda":
        peak_gpu_memory_mb = round(
            torch.cuda.max_memory_allocated() / (1024 ** 2),
            2
        )

    pixels_per_second = (
        predicted_count / elapsed if elapsed > 0 else 0
    )

    memory_change_mb = (
        end_memory - start_memory
    ) / (1024 ** 2)

    return {
        "batch_size": batch_size,
        "total_pixels": predicted_count,
        "execution_time_seconds": round(elapsed, 6),
        "pixels_per_second": round(pixels_per_second, 2),
        "cpu_process_memory_change_mb": round(
            memory_change_mb, 2
        ),
        "peak_gpu_memory_mb": peak_gpu_memory_mb
    }


def run_benchmark():
    print("\n========== TERRASPECTRA DAY 19 ==========")

    validate_inputs()

    print("Device:", DEVICE)

    model = load_model()

    cube = load_dataset()

    print("Dataset shape:", cube.shape)

    print("Extracting hyperspectral patches...")

    patches = create_patches(cube)

    print("Total patches:", len(patches))

    results = []

    for batch_size in BATCH_SIZES:
        print(
            f"\nBenchmarking batch size: {batch_size}"
        )

        result = benchmark_batch_size(
            model,
            patches,
            batch_size
        )

        results.append(result)

        print("Execution time:",
              result["execution_time_seconds"], "seconds")

        print("Processing speed:",
              result["pixels_per_second"], "pixels/second")

        gc.collect()

    fastest = min(
        results,
        key=lambda item: item["execution_time_seconds"]
    )

    report = {
        "project": "TerraSpectra",
        "day": 19,
        "task": "Inference Optimization and Benchmarking",
        "dataset_type": "synthetic",
        "real_world_validation": False,
        "device": str(DEVICE),
        "cuda_available": torch.cuda.is_available(),
        "dataset_shape": list(cube.shape),
        "total_pixels": len(patches),
        "tested_batch_sizes": BATCH_SIZES,
        "benchmark_results": results,
        "fastest_batch_size": fastest["batch_size"],
        "fastest_execution_time_seconds":
            fastest["execution_time_seconds"],
        "note": (
            "Benchmark measures model forward-pass time "
            "including batch tensor creation and device transfer. "
            "Dataset loading and patch extraction are excluded. "
            "Results are hardware and environment dependent."
        )
    }

    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    with open(
        REPORT_PATH,
        "w",
        encoding="utf-8"
    ) as file:
        json.dump(report, file, indent=4)

    print("\n========== DAY 19 RESULTS ==========")

    for result in results:
        print(
            f"Batch {result['batch_size']}: "
            f"{result['execution_time_seconds']} seconds"
        )

    print("\nFastest batch size:", fastest["batch_size"])
    print("Report saved:", REPORT_PATH)

    print("\nDAY 19 BENCHMARK COMPLETED!")


if __name__ == "__main__":
    run_benchmark()
