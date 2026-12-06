
import json
import time
from pathlib import Path

import h5py
import numpy as np
import rasterio


# Project paths
PROJECT_ROOT = Path(__file__).resolve().parents[2]

DAY9_FILE = PROJECT_ROOT / "outputs/day9/crop_health_predictions.h5"

DAY17_CLASS = PROJECT_ROOT / "outputs/day17/chunked_crop_health.tif"
DAY17_PROB = PROJECT_ROOT / "outputs/day17/chunked_stress_probability.tif"

SOURCE_TIF = PROJECT_ROOT / "datasets/sample/hyperspectral_sample.tif"

OUTPUT_DIR = PROJECT_ROOT / "outputs/day18"
REPORT_FILE = OUTPUT_DIR / "day18_validation_report.json"


def validate_files():
    required_files = [
        DAY9_FILE,
        DAY17_CLASS,
        DAY17_PROB,
        SOURCE_TIF,
    ]

    for file_path in required_files:
        if not file_path.exists():
            raise FileNotFoundError(
                f"Required file not found: {file_path}"
            )


def run_validation():
    start_time = time.perf_counter()

    print("\n========== TERRASPECTRA DAY 18 ==========")
    print("Starting inference validation...")

    validate_files()

    # Load Day 9 predictions
    with h5py.File(DAY9_FILE, "r") as file:
        original_classes = file["prediction_map"][:]
        original_probs = file["stress_probability_map"][:]

    # Load Day 17 predictions
    with rasterio.open(DAY17_CLASS) as src:
        chunked_classes = src.read(1)
        class_profile = src.profile.copy()
        class_transform = src.transform
        class_crs = src.crs

    with rasterio.open(DAY17_PROB) as src:
        chunked_probs = src.read(1)
        probability_profile = src.profile.copy()
        probability_transform = src.transform
        probability_crs = src.crs

    # Validate array dimensions
    dimensions_match = (
        original_classes.shape == chunked_classes.shape
        and original_probs.shape == chunked_probs.shape
        and chunked_classes.shape == chunked_probs.shape
    )

    if not dimensions_match:
        raise ValueError(
            "Prediction dimensions do not match. "
            "Cannot perform a pixel-by-pixel comparison."
        )

    # Classification comparison
    total_pixels = int(original_classes.size)

    class_mismatches = int(
        np.count_nonzero(original_classes != chunked_classes)
    )

    matching_pixels = total_pixels - class_mismatches

    agreement_percentage = (
        matching_pixels / total_pixels
    ) * 100

    classification_identical = bool(
        np.array_equal(original_classes, chunked_classes)
    )

    # Probability comparison
    probability_difference = np.abs(
        original_probs.astype(np.float64)
        - chunked_probs.astype(np.float64)
    )

    max_probability_difference = float(
        np.max(probability_difference)
    )

    mean_probability_difference = float(
        np.mean(probability_difference)
    )

    probabilities_close = bool(
        np.allclose(
            original_probs,
            chunked_probs,
            rtol=1e-5,
            atol=1e-6
        )
    )

    # Geospatial validation against source image
    with rasterio.open(SOURCE_TIF) as source:
        source_shape = (source.height, source.width)
        source_crs = source.crs
        source_transform = source.transform

    class_geospatial_match = bool(
        class_crs == source_crs
        and class_transform == source_transform
        and chunked_classes.shape == source_shape
    )

    probability_geospatial_match = bool(
        probability_crs == source_crs
        and probability_transform == source_transform
        and chunked_probs.shape == source_shape
    )

    # Check output data validity
    class_values_valid = bool(
        np.all(np.isin(chunked_classes, [0, 1]))
    )

    probability_values_valid = bool(
        np.all(np.isfinite(chunked_probs))
        and np.min(chunked_probs) >= 0
        and np.max(chunked_probs) <= 1
    )

    # Pixel counts
    healthy_pixels = int(np.sum(chunked_classes == 0))
    stressed_pixels = int(np.sum(chunked_classes == 1))

    elapsed_seconds = time.perf_counter() - start_time

    # Prepare validation report
    report = {
        "project": "TerraSpectra",
        "day": 18,
        "task": "Inference Validation and Performance Analysis",
        "dataset_type": "synthetic",
        "real_world_validation": False,

        "classification_comparison": {
            "total_pixels": total_pixels,
            "matching_pixels": matching_pixels,
            "different_pixels": class_mismatches,
            "agreement_percentage": round(
                agreement_percentage, 4
            ),
            "prediction_maps_identical": classification_identical
        },

        "probability_comparison": {
            "maximum_absolute_difference": round(
                max_probability_difference, 8
            ),
            "mean_absolute_difference": round(
                mean_probability_difference, 8
            ),
            "probability_maps_close": probabilities_close
        },

        "geospatial_validation": {
            "source_crs": str(source_crs),
            "day17_class_crs": str(class_crs),
            "day17_probability_crs": str(probability_crs),
            "class_map_matches_source": class_geospatial_match,
            "probability_map_matches_source":
                probability_geospatial_match
        },

        "output_validation": {
            "dimensions_match": dimensions_match,
            "class_values_valid": class_values_valid,
            "probability_values_valid": probability_values_valid,
            "healthy_pixels": healthy_pixels,
            "stressed_pixels": stressed_pixels
        },

        "validation_execution_time_seconds": round(
            elapsed_seconds, 4
        ),

        "note": (
            "Execution time measures validation and comparison, "
            "not the original model inference time."
        )
    }

    # Save report
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    with open(REPORT_FILE, "w", encoding="utf-8") as file:
        json.dump(report, file, indent=4)

    print("\nCLASSIFICATION COMPARISON")
    print("Total pixels:", total_pixels)
    print("Matching pixels:", matching_pixels)
    print("Different pixels:", class_mismatches)
    print("Agreement:", round(agreement_percentage, 4), "%")

    print("\nPROBABILITY COMPARISON")
    print("Maximum difference:", max_probability_difference)
    print("Mean difference:", mean_probability_difference)
    print("Probability maps close:", probabilities_close)

    print("\nGEOSPATIAL VALIDATION")
    print("Class map matches source:", class_geospatial_match)
    print(
        "Probability map matches source:",
        probability_geospatial_match
    )

    print("\nOUTPUT VALIDATION")
    print("Class values valid:", class_values_valid)
    print("Probability values valid:", probability_values_valid)

    print("\nValidation execution time:", round(elapsed_seconds, 4), "seconds")
    print("\nReport saved:", REPORT_FILE)
    print("\nDAY 18 VALIDATION COMPLETED!")


if __name__ == "__main__":
    run_validation()
