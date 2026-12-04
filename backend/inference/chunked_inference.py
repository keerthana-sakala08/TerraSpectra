
from pathlib import Path

import h5py
import numpy as np
import torch
import rasterio

from rasterio.windows import Window

from backend.models.cnn3d_model import TerraSpectra3DCNN


# ==========================================
# TERRASPECTRA - DAY 17
# CHUNK-BASED HYPERSPECTRAL INFERENCE
# ==========================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]

INPUT_FILE = (
    PROJECT_ROOT
    / "datasets"
    / "processed"
    / "processed_hyperspectral.h5"
)

SOURCE_TIF = (
    PROJECT_ROOT
    / "datasets"
    / "sample"
    / "hyperspectral_sample.tif"
)

MODEL_FILE = (
    PROJECT_ROOT
    / "models"
    / "terraspectra_3dcnn.pth"
)

OUTPUT_DIR = PROJECT_ROOT / "outputs" / "day17"

PREDICTION_TIF = OUTPUT_DIR / "chunked_crop_health.tif"
PROBABILITY_TIF = OUTPUT_DIR / "chunked_stress_probability.tif"

PATCH_SIZE = 5
BATCH_SIZE = 64
CHUNK_ROWS = 16
SPECTRAL_BANDS = 224

RADIUS = PATCH_SIZE // 2

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)


# ==========================================
# 1. LOAD MODEL
# ==========================================

def load_model():

    print("Loading TerraSpectra 3D-CNN model...")

    if not MODEL_FILE.exists():
        raise FileNotFoundError(MODEL_FILE)

    model = TerraSpectra3DCNN().to(DEVICE)

    state_dict = torch.load(
        MODEL_FILE,
        map_location=DEVICE,
        weights_only=True
    )

    model.load_state_dict(state_dict)
    model.eval()

    print("Model loaded successfully.")

    return model


# ==========================================
# 2. VALIDATE INPUTS
# ==========================================

def validate_inputs():

    if not INPUT_FILE.exists():
        raise FileNotFoundError(INPUT_FILE)

    if not SOURCE_TIF.exists():
        raise FileNotFoundError(SOURCE_TIF)

    if not MODEL_FILE.exists():
        raise FileNotFoundError(MODEL_FILE)

    with h5py.File(INPUT_FILE, "r") as file:

        if "processed_cube" not in file:
            raise ValueError("processed_cube not found.")

        cube = file["processed_cube"]

        if cube.ndim != 3:
            raise ValueError("Expected a 3D hyperspectral cube.")

        if cube.shape[2] != SPECTRAL_BANDS:
            raise ValueError("Expected 224 spectral bands.")

        height, width, bands = cube.shape

    if height <= RADIUS or width <= RADIUS:
        raise ValueError("Image is too small for reflect padding.")

    with rasterio.open(SOURCE_TIF) as source:

        if source.crs is None:
            raise ValueError("Source GeoTIFF has no CRS.")

        if source.transform.is_identity:
            raise ValueError("Source GeoTIFF has no valid transform.")

        if source.count != SPECTRAL_BANDS:
            raise ValueError("Source GeoTIFF must have 224 bands.")

        if (source.height, source.width) != (height, width):
            raise ValueError(
                "HDF5 cube and source GeoTIFF dimensions do not match."
            )

    print("Input validation successful.")
    print("Image dimensions:", height, width)
    print("Spectral bands:", bands)

    return height, width


# ==========================================
# 3. PREDICT ONE BATCH
# ==========================================

def predict_batch(model, patches):

    batch_array = np.stack(patches).astype(np.float32)

    # Shape: (batch, 1, 224, 5, 5)
    input_tensor = torch.from_numpy(
        batch_array[:, np.newaxis, :, :, :]
    ).to(DEVICE)

    with torch.inference_mode():

        outputs = model(input_tensor)

        if outputs.ndim != 2 or outputs.shape[1] != 2:
            raise ValueError(
                f"Expected two-class model output, got {outputs.shape}"
            )

        probabilities = torch.softmax(outputs, dim=1)

        classes = torch.argmax(probabilities, dim=1)

        stress_scores = probabilities[:, 1]

    return (
        classes.cpu().numpy().astype(np.uint8),
        stress_scores.cpu().numpy().astype(np.float32)
    )


# ==========================================
# 4. PROCESS ONE CHUNK
# ==========================================

def process_chunk(model, cube, row_start, row_end, width):

    radius = RADIUS

    predictions = np.zeros(
        (row_end - row_start, width),
        dtype=np.uint8
    )

    stress_map = np.zeros(
        (row_end - row_start, width),
        dtype=np.float32
    )

    patches = []
    positions = []

    def flush_batch():

        if not patches:
            return

        classes, scores = predict_batch(model, patches)

        for index, (row, col) in enumerate(positions):

            predictions[row - row_start, col] = classes[index]

            stress_map[row - row_start, col] = scores[index]

        patches.clear()
        positions.clear()

    # Read neighbouring rows around the current chunk.
    read_start = max(0, row_start - radius)

    read_end = min(
        cube.shape[0],
        row_end + radius
    )

    chunk_data = cube[read_start:read_end, :, :]

    if not np.isfinite(chunk_data).all():
        raise ValueError(
            f"Non-finite values found in rows {read_start}:{read_end}"
        )

    # Reflect padding handles actual image boundaries.
    padded = np.pad(
        chunk_data,
        (
            (radius, radius),
            (radius, radius),
            (0, 0)
        ),
        mode="reflect"
    )

    for row in range(row_start, row_end):

        # Centre position of the target pixel.
        local_row = row - read_start + radius

        for col in range(width):

            # Extract a correctly centred 5x5 patch.
            patch = padded[
                local_row - radius:local_row + radius + 1,
                col:col + PATCH_SIZE,
                :
            ]

            if patch.shape != (
                PATCH_SIZE,
                PATCH_SIZE,
                SPECTRAL_BANDS
            ):
                raise ValueError(
                    f"Invalid patch shape: {patch.shape}"
                )

            # Convert (5, 5, 224) to (224, 5, 5).
            patch = np.transpose(patch, (2, 0, 1))

            patches.append(patch)
            positions.append((row, col))

            if len(patches) >= BATCH_SIZE:
                flush_batch()

    # Process remaining patches.
    flush_batch()

    return predictions, stress_map


# ==========================================
# 5. RUN CHUNKED INFERENCE
# ==========================================

def run_chunked_inference():

    print("\n========== TERRASPECTRA DAY 17 ==========")

    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    height, width = validate_inputs()

    model = load_model()

    with h5py.File(INPUT_FILE, "r") as h5_file:

        cube = h5_file["processed_cube"]

        with rasterio.open(SOURCE_TIF) as source:

            prediction_profile = source.profile.copy()

            prediction_profile.update(
                driver="GTiff",
                count=1,
                dtype="uint8",
                compress="lzw",
                nodata=None
            )

            probability_profile = prediction_profile.copy()

            probability_profile.update(
                dtype="float32"
            )

            print("\nSource CRS:", source.crs)
            print("Source transform:", source.transform)

            with rasterio.open(
                PREDICTION_TIF,
                "w",
                **prediction_profile
            ) as prediction_dst, rasterio.open(
                PROBABILITY_TIF,
                "w",
                **probability_profile
            ) as probability_dst:

                prediction_dst.set_band_description(
                    1,
                    "Predicted crop health class"
                )

                probability_dst.set_band_description(
                    1,
                    "Predicted stress probability"
                )

                prediction_dst.update_tags(
                    project="TerraSpectra",
                    processing="Chunk-based 3D-CNN",
                    class_0="Healthy",
                    class_1="Stressed",
                    dataset_type="Synthetic",
                    real_world_validation="False"
                )

                probability_dst.update_tags(
                    project="TerraSpectra",
                    processing="Chunk-based 3D-CNN",
                    dataset_type="Synthetic",
                    real_world_validation="False"
                )

                for row_start in range(
                    0,
                    height,
                    CHUNK_ROWS
                ):

                    row_end = min(
                        row_start + CHUNK_ROWS,
                        height
                    )

                    print(
                        f"Processing rows {row_start} to {row_end}"
                    )

                    prediction_chunk, probability_chunk = (
                        process_chunk(
                            model,
                            cube,
                            row_start,
                            row_end,
                            width
                        )
                    )

                    window = Window(
                        0,
                        row_start,
                        width,
                        row_end - row_start
                    )

                    prediction_dst.write(
                        prediction_chunk,
                        1,
                        window=window
                    )

                    probability_dst.write(
                        probability_chunk,
                        1,
                        window=window
                    )

    print("\nChunk-based inference completed.")

    print("Prediction map:", PREDICTION_TIF)
    print("Stress probability map:", PROBABILITY_TIF)

    print("\nDAY 17 COMPLETED SUCCESSFULLY!")


# ==========================================
# MAIN
# ==========================================

if __name__ == "__main__":

    run_chunked_inference()
