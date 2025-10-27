# Car Inventory Tracking System

A full-stack inventory management system for car dealerships with REST API, built with FastAPI, React, and MongoDB.

## Features

- **Complete Inventory Management**: Add, edit, delete, and view vehicle inventory
- **Advanced Filtering**: Filter by category, model, year, colors, online status, promotable, and presold
- **Global Search**: Search across multiple fields (model name, VIN, stock number, category)
- **CSV Export**: Export entire inventory to CSV format
- **REST API**: Full RESTful API for third-party integrations
- **Responsive Design**: Modern UI that works on desktop and mobile devices

## Tech Stack

- **Backend**: FastAPI (Python)
- **Frontend**: React with Shadcn/UI components
- **Database**: MongoDB
- **Styling**: Tailwind CSS

## Data Model

Each vehicle record contains:

- `id`: Unique identifier (UUID)
- `category`: Vehicle category (SUV, Sedan, Truck, etc.)
- `model_name`: Brand and model name
- `stock_no`: Stock number
- `model`: Specific model variant
- `ext_color`: Exterior color
- `int_color`: Interior color
- `year`: Manufacturing year
- `vin`: Vehicle Identification Number
- `accessories`: Additional accessories
- `dis`: Discount amount
- `total_msrp`: Total MSRP price
- `advertised`: Advertised price
- `online`: Online listing status (yes/no)
- `promotable`: Promotable status (yes/no)
- `campaign`: Marketing campaign name
- `presold`: Presold status (yes/no)
- `res`: Reservation information
- `comments`: Additional comments
- `rdr`: Ready date range or related info
- `created_at`: Creation timestamp
- `updated_at`: Last update timestamp

## API Documentation

### Base URL

```
https://auto-tracker-rest.preview.emergentagent.com/api
```

### Endpoints

#### 1. Get All Vehicles

**GET** `/api/cars`

Retrieve all vehicles in inventory.

```bash
curl -X GET "https://auto-tracker-rest.preview.emergentagent.com/api/cars"
```

**Query Parameters** (all optional):
- `category`: Filter by category
- `model_name`: Filter by model name
- `year`: Filter by year
- `ext_color`: Filter by exterior color
- `int_color`: Filter by interior color
- `online`: Filter by online status (yes/no)
- `promotable`: Filter by promotable status (yes/no)
- `presold`: Filter by presold status (yes/no)
- `search`: Global search across multiple fields

**Example with filters:**

```bash
# Filter by category
curl -X GET "https://auto-tracker-rest.preview.emergentagent.com/api/cars?category=SUV"

# Filter by year and online status
curl -X GET "https://auto-tracker-rest.preview.emergentagent.com/api/cars?year=2024&online=yes"

# Global search
curl -X GET "https://auto-tracker-rest.preview.emergentagent.com/api/cars?search=Honda"

# Filter promotable vehicles
curl -X GET "https://auto-tracker-rest.preview.emergentagent.com/api/cars?promotable=yes"
```

**Response:**

```json
[
  {
    "id": "01a046e0-381c-4adb-b061-2154dbc84ad9",
    "category": "SUV",
    "model_name": "Honda CR-V",
    "stock_no": "CR001",
    "model": "EX-L",
    "ext_color": "Crystal Black Pearl",
    "int_color": "Black Leather",
    "year": 2024,
    "vin": "2HKRM4H78NH123456",
    "accessories": "Navigation, Sunroof",
    "dis": 2000.0,
    "total_msrp": 35000.0,
    "advertised": 33000.0,
    "online": "yes",
    "promotable": "yes",
    "campaign": "Summer Sale",
    "presold": "no",
    "res": "",
    "comments": "Recently arrived, excellent condition",
    "rdr": "2024-10",
    "created_at": "2025-10-27T02:37:18.245878Z",
    "updated_at": "2025-10-27T02:37:18.245884Z"
  }
]
```

#### 2. Get Single Vehicle

**GET** `/api/cars/{car_id}`

Retrieve a specific vehicle by ID.

```bash
curl -X GET "https://auto-tracker-rest.preview.emergentagent.com/api/cars/01a046e0-381c-4adb-b061-2154dbc84ad9"
```

**Response:** Single vehicle object (same structure as array item above)

#### 3. Create Vehicle

**POST** `/api/cars`

Add a new vehicle to inventory.

```bash
curl -X POST "https://auto-tracker-rest.preview.emergentagent.com/api/cars" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "SUV",
    "model_name": "Honda CR-V",
    "stock_no": "CR001",
    "model": "EX-L",
    "ext_color": "Crystal Black Pearl",
    "int_color": "Black Leather",
    "year": 2024,
    "vin": "2HKRM4H78NH123456",
    "accessories": "Navigation, Sunroof",
    "dis": 2000,
    "total_msrp": 35000,
    "advertised": 33000,
    "online": "yes",
    "promotable": "yes",
    "campaign": "Summer Sale",
    "presold": "no",
    "res": "",
    "comments": "Recently arrived, excellent condition",
    "rdr": "2024-10"
  }'
```

**Required Fields:**
- `category`
- `model_name`
- `stock_no`
- `model`
- `ext_color`
- `int_color`
- `year`
- `vin`
- `total_msrp`
- `advertised`

**Optional Fields:** All other fields are optional and have default values.

**Response:** Created vehicle object with generated `id`, `created_at`, and `updated_at` fields.

#### 4. Update Vehicle

**PUT** `/api/cars/{car_id}`

Update an existing vehicle. Only provide fields you want to update.

```bash
curl -X PUT "https://auto-tracker-rest.preview.emergentagent.com/api/cars/01a046e0-381c-4adb-b061-2154dbc84ad9" \
  -H "Content-Type: application/json" \
  -d '{
    "advertised": 32000,
    "online": "no",
    "comments": "Price reduced"
  }'
```

**Response:** Updated vehicle object.

#### 5. Delete Vehicle

**DELETE** `/api/cars/{car_id}`

Remove a vehicle from inventory.

```bash
curl -X DELETE "https://auto-tracker-rest.preview.emergentagent.com/api/cars/01a046e0-381c-4adb-b061-2154dbc84ad9"
```

**Response:**

```json
{
  "message": "Car deleted successfully"
}
```

#### 6. Export to CSV

**GET** `/api/cars/export/csv`

Export entire inventory to CSV format.

```bash
curl -X GET "https://auto-tracker-rest.preview.emergentagent.com/api/cars/export/csv" -o inventory.csv
```

**Response:** CSV file download

## Usage Examples

### Python Example

```python
import requests
import json

API_BASE = "https://auto-tracker-rest.preview.emergentagent.com/api"

# Get all vehicles
response = requests.get(f"{API_BASE}/cars")
vehicles = response.json()
print(f"Total vehicles: {len(vehicles)}")

# Filter by category
response = requests.get(f"{API_BASE}/cars", params={"category": "SUV"})
suvs = response.json()
print(f"SUVs in inventory: {len(suvs)}")

# Add new vehicle
new_car = {
    "category": "Sedan",
    "model_name": "Toyota Camry",
    "stock_no": "TC001",
    "model": "XLE",
    "ext_color": "Silver",
    "int_color": "Black",
    "year": 2024,
    "vin": "4T1K61AK1PU123456",
    "accessories": "Premium Audio",
    "dis": 1500,
    "total_msrp": 32000,
    "advertised": 30500,
    "online": "yes",
    "promotable": "no",
    "campaign": "",
    "presold": "no",
    "res": "",
    "comments": "",
    "rdr": ""
}

response = requests.post(f"{API_BASE}/cars", json=new_car)
if response.status_code == 200:
    created = response.json()
    print(f"Vehicle added with ID: {created['id']}")

# Update vehicle
car_id = created['id']
updates = {
    "online": "no",
    "comments": "Sold"
}
response = requests.put(f"{API_BASE}/cars/{car_id}", json=updates)
print("Vehicle updated")

# Delete vehicle
response = requests.delete(f"{API_BASE}/cars/{car_id}")
print("Vehicle deleted")
```

### JavaScript Example

```javascript
const API_BASE = 'https://auto-tracker-rest.preview.emergentagent.com/api';

// Get all vehicles
fetch(`${API_BASE}/cars`)
  .then(response => response.json())
  .then(vehicles => {
    console.log(`Total vehicles: ${vehicles.length}`);
  });

// Filter by promotable status
fetch(`${API_BASE}/cars?promotable=yes`)
  .then(response => response.json())
  .then(vehicles => {
    console.log('Promotable vehicles:', vehicles);
  });

// Add new vehicle
const newCar = {
  category: 'Truck',
  model_name: 'Ford F-150',
  stock_no: 'FF001',
  model: 'Lariat',
  ext_color: 'Black',
  int_color: 'Camel',
  year: 2024,
  vin: '1FTFW1E56KFA12345',
  accessories: 'Tow Package',
  dis: 3000,
  total_msrp: 58000,
  advertised: 55000,
  online: 'yes',
  promotable: 'yes',
  campaign: 'Fall Special',
  presold: 'no',
  res: '',
  comments: '',
  rdr: ''
};

fetch(`${API_BASE}/cars`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(newCar)
})
  .then(response => response.json())
  .then(created => {
    console.log('Vehicle added:', created.id);
    
    // Update the vehicle
    return fetch(`${API_BASE}/cars/${created.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ online: 'no' })
    });
  })
  .then(response => response.json())
  .then(updated => {
    console.log('Vehicle updated:', updated);
  });
```

## Development Setup

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn server:app --reload --host 0.0.0.0 --port 8001
```

### Frontend

```bash
cd frontend
yarn install
yarn start
```

## Environment Variables

### Backend (.env)

```
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
CORS_ORIGINS=*
```

### Frontend (.env)

```
REACT_APP_BACKEND_URL=https://auto-tracker-rest.preview.emergentagent.com
```

## Error Handling

All API endpoints return appropriate HTTP status codes:

- `200 OK`: Successful request
- `404 Not Found`: Resource not found
- `422 Unprocessable Entity`: Invalid request data
- `500 Internal Server Error`: Server error

Error responses include a detail message:

```json
{
  "detail": "Car not found"
}
```

## License

MIT
