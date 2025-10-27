from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from fastapi.responses import StreamingResponse
import io
import csv


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Car Model
class Car(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    category: str
    model_name: str
    stock_no: str
    model: str
    ext_color: str  # exterior color
    int_color: str  # interior color
    year: int
    vin: str
    accessories: str = ""
    dis: float = 0.0  # discount
    total_msrp: float
    advertised: float
    online: str = "no"  # yes/no
    promotable: str = "no"  # yes/no
    campaign: str = ""
    presold: str = "no"
    res: str = ""
    comments: str = ""
    rdr: str = ""  # ready date range or similar
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CarCreate(BaseModel):
    category: str
    model_name: str
    stock_no: str
    model: str
    ext_color: str
    int_color: str
    year: int
    vin: str
    accessories: str = ""
    dis: float = 0.0
    total_msrp: float
    advertised: float
    online: str = "no"
    promotable: str = "no"
    campaign: str = ""
    presold: str = "no"
    res: str = ""
    comments: str = ""
    rdr: str = ""

class CarUpdate(BaseModel):
    category: Optional[str] = None
    model_name: Optional[str] = None
    stock_no: Optional[str] = None
    model: Optional[str] = None
    ext_color: Optional[str] = None
    int_color: Optional[str] = None
    year: Optional[int] = None
    vin: Optional[str] = None
    accessories: Optional[str] = None
    dis: Optional[float] = None
    total_msrp: Optional[float] = None
    advertised: Optional[float] = None
    online: Optional[str] = None
    promotable: Optional[str] = None
    campaign: Optional[str] = None
    presold: Optional[str] = None
    res: Optional[str] = None
    comments: Optional[str] = None
    rdr: Optional[str] = None

# Root endpoint
@api_router.get("/")
async def root():
    return {"message": "Car Inventory API"}

# Get all cars with filters
@api_router.get("/cars", response_model=List[Car])
async def get_cars(
    category: Optional[str] = None,
    model_name: Optional[str] = None,
    year: Optional[int] = None,
    ext_color: Optional[str] = None,
    int_color: Optional[str] = None,
    online: Optional[str] = None,
    promotable: Optional[str] = None,
    presold: Optional[str] = None,
    search: Optional[str] = None
):
    query = {}
    
    if category:
        query['category'] = {"$regex": category, "$options": "i"}
    if model_name:
        query['model_name'] = {"$regex": model_name, "$options": "i"}
    if year:
        query['year'] = year
    if ext_color:
        query['ext_color'] = {"$regex": ext_color, "$options": "i"}
    if int_color:
        query['int_color'] = {"$regex": int_color, "$options": "i"}
    if online:
        query['online'] = online
    if promotable:
        query['promotable'] = promotable
    if presold:
        query['presold'] = presold
    
    # General search across multiple fields
    if search:
        query['$or'] = [
            {'model_name': {"$regex": search, "$options": "i"}},
            {'model': {"$regex": search, "$options": "i"}},
            {'vin': {"$regex": search, "$options": "i"}},
            {'stock_no': {"$regex": search, "$options": "i"}},
            {'category': {"$regex": search, "$options": "i"}}
        ]
    
    cars = await db.cars.find(query, {"_id": 0}).to_list(10000)
    
    # Convert ISO string timestamps back to datetime objects
    for car in cars:
        if isinstance(car.get('created_at'), str):
            car['created_at'] = datetime.fromisoformat(car['created_at'])
        if isinstance(car.get('updated_at'), str):
            car['updated_at'] = datetime.fromisoformat(car['updated_at'])
    
    return cars

# Get single car
@api_router.get("/cars/{car_id}", response_model=Car)
async def get_car(car_id: str):
    car = await db.cars.find_one({"id": car_id}, {"_id": 0})
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")
    
    if isinstance(car.get('created_at'), str):
        car['created_at'] = datetime.fromisoformat(car['created_at'])
    if isinstance(car.get('updated_at'), str):
        car['updated_at'] = datetime.fromisoformat(car['updated_at'])
    
    return car

# Create new car
@api_router.post("/cars", response_model=Car)
async def create_car(car_input: CarCreate):
    car_dict = car_input.model_dump()
    car_obj = Car(**car_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = car_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['updated_at'] = doc['updated_at'].isoformat()
    
    await db.cars.insert_one(doc)
    return car_obj

# Update car
@api_router.put("/cars/{car_id}", response_model=Car)
async def update_car(car_id: str, car_update: CarUpdate):
    existing_car = await db.cars.find_one({"id": car_id}, {"_id": 0})
    if not existing_car:
        raise HTTPException(status_code=404, detail="Car not found")
    
    # Get only non-None fields
    update_data = {k: v for k, v in car_update.model_dump().items() if v is not None}
    
    if update_data:
        update_data['updated_at'] = datetime.now(timezone.utc).isoformat()
        await db.cars.update_one({"id": car_id}, {"$set": update_data})
    
    # Fetch updated car
    updated_car = await db.cars.find_one({"id": car_id}, {"_id": 0})
    
    if isinstance(updated_car.get('created_at'), str):
        updated_car['created_at'] = datetime.fromisoformat(updated_car['created_at'])
    if isinstance(updated_car.get('updated_at'), str):
        updated_car['updated_at'] = datetime.fromisoformat(updated_car['updated_at'])
    
    return updated_car

# Delete car
@api_router.delete("/cars/{car_id}")
async def delete_car(car_id: str):
    result = await db.cars.delete_one({"id": car_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Car not found")
    return {"message": "Car deleted successfully"}

# Export cars to CSV
@api_router.get("/cars/export/csv")
async def export_cars():
    cars = await db.cars.find({}, {"_id": 0}).to_list(10000)
    
    if not cars:
        raise HTTPException(status_code=404, detail="No cars found")
    
    # Create CSV in memory
    output = io.StringIO()
    
    # Define field order
    fieldnames = [
        'id', 'category', 'model_name', 'stock_no', 'model', 'ext_color', 'int_color',
        'year', 'vin', 'accessories', 'dis', 'total_msrp', 'advertised', 'online',
        'promotable', 'campaign', 'presold', 'res', 'comments', 'rdr', 'created_at', 'updated_at'
    ]
    
    writer = csv.DictWriter(output, fieldnames=fieldnames)
    writer.writeheader()
    
    for car in cars:
        writer.writerow(car)
    
    output.seek(0)
    
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=inventory.csv"}
    )

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()