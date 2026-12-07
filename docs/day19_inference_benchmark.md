# Day 19 – Inference Optimization and Benchmarking

## 1. Introduction

Day 19 focuses on measuring and analyzing the inference performance of the TerraSpectra 3D-CNN model. The main objective is to evaluate how different batch sizes affect model execution time, processing speed and memory usage during hyperspectral crop-health prediction.

## 2. Objectives

- Benchmark inference using different batch sizes.
- Measure model execution time.
- Calculate pixel-processing speed.
- Monitor CPU and GPU availability.
- Measure memory usage where supported.
- Generate a structured JSON benchmark report.

## 3. Technologies Used

- Python
- PyTorch
- NumPy
- H5py
- PSUtil
- JSON

## 4. Input Files

- `datasets/processed/processed_hyperspectral.h5`
- `models/terraspectra_3dcnn.pth`

## 5. Implementation

The benchmark program was implemented in:

`backend/validation/day19_inference_benchmark.py`

The program loads the processed hyperspectral dataset and trained 3D-CNN model. It extracts 5×5 spatial patches and performs model inference using different batch sizes.

## 6. Benchmark Configuration

| Parameter | Value |
|---|---|
| Spectral bands | 224 |
| Patch size | 5 × 5 |
| Batch sizes | 16, 32, 64, 128 |
| Model | TerraSpectra 3D-CNN |
| Dataset | Synthetic hyperspectral data |
| Execution device | CPU or CUDA GPU, depending on availability |

## 7. Performance Measurements

The benchmark records:

- Total number of processed pixels.
- Model execution time in seconds.
- Processing speed in pixels per second.
- CPU process memory change.
- Peak GPU memory usage when CUDA is available.

The benchmark measures model forward-pass time, including batch tensor creation and device transfer. Dataset loading and patch extraction are excluded.

## 8. Batch Size Comparison

The program evaluates four different batch sizes:

| Batch Size | Execution Time | Processing Speed |
|---|---|---|
| 16 | Generated during execution | Generated during execution |
| 32 | Generated during execution | Generated during execution |
| 64 | Generated during execution | Generated during execution |
| 128 | Generated during execution | Generated during execution |

The fastest batch size is identified using the actual measured execution times.

## 9. Generated Output

The benchmark results are saved in:

`outputs/day19/day19_benchmark_report.json`

The JSON report includes device information, dataset dimensions, benchmark results, memory measurements and the fastest tested batch size.

## 10. Performance Analysis

The benchmark helps evaluate the relationship between batch size and inference performance. Larger batches may improve processing efficiency but can also increase memory requirements.

The optimal batch size depends on the available hardware and measured performance.

## 11. Conclusion

Day 19 establishes a benchmarking workflow for evaluating TerraSpectra 3D-CNN inference performance. Different batch sizes are tested to measure execution time, processing speed and memory usage.

The results provide a foundation for selecting an appropriate batch size and improving inference efficiency.

**Dataset Limitation:** The experiments use synthetic hyperspectral data. Real-world agricultural validation and hardware-specific performance evaluation are still required.