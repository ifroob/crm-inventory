import React, { useState, useEffect } from 'react';
import '@/App.css';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { Plus, Download, Search, Filter, Edit, Trash2, X } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [cars, setCars] = useState([]);
  const [filteredCars, setFilteredCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(true);
  
  // Filter states
  const [filters, setFilters] = useState({
    category: '',
    model_name: '',
    year: '',
    ext_color: '',
    int_color: '',
    online: '',
    promotable: '',
    presold: '',
  });

  // Form state
  const [formData, setFormData] = useState({
    category: '',
    model_name: '',
    stock_no: '',
    model: '',
    ext_color: '',
    int_color: '',
    year: new Date().getFullYear(),
    vin: '',
    accessories: '',
    dis: 0,
    total_msrp: 0,
    advertised: 0,
    online: 'no',
    promotable: 'no',
    campaign: '',
    presold: 'no',
    res: '',
    comments: '',
    rdr: '',
  });

  useEffect(() => {
    fetchCars();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [cars, filters, searchTerm]);

  const fetchCars = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/cars`);
      setCars(response.data);
    } catch (error) {
      console.error('Error fetching cars:', error);
      toast.error('Failed to fetch inventory');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...cars];

    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(
        (car) =>
          car.model_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          car.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
          car.vin.toLowerCase().includes(searchTerm.toLowerCase()) ||
          car.stock_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
          car.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply filters
    if (filters.category) {
      filtered = filtered.filter((car) =>
        car.category.toLowerCase().includes(filters.category.toLowerCase())
      );
    }
    if (filters.model_name) {
      filtered = filtered.filter((car) =>
        car.model_name.toLowerCase().includes(filters.model_name.toLowerCase())
      );
    }
    if (filters.year) {
      filtered = filtered.filter((car) => car.year === parseInt(filters.year));
    }
    if (filters.ext_color) {
      filtered = filtered.filter((car) =>
        car.ext_color.toLowerCase().includes(filters.ext_color.toLowerCase())
      );
    }
    if (filters.int_color) {
      filtered = filtered.filter((car) =>
        car.int_color.toLowerCase().includes(filters.int_color.toLowerCase())
      );
    }
    if (filters.online) {
      filtered = filtered.filter((car) => car.online === filters.online);
    }
    if (filters.promotable) {
      filtered = filtered.filter((car) => car.promotable === filters.promotable);
    }
    if (filters.presold) {
      filtered = filtered.filter((car) => car.presold === filters.presold);
    }

    setFilteredCars(filtered);
  };

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      model_name: '',
      year: '',
      ext_color: '',
      int_color: '',
      online: '',
      promotable: '',
      presold: '',
    });
    setSearchTerm('');
  };

  const handleAddCar = async () => {
    try {
      await axios.post(`${API}/cars`, formData);
      toast.success('Car added successfully');
      setShowAddDialog(false);
      resetForm();
      fetchCars();
    } catch (error) {
      console.error('Error adding car:', error);
      toast.error('Failed to add car');
    }
  };

  const handleEditCar = async () => {
    try {
      await axios.put(`${API}/cars/${editingCar.id}`, formData);
      toast.success('Car updated successfully');
      setShowEditDialog(false);
      setEditingCar(null);
      resetForm();
      fetchCars();
    } catch (error) {
      console.error('Error updating car:', error);
      toast.error('Failed to update car');
    }
  };

  const handleDeleteCar = async (carId) => {
    if (!window.confirm('Are you sure you want to delete this car?')) return;

    try {
      await axios.delete(`${API}/cars/${carId}`);
      toast.success('Car deleted successfully');
      fetchCars();
    } catch (error) {
      console.error('Error deleting car:', error);
      toast.error('Failed to delete car');
    }
  };

  const openEditDialog = (car) => {
    setEditingCar(car);
    setFormData({ ...car });
    setShowEditDialog(true);
  };

  const resetForm = () => {
    setFormData({
      category: '',
      model_name: '',
      stock_no: '',
      model: '',
      ext_color: '',
      int_color: '',
      year: new Date().getFullYear(),
      vin: '',
      accessories: '',
      dis: 0,
      total_msrp: 0,
      advertised: 0,
      online: 'no',
      promotable: 'no',
      campaign: '',
      presold: 'no',
      res: '',
      comments: '',
      rdr: '',
    });
  };

  const handleExport = async () => {
    try {
      const response = await axios.get(`${API}/cars/export/csv`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'inventory.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Inventory exported successfully');
    } catch (error) {
      console.error('Error exporting:', error);
      toast.error('Failed to export inventory');
    }
  };

  const CarForm = ({ onSubmit, submitText }) => (
    <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="category">Category</Label>
          <Input
            id="category"
            data-testid="car-form-category"
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="model_name">Model Name</Label>
          <Input
            id="model_name"
            data-testid="car-form-model-name"
            value={formData.model_name}
            onChange={(e) => setFormData({ ...formData, model_name: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="stock_no">Stock No</Label>
          <Input
            id="stock_no"
            data-testid="car-form-stock-no"
            value={formData.stock_no}
            onChange={(e) => setFormData({ ...formData, stock_no: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="model">Model</Label>
          <Input
            id="model"
            data-testid="car-form-model"
            value={formData.model}
            onChange={(e) => setFormData({ ...formData, model: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="ext_color">Exterior Color</Label>
          <Input
            id="ext_color"
            data-testid="car-form-ext-color"
            value={formData.ext_color}
            onChange={(e) => setFormData({ ...formData, ext_color: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="int_color">Interior Color</Label>
          <Input
            id="int_color"
            data-testid="car-form-int-color"
            value={formData.int_color}
            onChange={(e) => setFormData({ ...formData, int_color: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="year">Year</Label>
          <Input
            id="year"
            type="number"
            data-testid="car-form-year"
            value={formData.year}
            onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
          />
        </div>
        <div>
          <Label htmlFor="vin">VIN</Label>
          <Input
            id="vin"
            data-testid="car-form-vin"
            value={formData.vin}
            onChange={(e) => setFormData({ ...formData, vin: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="dis">Discount</Label>
          <Input
            id="dis"
            type="number"
            step="0.01"
            data-testid="car-form-dis"
            value={formData.dis}
            onChange={(e) => setFormData({ ...formData, dis: parseFloat(e.target.value) })}
          />
        </div>
        <div>
          <Label htmlFor="total_msrp">Total MSRP</Label>
          <Input
            id="total_msrp"
            type="number"
            step="0.01"
            data-testid="car-form-total-msrp"
            value={formData.total_msrp}
            onChange={(e) => setFormData({ ...formData, total_msrp: parseFloat(e.target.value) })}
          />
        </div>
        <div>
          <Label htmlFor="advertised">Advertised Price</Label>
          <Input
            id="advertised"
            type="number"
            step="0.01"
            data-testid="car-form-advertised"
            value={formData.advertised}
            onChange={(e) => setFormData({ ...formData, advertised: parseFloat(e.target.value) })}
          />
        </div>
        <div>
          <Label htmlFor="online">Online</Label>
          <Select
            value={formData.online}
            onValueChange={(value) => setFormData({ ...formData, online: value })}
          >
            <SelectTrigger data-testid="car-form-online">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="yes">Yes</SelectItem>
              <SelectItem value="no">No</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="promotable">Promotable</Label>
          <Select
            value={formData.promotable}
            onValueChange={(value) => setFormData({ ...formData, promotable: value })}
          >
            <SelectTrigger data-testid="car-form-promotable">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="yes">Yes</SelectItem>
              <SelectItem value="no">No</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="presold">Presold</Label>
          <Select
            value={formData.presold}
            onValueChange={(value) => setFormData({ ...formData, presold: value })}
          >
            <SelectTrigger data-testid="car-form-presold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="yes">Yes</SelectItem>
              <SelectItem value="no">No</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div>
        <Label htmlFor="accessories">Accessories</Label>
        <Input
          id="accessories"
          data-testid="car-form-accessories"
          value={formData.accessories}
          onChange={(e) => setFormData({ ...formData, accessories: e.target.value })}
        />
      </div>
      <div>
        <Label htmlFor="campaign">Campaign</Label>
        <Input
          id="campaign"
          data-testid="car-form-campaign"
          value={formData.campaign}
          onChange={(e) => setFormData({ ...formData, campaign: e.target.value })}
        />
      </div>
      <div>
        <Label htmlFor="res">Reservation</Label>
        <Input
          id="res"
          data-testid="car-form-res"
          value={formData.res}
          onChange={(e) => setFormData({ ...formData, res: e.target.value })}
        />
      </div>
      <div>
        <Label htmlFor="rdr">RDR</Label>
        <Input
          id="rdr"
          data-testid="car-form-rdr"
          value={formData.rdr}
          onChange={(e) => setFormData({ ...formData, rdr: e.target.value })}
        />
      </div>
      <div>
        <Label htmlFor="comments">Comments</Label>
        <Input
          id="comments"
          data-testid="car-form-comments"
          value={formData.comments}
          onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
        />
      </div>
      <DialogFooter>
        <Button type="submit" onClick={onSubmit} data-testid="car-form-submit">
          {submitText}
        </Button>
      </DialogFooter>
    </div>
  );

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">Car Inventory System</h1>
          <div className="header-actions">
            <Button
              onClick={handleExport}
              variant="outline"
              className="export-btn"
              data-testid="export-btn"
            >
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button
              onClick={() => setShowAddDialog(true)}
              className="add-btn"
              data-testid="add-car-btn"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Vehicle
            </Button>
          </div>
        </div>
      </header>

      <div className="main-layout">
        {/* Filters Sidebar */}
        <aside className={`filters-sidebar ${!showFilters ? 'hidden' : ''}`}>
          <div className="filters-header">
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              <h2 className="filters-title">Filters</h2>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFilters(false)}
              className="md:hidden"
              data-testid="close-filters-btn"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          <ScrollArea className="filters-content">
            <div className="filter-group">
              <Label>Search</Label>
              <div className="search-box">
                <Search className="search-icon" />
                <Input
                  placeholder="Search inventory..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                  data-testid="search-input"
                />
              </div>
            </div>

            <div className="filter-group">
              <Label>Category</Label>
              <Input
                placeholder="Filter by category"
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                data-testid="filter-category"
              />
            </div>

            <div className="filter-group">
              <Label>Model Name</Label>
              <Input
                placeholder="Filter by model name"
                value={filters.model_name}
                onChange={(e) => handleFilterChange('model_name', e.target.value)}
                data-testid="filter-model-name"
              />
            </div>

            <div className="filter-group">
              <Label>Year</Label>
              <Input
                type="number"
                placeholder="Filter by year"
                value={filters.year}
                onChange={(e) => handleFilterChange('year', e.target.value)}
                data-testid="filter-year"
              />
            </div>

            <div className="filter-group">
              <Label>Exterior Color</Label>
              <Input
                placeholder="Filter by exterior color"
                value={filters.ext_color}
                onChange={(e) => handleFilterChange('ext_color', e.target.value)}
                data-testid="filter-ext-color"
              />
            </div>

            <div className="filter-group">
              <Label>Interior Color</Label>
              <Input
                placeholder="Filter by interior color"
                value={filters.int_color}
                onChange={(e) => handleFilterChange('int_color', e.target.value)}
                data-testid="filter-int-color"
              />
            </div>

            <div className="filter-group">
              <Label>Online Status</Label>
              <Select
                value={filters.online}
                onValueChange={(value) => handleFilterChange('online', value)}
              >
                <SelectTrigger data-testid="filter-online">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="filter-group">
              <Label>Promotable</Label>
              <Select
                value={filters.promotable}
                onValueChange={(value) => handleFilterChange('promotable', value)}
              >
                <SelectTrigger data-testid="filter-promotable">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="filter-group">
              <Label>Presold</Label>
              <Select
                value={filters.presold}
                onValueChange={(value) => handleFilterChange('presold', value)}
              >
                <SelectTrigger data-testid="filter-presold">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={clearFilters}
              variant="outline"
              className="w-full clear-btn"
              data-testid="clear-filters-btn"
            >
              Clear Filters
            </Button>
          </ScrollArea>
        </aside>

        {/* Main Content */}
        <main className="inventory-content">
          <div className="content-header">
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="toggle-filters-btn"
              data-testid="toggle-filters-btn"
            >
              <Filter className="w-4 h-4 mr-2" />
              {showFilters ? 'Hide' : 'Show'} Filters
            </Button>
            <div className="inventory-count" data-testid="inventory-count">
              Showing {filteredCars.length} of {cars.length} vehicles
            </div>
          </div>

          {loading ? (
            <div className="loading-state">Loading inventory...</div>
          ) : filteredCars.length === 0 ? (
            <div className="empty-state" data-testid="empty-state">
              <p>No vehicles found</p>
            </div>
          ) : (
            <div className="inventory-grid">
              {filteredCars.map((car) => (
                <div key={car.id} className="car-card" data-testid={`car-card-${car.id}`}>
                  <div className="car-card-header">
                    <div>
                      <h3 className="car-title" data-testid={`car-title-${car.id}`}>
                        {car.year} {car.model_name}
                      </h3>
                      <p className="car-model" data-testid={`car-model-${car.id}`}>{car.model}</p>
                    </div>
                    <div className="card-actions">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditDialog(car)}
                        data-testid={`edit-car-${car.id}`}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteCar(car.id)}
                        data-testid={`delete-car-${car.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>

                  <div className="car-details">
                    <div className="detail-row">
                      <span className="detail-label">Stock No:</span>
                      <span className="detail-value" data-testid={`car-stock-${car.id}`}>{car.stock_no}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Category:</span>
                      <span className="detail-value">{car.category}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">VIN:</span>
                      <span className="detail-value">{car.vin}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Exterior:</span>
                      <span className="detail-value">{car.ext_color}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Interior:</span>
                      <span className="detail-value">{car.int_color}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">MSRP:</span>
                      <span className="detail-value">${car.total_msrp.toLocaleString()}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Advertised:</span>
                      <span className="detail-value">${car.advertised.toLocaleString()}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Online:</span>
                      <span className={`status-badge ${car.online === 'yes' ? 'status-yes' : 'status-no'}`}>
                        {car.online}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Promotable:</span>
                      <span className={`status-badge ${car.promotable === 'yes' ? 'status-yes' : 'status-no'}`}>
                        {car.promotable}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Presold:</span>
                      <span className={`status-badge ${car.presold === 'yes' ? 'status-yes' : 'status-no'}`}>
                        {car.presold}
                      </span>
                    </div>
                    {car.campaign && (
                      <div className="detail-row">
                        <span className="detail-label">Campaign:</span>
                        <span className="detail-value">{car.campaign}</span>
                      </div>
                    )}
                    {car.comments && (
                      <div className="detail-row full-width">
                        <span className="detail-label">Comments:</span>
                        <span className="detail-value">{car.comments}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Add Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-2xl" data-testid="add-car-dialog">
          <DialogHeader>
            <DialogTitle>Add New Vehicle</DialogTitle>
          </DialogHeader>
          <CarForm onSubmit={handleAddCar} submitText="Add Vehicle" />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl" data-testid="edit-car-dialog">
          <DialogHeader>
            <DialogTitle>Edit Vehicle</DialogTitle>
          </DialogHeader>
          <CarForm onSubmit={handleEditCar} submitText="Update Vehicle" />
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default App;