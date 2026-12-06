# Day 18 – Inference Validation and Performance Analysis

## 1. Introduction

Day 18 of the TerraSpectra project focuses on validating the chunk-based hyperspectral inference implemented on Day 17. The purpose is to verify whether chunk-based inference produces results consistent with the original Day 9 inference.

## 2. Objectives

- Compare Day 9 and Day 17 crop-health prediction maps.
- Calculate pixel-level classification agreement.
- Compare stress probability maps.
- Validate GeoTIFF dimensions and geospatial information.
- Check prediction values for validity.
- Generate a structured JSON validation report.

## 3. Technologies Used

- Python
- NumPy
- H5py
- Rasterio
- JSON
- PyTorch model outputs

## 4. Input Files

- `outputs/day9/crop_health_predictions.h5`
- `outputs/day17/chunked_crop_health.tif`
- `outputs/day17/chunked_stress_probability.tif`
- `datasets/sample/hyperspectral_sample.tif`

## 5. Implementation

The validation program was implemented in:

`backend/validation/day18_inference_validation.py`

The program loads the original Day 9 predictions and the Day 17 GeoTIFF outputs. It performs pixel-by-pixel comparisons and checks geospatial consistency.

## 6. Classification Comparison

The validation compared 16,384 pixels.

| Metric | Result |
|---|---:|
| Total pixels | 16,384 |
| Matching pixels | 16,384 |
| Different pixels | 0 |
| Classification agreement | 100% |
| Prediction maps identical | True |

The Day 9 and Day 17 classification maps were identical.

## 7. Probability Comparison

| Metric | Result |
|---|---:|
| Maximum absolute difference | 0.0 |
| Mean absolute difference | 0.0 |
| Probability maps close | True |

Both probability maps produced identical values in this comparison.

## 8. Geospatial Validation

The output GeoTIFF files were checked against the source image.

| Validation | Result |
|---|---|
| Source CRS | EPSG:4326 |
| Day 17 classification CRS | EPSG:4326 |
| Day 17 probability CRS | EPSG:4326 |
| Classification map matches source | True |
| Probability map matches source | True |
| Dimensions match | True |

## 9. Output Validation

| Metric | Result |
|---|---:|
| Healthy pixels | 14,157 |
| Stressed pixels | 2,227 |
| Class values valid | True |
| Probability values valid | True |

## 10. Performance Measurement

The validation and comparison program completed in approximately 0.0897 seconds.

This value represents validation execution time, not the original model inference time.

## 11. Generated Output

The validation report was saved at:

`outputs/day18/day18_validation_report.json`

The report contains classification comparison, probability comparison, geospatial validation, output validation and execution time.

## 12. Conclusion

Day 18 successfully validated the Day 17 chunk-based inference outputs against the original Day 9 predictions.

The classification maps achieved 100% agreement across all 16,384 pixels. The maximum and mean probability differences were both zero. The GeoTIFF outputs also preserved the source coordinate reference system and dimensions.

These results demonstrate consistency between the two inference outputs on the available synthetic dataset. Real-world agricultural validation is still required before practical deployment.
