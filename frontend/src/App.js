import React, { useState, useEffect } from 'react';
import '@/App.css';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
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

// Generic car images by category
const getCarImage = (category) => {
  const images = {
    'SUV': 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=200&h=150&fit=crop',
    'Sedan': 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=200&h=150&fit=crop',
    'Truck': 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=200&h=150&fit=crop',
    'Coupe': 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=200&h=150&fit=crop',
    'Convertible': 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=200&h=150&fit=crop',
    'default': 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=200&h=150&fit=crop'
  };
  return images[category] || images['default'];
};

function App() {
  const [cars, setCars] = useState([]);
  const [filteredCars, setFilteredCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(true);
  const [selectedCars, setSelectedCars] = useState([]);
  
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

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedCars(filteredCars.map(car => car.id));
    } else {
      setSelectedCars([]);
    }
  };

  const handleSelectCar = (carId, checked) => {
    if (checked) {
      setSelectedCars([...selectedCars, carId]);
    } else {
      setSelectedCars(selectedCars.filter(id => id !== carId));
    }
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

  const handleDeleteSelected = async () => {
    if (selectedCars.length === 0) {
      toast.error('No vehicles selected');
      return;
    }

    if (!window.confirm(`Delete ${selectedCars.length} selected vehicle(s)?`)) return;

    try {
      await Promise.all(selectedCars.map(id => axios.delete(`${API}/cars/${id}`)));
      toast.success(`${selectedCars.length} vehicle(s) deleted`);
      setSelectedCars([]);
      fetchCars();
    } catch (error) {
      console.error('Error deleting cars:', error);
      toast.error('Failed to delete vehicles');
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
          <Label htmlFor="stock_no">Stock No (e.g., 1234A)</Label>
          <Input
            id="stock_no"
            data-testid="car-form-stock-no"
            value={formData.stock_no}
            onChange={(e) => setFormData({ ...formData, stock_no: e.target.value })}
            placeholder="1234A"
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
            {selectedCars.length > 0 && (
              <Button
                onClick={handleDeleteSelected}
                variant="destructive"
                className="delete-selected-btn"
                data-testid="delete-selected-btn"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete ({selectedCars.length})
              </Button>
            )}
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
              {selectedCars.length > 0 && ` (${selectedCars.length} selected)`}
            </div>
          </div>

          {loading ? (
            <div className="loading-state">Loading inventory...</div>
          ) : filteredCars.length === 0 ? (
            <div className="empty-state" data-testid="empty-state">
              <p>No vehicles found</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="inventory-table" data-testid="inventory-table">
                <thead>
                  <tr>
                    <th className="col-checkbox">
                      <Checkbox
                        checked={selectedCars.length === filteredCars.length && filteredCars.length > 0}
                        onCheckedChange={handleSelectAll}
                        data-testid="select-all-checkbox"
                      />
                    </th>
                    <th className="col-image">Image</th>
                    <th className="col-category">Category</th>
                    <th className="col-model-name">Model Name</th>
                    <th className="col-model">Model</th>
                    <th className="col-stock">Stock No</th>
                    <th className="col-year">Year</th>
                    <th className="col-vin">VIN</th>
                    <th className="col-accessories">Accessories</th>
                    <th className="col-ext-color">Ext. Color</th>
                    <th className="col-int-color">Int. Color</th>
                    <th className="col-dis">DIS</th>
                    <th className="col-price">MSRP</th>
                    <th className="col-price">Advertised</th>
                    <th className="col-status">Online</th>
                    <th className="col-status">Promotable</th>
                    <th className="col-status">Presold</th>
                    <th className="col-campaign">Campaign</th>
                    <th className="col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCars.map((car) => (
                    <tr 
                      key={car.id} 
                      data-testid={`car-row-${car.id}`}
                      className={selectedCars.includes(car.id) ? 'selected' : ''}
                    >
                      <td className="col-checkbox">
                        <Checkbox
                          checked={selectedCars.includes(car.id)}
                          onCheckedChange={(checked) => handleSelectCar(car.id, checked)}
                          data-testid={`select-car-${car.id}`}
                        />
                      </td>
                      <td className="col-image">
                        <div className="car-image-wrapper">
                          <img 
                            src={getCarImage(car.category)} 
                            alt={car.model_name}
                            className="car-image"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://via.placeholder.com/200x150/667eea/ffffff?text=Car';
                            }}
                          />
                        </div>
                      </td>
                      <td className="col-category">{car.category}</td>
                      <td className="col-model-name" data-testid={`car-title-${car.id}`}>
                        {car.model_name}
                      </td>
                      <td className="col-model" data-testid={`car-model-${car.id}`}>{car.model}</td>
                      <td className="col-stock" data-testid={`car-stock-${car.id}`}>{car.stock_no}</td>
                      <td className="col-year">{car.year}</td>
                      <td className="col-vin">
                        <span className="vin-text">{car.vin}</span>
                      </td>
                      <td className="col-accessories">{car.accessories || '-'}</td>
                      <td className="col-ext-color">{car.ext_color}</td>
                      <td className="col-int-color">{car.int_color}</td>
                      <td className="col-dis">${car.dis.toLocaleString()}</td>
                      <td className="col-price">${car.total_msrp.toLocaleString()}</td>
                      <td className="col-price">${car.advertised.toLocaleString()}</td>
                      <td className="col-status">
                        <span className={`status-badge ${car.online === 'yes' ? 'status-yes' : 'status-no'}`}>
                          {car.online}
                        </span>
                      </td>
                      <td className="col-status">
                        <span className={`status-badge ${car.promotable === 'yes' ? 'status-yes' : 'status-no'}`}>
                          {car.promotable}
                        </span>
                      </td>
                      <td className="col-status">
                        <span className={`status-badge ${car.presold === 'yes' ? 'status-yes' : 'status-no'}`}>
                          {car.presold}
                        </span>
                      </td>
                      <td className="col-campaign">{car.campaign || '-'}</td>
                      <td className="col-actions">
                        <div className="action-buttons">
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
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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