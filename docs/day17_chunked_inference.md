# Day 17 – Chunk-Based Hyperspectral Inference

## 1. Objective

The objective of Day 17 was to implement a memory-efficient chunk-based inference pipeline for the TerraSpectra hyperspectral crop health monitoring system.

Instead of processing the complete hyperspectral image at once, the image is divided into smaller row-based chunks and processed using the trained 3D-CNN model.

## 2. Technologies Used

- Python
- NumPy
- PyTorch
- Rasterio
- HDF5 (h5py)
- GeoTIFF
- Pathlib

## 3. Input Files

- Processed hyperspectral dataset: `datasets/processed/processed_hyperspectral.h5`
- Source GeoTIFF: `datasets/sample/hyperspectral_sample.tif`
- Trained model: `models/terraspectra_3dcnn.pth`

## 4. Implementation

Created the file:

`backend/inference/chunked_inference.py`

Implemented the following functions:

1. `load_model()` – Loads the trained TerraSpectra 3D-CNN model.
2. `validate_inputs()` – Checks input files, spectral bands, image dimensions, and GIS metadata.
3. `predict_batch()` – Performs predictions on batches of hyperspectral patches.
4. `process_chunk()` – Extracts 5×5 spatial patches and processes image chunks.
5. `run_chunked_inference()` – Executes the complete inference pipeline and exports GeoTIFF outputs.

## 5. Processing Configuration

| Parameter | Value |
|---|---|
| Image dimensions | 128 × 128 |
| Spectral bands | 224 |
| Patch size | 5 × 5 |
| Batch size | 64 |
| Chunk size | 16 rows |
| Number of chunks | 8 |
| Model | TerraSpectra3DCNN |
| Dataset | Synthetic |

## 6. Generated Outputs

The following output files were generated:

- `outputs/day17/chunked_crop_health.tif`
- `outputs/day17/chunked_stress_probability.tif`

### Classification map

Stores the predicted crop health class:

- Class 0 – Healthy
- Class 1 – Stressed

### Stress probability map

Stores the model's predicted probability of the stressed class for each pixel.

## 7. GIS Metadata Preservation

The generated GeoTIFF files preserve the spatial metadata of the original source GeoTIFF.

- Coordinate Reference System: EPSG:4326
- Image dimensions: 128 × 128
- Classification data type: uint8
- Probability data type: float32

## 8. Validation Results

The generated outputs were checked successfully.

| Validation | Result |
|---|---|
| Input validation | Passed |
| Model loading | Passed |
| Chunk processing | Passed |
| GeoTIFF generation | Passed |
| Classification values | 0 and 1 |
| Probability values | Finite |
| Output dimensions | 128 × 128 |
| CRS preservation | EPSG:4326 |
| Real-world validation | Not performed |

The classification map contains only valid class values, and the probability map contains finite values between approximately 0.00194 and 0.99959.

## 9. Conclusion

Day 17 successfully implemented chunk-based hyperspectral inference using the TerraSpectra 3D-CNN model.

The pipeline processed the 128 × 128 hyperspectral image in eight chunks and generated crop health classification and stress probability GeoTIFF maps while preserving the source GIS metadata.

The dataset is synthetic, and real-world crop validation has not yet been performed.

**Note:** Exact prediction equivalence with the Day 9 full-image inference must be confirmed through pixel-wise comparison before claiming identical results.