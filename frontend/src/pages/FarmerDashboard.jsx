import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, Package, DollarSign, Calendar } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';

const FarmerDashboard = () => {
  const { user } = useAuth();
  const [crops, setCrops] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);
  const [formData, setFormData] = useState({
    cropName: '',
    quantityAvailable: '',
    pricePerUnit: '',
    unit: 'kg',
    harvestDate: '',
    location: '',
    description: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [cropsRes, ordersRes] = await Promise.all([
        api.get('/crops/farmer/my-crops'),
        api.get('/orders'),
      ]);
      setCrops(cropsRes.data.data);
      setOrders(ordersRes.data.data);
    } catch (error) {
      toast.error('Error fetching data');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCrop) {
        await api.put(`/crops/${editingCrop.id}`, formData);
        toast.success('Crop updated successfully');
      } else {
        await api.post('/crops', formData);
        toast.success('Crop added successfully');
      }
      resetForm();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error saving crop');
    }
  };

  const handleEdit = (crop) => {
    setEditingCrop(crop);
    setFormData({
      cropName: crop.cropName,
      quantityAvailable: crop.quantityAvailable,
      pricePerUnit: crop.pricePerUnit,
      unit: crop.unit,
      harvestDate: crop.harvestDate.split('T')[0],
      location: crop.location,
      description: crop.description || '',
    });
    setShowAddForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this crop?')) return;
    
    try {
      await api.delete(`/crops/${id}`);
      toast.success('Crop deleted successfully');
      fetchData();
    } catch (error) {
      toast.error('Error deleting crop');
    }
  };

  const handleOrderAction = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      toast.success(`Order ${status.toLowerCase()} successfully`);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating order');
    }
  };

  const resetForm = () => {
    setFormData({
      cropName: '',
      quantityAvailable: '',
      pricePerUnit: '',
      unit: 'kg',
      harvestDate: '',
      location: '',
      description: '',
    });
    setEditingCrop(null);
    setShowAddForm(false);
  };

  const stats = {
    totalCrops: crops.length,
    availableCrops: crops.filter(c => c.isAvailable).length,
    pendingOrders: orders.filter(o => o.status === 'PLACED').length,
    totalRevenue: orders
      .filter(o => o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + o.totalAmount, 0),
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Farmer Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back, {user.name}!</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Crops</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalCrops}</p>
            </div>
            <Package className="h-10 w-10 text-primary-600" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Available</p>
              <p className="text-2xl font-bold text-green-600">{stats.availableCrops}</p>
            </div>
            <Calendar className="h-10 w-10 text-green-600" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Orders</p>
              <p className="text-2xl font-bold text-orange-600">{stats.pendingOrders}</p>
            </div>
            <Package className="h-10 w-10 text-orange-600" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-green-600">₹{stats.totalRevenue.toFixed(2)}</p>
            </div>
            <DollarSign className="h-10 w-10 text-green-600" />
          </div>
        </Card>
      </div>

      {/* Crops Section */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">My Crops</h2>
          <Button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Add Crop</span>
          </Button>
        </div>

        {showAddForm && (
          <Card className="p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">
              {editingCrop ? 'Edit Crop' : 'Add New Crop'}
            </h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Crop Name"
                name="cropName"
                value={formData.cropName}
                onChange={handleChange}
                required
              />
              <Input
                label="Quantity Available"
                name="quantityAvailable"
                type="number"
                step="0.01"
                value={formData.quantityAvailable}
                onChange={handleChange}
                required
              />
              <Input
                label="Price Per Unit (₹)"
                name="pricePerUnit"
                type="number"
                step="0.01"
                value={formData.pricePerUnit}
                onChange={handleChange}
                required
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                <select
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="kg">Kilogram (kg)</option>
                  <option value="ton">Ton</option>
                  <option value="quintal">Quintal</option>
                </select>
              </div>
              <Input
                label="Harvest Date"
                name="harvestDate"
                type="date"
                value={formData.harvestDate}
                onChange={handleChange}
                required
              />
              <Input
                label="Location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
              />
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div className="md:col-span-2 flex space-x-4">
                <Button type="submit">{editingCrop ? 'Update' : 'Add'} Crop</Button>
                <Button type="button" variant="ghost" onClick={resetForm}>Cancel</Button>
              </div>
            </form>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {crops.map((crop) => (
            <Card key={crop.id} className="p-6" hover>
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{crop.cropName}</h3>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  crop.isAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {crop.isAvailable ? 'Available' : 'Out of Stock'}
                </span>
              </div>
              <div className="space-y-2 mb-4">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Quantity:</span> {crop.quantityAvailable} {crop.unit}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Price:</span> ₹{crop.pricePerUnit}/{crop.unit}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Location:</span> {crop.location}
                </p>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">Harvest:</span>{' '}
                  {new Date(crop.harvestDate).toLocaleDateString()}
                </p>
              </div>
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleEdit(crop)}
                  className="flex-1 flex items-center justify-center space-x-2"
                >
                  <Edit className="h-4 w-4" />
                  <span>Edit</span>
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDelete(crop.id)}
                  className="flex-1 flex items-center justify-center space-x-2"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete</span>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Orders Section */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Pending Orders</h2>
        {orders.filter(o => o.status === 'PLACED').length === 0 ? (
          <Card className="p-6 text-center text-gray-500">
            No pending orders
          </Card>
        ) : (
          <div className="space-y-4">
            {orders
              .filter(o => o.status === 'PLACED')
              .map((order) => (
                <Card key={order.id} className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold">{order.orderNumber}</h3>
                      <p className="text-sm text-gray-600">
                        Customer: {order.customer.name} ({order.customer.phone})
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm font-medium">
                      {order.status}
                    </span>
                  </div>
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2">
                      <span className="font-medium">Delivery Address:</span> {order.deliveryAddress}
                    </p>
                    <p className="text-lg font-bold text-primary-600">
                      Total: ₹{order.totalAmount.toFixed(2)}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => handleOrderAction(order.id, 'CONFIRMED')}
                    >
                      Confirm Order
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleOrderAction(order.id, 'CANCELLED')}
                    >
                      Reject
                    </Button>
                  </div>
                </Card>
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FarmerDashboard;
