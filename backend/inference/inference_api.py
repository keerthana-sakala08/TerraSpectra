
from pathlib import Path

import h5py
import numpy as np
import torch

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.models.cnn3d_model import TerraSpectra3DCNN


# ==========================================
# TERRASPECTRA - DAY 16
# FASTAPI CROP HEALTH INFERENCE
# ==========================================

PROJECT_ROOT = Path(__file__).resolve().parents[2]

INPUT_FILE = (
    PROJECT_ROOT
    / "datasets"
    / "processed"
    / "processed_hyperspectral.h5"
)

MODEL_FILE = (
    PROJECT_ROOT
    / "models"
    / "terraspectra_3dcnn.pth"
)

PATCH_SIZE = 5
BATCH_SIZE = 64

DEVICE = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

router = APIRouter(prefix="/api/inference", tags=["AI Inference"])

model = None


class PredictionResponse(BaseModel):
    project: str
    model: str
    input_shape: list[int]
    total_pixels: int
    healthy_pixels: int
    stressed_pixels: int
    healthy_percentage: float
    stressed_percentage: float
    average_stress_probability: float
    dataset_type: str
    real_world_validation: bool


def load_trained_model():

    global model

    if model is not None:
        return model

    if not MODEL_FILE.exists():
        raise FileNotFoundError(
            f"Trained model not found: {MODEL_FILE}"
        )

    loaded_model = TerraSpectra3DCNN().to(DEVICE)

    state_dict = torch.load(
        MODEL_FILE,
        map_location=DEVICE,
        weights_only=True
    )

    loaded_model.load_state_dict(state_dict)
    loaded_model.eval()

    model = loaded_model

    return model


def load_hyperspectral_cube():

    if not INPUT_FILE.exists():
        raise FileNotFoundError(
            f"Processed hyperspectral file not found: {INPUT_FILE}"
        )

    with h5py.File(INPUT_FILE, "r") as file:

        if "processed_cube" not in file:
            raise ValueError(
                "processed_cube dataset not found in HDF5 file."
            )

        cube = file["processed_cube"][:]

    if cube.ndim != 3:
        raise ValueError(
            "Expected a 3D hyperspectral cube."
        )

    if cube.shape[2] != 224:
        raise ValueError(
            "Expected exactly 224 spectral bands."
        )

    if not np.isfinite(cube).all():
        raise ValueError(
            "Hyperspectral cube contains invalid values."
        )

    return cube.astype(np.float32)


def run_prediction(cube, trained_model):

    height, width, bands = cube.shape

    radius = PATCH_SIZE // 2

    padded_cube = np.pad(
        cube,
        (
            (radius, radius),
            (radius, radius),
            (0, 0)
        ),
        mode="reflect"
    )

    predictions = np.zeros(
        (height, width),
        dtype=np.uint8
    )

    stress_probabilities = np.zeros(
        (height, width),
        dtype=np.float32
    )

    batch_patches = []
    batch_positions = []

    def predict_batch():

        if not batch_patches:
            return

        batch_array = np.stack(
            batch_patches
        ).astype(np.float32)

        input_tensor = torch.from_numpy(
            batch_array[:, np.newaxis, :, :, :]
        ).to(DEVICE)

        with torch.inference_mode():

            outputs = trained_model(input_tensor)

            probabilities = torch.softmax(
                outputs,
                dim=1
            )

            predicted_classes = torch.argmax(
                probabilities,
                dim=1
            )

            stress_scores = probabilities[:, 1]

        predicted_classes = (
            predicted_classes.cpu().numpy()
        )

        stress_scores = stress_scores.cpu().numpy()

        for index, (row, col) in enumerate(batch_positions):

            predictions[row, col] = predicted_classes[index]

            stress_probabilities[row, col] = (
                stress_scores[index]
            )

        batch_patches.clear()
        batch_positions.clear()

    for row in range(height):

        for col in range(width):

            patch = padded_cube[
                row:row + PATCH_SIZE,
                col:col + PATCH_SIZE,
                :
            ]

            patch = np.transpose(
                patch,
                (2, 0, 1)
            )

            batch_patches.append(patch)
            batch_positions.append((row, col))

            if len(batch_patches) >= BATCH_SIZE:
                predict_batch()

    predict_batch()

    return predictions, stress_probabilities


@router.get("/health")
def inference_health():

    return {
        "service": "TerraSpectra AI Inference",
        "status": "available",
        "model": "TerraSpectra3DCNN",
        "device": str(DEVICE)
    }


@router.post(
    "/predict",
    response_model=PredictionResponse
)
def predict_crop_health():

    try:

        cube = load_hyperspectral_cube()

        trained_model = load_trained_model()

        predictions, stress_probabilities = run_prediction(
            cube,
            trained_model
        )

        total_pixels = int(predictions.size)

        healthy_pixels = int(
            np.sum(predictions == 0)
        )

        stressed_pixels = int(
            np.sum(predictions == 1)
        )

        healthy_percentage = (
            healthy_pixels / total_pixels
        ) * 100

        stressed_percentage = (
            stressed_pixels / total_pixels
        ) * 100

        average_stress_probability = float(
            np.mean(stress_probabilities)
        )

        return PredictionResponse(
            project="TerraSpectra",
            model="TerraSpectra3DCNN",
            input_shape=list(cube.shape),
            total_pixels=total_pixels,
            healthy_pixels=healthy_pixels,
            stressed_pixels=stressed_pixels,
            healthy_percentage=round(
                healthy_percentage, 2
            ),
            stressed_percentage=round(
                stressed_percentage, 2
            ),
            average_stress_probability=round(
                average_stress_probability, 4
            ),
            dataset_type="synthetic",
            real_world_validation=False
        )

    except FileNotFoundError as error:

        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    except (ValueError, OSError) as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Inference failed: {error}"
        )
