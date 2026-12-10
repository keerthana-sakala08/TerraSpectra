
import csv
import random
from pathlib import Path
from datetime import date, timedelta

# ==========================================
# TERRASPECTRA - 1000 SAMPLE FARMER RECORDS
# ==========================================

random.seed(42)

OUTPUT_FILE = Path(__file__).parent / "terraspectra_demo_crops.csv"

# Sample farmer names
farmer_names = [
    "Ravi Kumar", "Suresh", "Lakshmi", "Ramesh",
    "Anil", "Padma", "Krishna", "Venkatesh",
    "Srinivas", "Kavitha", "Madhavi", "Arjun",
    "Naveen", "Bhavani", "Prasad", "Divya",
    "Raju", "Swathi", "Manoj", "Haritha",
    "Chandra", "Geetha", "Mahesh", "Priya",
    "Kiran", "Sunitha", "Vijay", "Ramya"
]

# Andhra Pradesh sample locations
locations = [
    "Guntur", "Vijayawada", "Tenali", "Bapatla",
    "Ongole", "Narasaraopet", "Mangalagiri",
    "Chilakaluripet", "Repalle", "Amaravati",
    "Machilipatnam", "Eluru", "Nuzvid",
    "Ponnur", "Sattenapalli", "Tadepalli",
    "Gudivada", "Mylavaram", "Piduguralla",
    "Vinukonda"
]

# Crop information
crops = [
    "Paddy", "Chilli", "Cotton", "Tomato",
    "Maize", "Groundnut", "Sugarcane",
    "Turmeric", "Banana", "Onion"
]

soil_types = [
    "Red Soil", "Black Soil", "Sandy Soil",
    "Alluvial Soil", "Clay Soil"
]

growth_stages = [
    "Germination", "Seedling", "Vegetative",
    "Flowering", "Fruiting", "Maturity"
]

irrigation_types = [
    "Drip Irrigation", "Sprinkler",
    "Canal", "Borewell", "Rain-fed"
]

weather_conditions = [
    "Sunny", "Partly Cloudy", "Cloudy",
    "Light Rain", "Humid"
]

health_statuses = [
    "Healthy", "Healthy", "Healthy",
    "Moderate", "Needs Attention"
]

precautions = {
    "Healthy": "Continue regular crop monitoring",
    "Moderate": "Monitor leaves and soil moisture",
    "Needs Attention": "Inspect affected plants and seek expert advice"
}

# Generate records
records = []

start_date = date(2026, 1, 1)

for i in range(1, 1001):

    health = random.choice(health_statuses)

    crop = random.choice(crops)

    record_date = start_date + timedelta(
        days=random.randint(0, 343)
    )

    soil_moisture = random.randint(20, 85)
    temperature = random.randint(22, 40)
    humidity = random.randint(35, 95)

    if health == "Healthy":
        health_score = random.randint(80, 99)
    elif health == "Moderate":
        health_score = random.randint(50, 79)
    else:
        health_score = random.randint(20, 49)

    record = {
        "farmer_id": f"F{i:04d}",
        "farmer_name": random.choice(farmer_names),
        "location": random.choice(locations),
        "state": "Andhra Pradesh",
        "crop": crop,
        "area_acres": round(random.uniform(0.25, 10.0), 2),
        "soil_type": random.choice(soil_types),
        "growth_stage": random.choice(growth_stages),
        "health_status": health,
        "plant_health_score": health_score,
        "soil_moisture": soil_moisture,
        "temperature_c": temperature,
        "humidity_percent": humidity,
        "irrigation_type": random.choice(irrigation_types),
        "weather": random.choice(weather_conditions),
        "precaution": precautions[health],
        "record_date": record_date.isoformat()
    }

    records.append(record)


# ==========================================
# SAVE DATA TO CSV
# ==========================================

with open(OUTPUT_FILE, "w", newline="", encoding="utf-8") as file:

    writer = csv.DictWriter(
        file,
        fieldnames=records[0].keys()
    )

    writer.writeheader()
    writer.writerows(records)


# ==========================================
# DISPLAY DATASET SUMMARY
# ==========================================

print("\n" + "=" * 55)
print("       TERRASPECTRA DATASET GENERATOR")
print("=" * 55)

print(f"\nTotal farmer records : {len(records)}")

print(f"Unique farmer IDs   : {len(set(r['farmer_id'] for r in records))}")

print(f"Total crop types    : {len(crops)}")

print(f"Output file         : {OUTPUT_FILE}")

print("\nCROP DISTRIBUTION")
print("-" * 35)

for crop in crops:
    count = sum(1 for r in records if r["crop"] == crop)
    print(f"{crop:<20} : {count}")

print("\nHEALTH DISTRIBUTION")
print("-" * 35)

for status in ["Healthy", "Moderate", "Needs Attention"]:
    count = sum(1 for r in records if r["health_status"] == status)
    print(f"{status:<20} : {count}")

total_area = sum(r["area_acres"] for r in records)

print("\nDATASET STATISTICS")
print("-" * 35)
print(f"Total farm area     : {total_area:.2f} acres")
print(f"Average temperature: {sum(r['temperature_c'] for r in records) / len(records):.2f} C")
print(f"Average moisture   : {sum(r['soil_moisture'] for r in records) / len(records):.2f}%")

print("\n" + "=" * 55)
print("SUCCESS: 1000 SAMPLE RECORDS GENERATED!")
print("=" * 55)
print(f"\nCSV saved at: {OUTPUT_FILE}")
