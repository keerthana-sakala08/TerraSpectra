# 🌱 TerraSpectra – AI-Powered Smart Agriculture Platform

TerraSpectra is an AI-powered smart agriculture platform designed to help farmers monitor crop health, understand weather conditions, plan irrigation, and make better farming decisions using technology.

The project combines machine learning, hyperspectral image analysis, weather information, and a user-friendly web interface to support smarter and more efficient agriculture.

## 🎯 Project Objectives

- Monitor crop health using AI-based analysis.
- Identify healthy and stressed crop regions.
- Provide weather information and irrigation guidance.
- Help farmers plan suitable crops.
- Support plant scanning through the application.
- Provide agricultural insights through an interactive dashboard.
- Make smart farming information easier to understand.

## 🚀 Features Implemented

### 1. Farmer Login
- Farmer login interface.
- Dashboard access after login.
- Farmer-oriented application interface.

### 2. Smart Agriculture Dashboard
- Interactive dashboard.
- Crop health analytics.
- Crop-related information.
- Weather and farming information sections.
- Navigation between application modules.

### 3. AI-Based Crop Health Analysis
- Hyperspectral image processing.
- Crop health classification.
- Healthy and stressed crop identification.
- 3D-CNN-based inference.
- Crop health analytics and probability outputs.

### 4. Plant Scanner
- Dedicated plant scanning interface.
- Plant image scanning workflow.
- Crop health information interface.

### 5. Weather Monitoring
- Weather information using weather API integration.
- Weather-based farming awareness.
- Weather-related precautions.

### 6. Irrigation Management
- Soil moisture input.
- Irrigation guidance based on soil moisture.
- Water management support.

### 7. Crop Planner
- Crop planning interface.
- Crop selection and planning guidance.
- Soil, season, and water-related considerations.
- Illustrative crop recommendations.

### 8. Farmer Profile
- Farmer profile interface.
- Farmer-related information management.

## 🧠 Machine Learning and Data Processing

TerraSpectra uses a hyperspectral image analysis pipeline.

**Technical workflow:**

1. Hyperspectral data generation and preprocessing.
2. Spectral data normalization.
3. Image patch extraction.
4. 3D-CNN model training.
5. Crop health prediction.
6. Chunk-based inference.
7. Crop health analytics and validation.

### Model Details

- Model: 3D Convolutional Neural Network (3D-CNN)
- Input: Hyperspectral image data
- Spectral bands: 224
- Spatial patch size: 5 × 5
- Output classes:
  - Healthy
  - Disease-stressed

*Note: The current hyperspectral model and demo dataset are based on synthetic data. Real-world crop diagnosis requires validation with real, labelled field data. Ordinary RGB phone-camera images require a compatible RGB disease detection model.*

## 🛠️ Technologies Used

| Area | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS |
| Backend | Python, FastAPI |
| Machine Learning | PyTorch, Scikit-learn |
| Data Processing | NumPy, Pandas |
| Hyperspectral Processing | Rasterio, HDF5, h5py |
| Visualization | Recharts |
| Icons | Lucide React |
| Weather | Open-Meteo API |
| Version Control | Git and GitHub |

## 📂 Project Structure

```text
TerraSpectra/
│
├── backend/
│   ├── inference/
│   ├── validation/
│   └── app.py
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── i18n/
│       ├── App.jsx
│       ├── App.css
│       ├── Login.jsx
│       ├── Login.css
│       ├── FarmerProfile.jsx
│       ├── FarmerProfile.css
│       ├── PlantScanner.jsx
│       ├── PlantScanner.css
│       ├── FarmPlanning.jsx
│       ├── FarmPlanning.css
│       └── main.jsx
│
├── sample_data/
│   └── terraspectra_demo_crops.csv
│
├── outputs/
│   ├── day15/
│   ├── day17/
│   └── day19/
│
├── docs/
│
├── requirements.txt
└── README.md
```

*The structure above represents the main project modules; individual files and output folders may change as development continues.*

## ⚙️ Installation and Setup

### Prerequisites

- Python 3.13+
- Node.js
- npm
- Git
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/keerthana-sakala08/TerraSpectra.git
cd TerraSpectra
```

### 2. Create a Python Virtual Environment

```bash
python -m venv venv
```

Activate it on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 3. Install Backend Dependencies

```bash
pip install -r requirements.txt
```

### 4. Start the Backend

From the project root:

```bash
python -m uvicorn backend.app:app --reload --host 127.0.0.1 --port 8000
```

Backend API:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 5. Install Frontend Dependencies

Open another terminal:

```powershell
cd frontend
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

Open:

`http://localhost:5173`

## 🔗 Backend API Modules

| Endpoint | Purpose |
|---|---|
| `/health` | Backend health check |
| `/api/analytics/crop-health` | Crop health analytics |
| `/api/inference/predict` | Hyperspectral crop inference |
| `/api/languages` | Language-related information |

## 📊 Demo Dataset

A synthetic agriculture dataset is generated for development and testing.

Dataset details:

- 1,000 demo records.
- Crop information.
- Soil information.
- Weather-related fields.
- Plant health status.
- Irrigation information.
- Farming precautions.

Dataset file:

`sample_data/terraspectra_demo_crops.csv`

**Important:** These are synthetic demonstration records, not actual farmer records or verified field measurements.

## 🔄 Current Development Progress

| Module | Status |
|---|---|
| Project setup | Completed |
| Backend setup | Implemented |
| Hyperspectral preprocessing | Implemented |
| 3D-CNN model | Implemented |
| Crop health inference | Implemented |
| Chunked inference | Implemented |
| Model validation | Implemented |
| Performance benchmarking | Implemented |
| Farmer login interface | Implemented |
| Dashboard | Implemented |
| Farmer profile | Implemented |
| Plant scanner interface | Implemented |
| Weather monitoring | Implemented |
| Irrigation guidance | Implemented |
| Crop planner | Implemented |
| Harvest calendar | Planned |
| Farm finance | Planned |
| Marketplace and payments | Planned |
| Order tracking | Planned |

## 🔮 Future Enhancements

- Real-world crop disease detection using RGB images.
- Integration with verified agricultural datasets.
- Multilingual farmer assistance.
- Improved location-based weather and irrigation recommendations.
- Harvest calendar and farm activity reminders.
- Farm income and expense management.
- Agricultural marketplace.
- Secure authentication and payment integration.
- Order tracking and notifications.
- Field testing and model performance validation.

## 👩‍💻 Developer

**Keerthana Sakala**

B.Tech – Artificial Intelligence / Computer Science

GitHub: [keerthana-sakala08](https://github.com/keerthana-sakala08)

## 📌 Project Vision

To empower farmers with accessible AI-powered agricultural technology, improve crop monitoring, encourage efficient resource utilization, and support informed farming decisions.

---

⭐ **TerraSpectra – Bringing Artificial Intelligence into Agriculture.**