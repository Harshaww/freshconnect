import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Package, TruckIcon, CheckCircle, MapPin } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';

const DeliveryDashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get('/orders');
      setOrders(response.data.data);
    } catch (error) {
      toast.error('Error fetching orders');
    } finally {
      setLoading(false);
    }
  };

  const handlePickup = async (orderId) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: 'PICKED_UP' });
      toast.success('Order picked up successfully');
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating order');
    }
  };

  const handleDeliver = async (orderId) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: 'DELIVERED' });
      toast.success('Order delivered successfully');
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating order');
    }
  };

  const getOrdersByStatus = (status) => {
    return orders.filter(order => order.status === status);
  };

  const myActiveOrders = orders.filter(
    order => order.deliveryPartnerId === user.id && ['PICKED_UP'].includes(order.status)
  );

  const availableOrders = orders.filter(
    order => order.status === 'CONFIRMED' && !order.deliveryPartnerId
  );

  const completedOrders = orders.filter(
    order => order.deliveryPartnerId === user.id && order.status === 'DELIVERED'
  );

  const stats = {
    active: myActiveOrders.length,
    available: availableOrders.length,
    completed: completedOrders.length,
    totalEarnings: completedOrders.reduce((sum, o) => sum + (o.totalAmount * 0.1), 0), // 10% commission
  };

  const getStatusColor = (status) => {
    const colors = {
      CONFIRMED: 'bg-green-100 text-green-800',
      PICKED_UP: 'bg-purple-100 text-purple-800',
      DELIVERED: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Delivery Partner Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome, {user.name}! Manage your deliveries.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Deliveries</p>
              <p className="text-2xl font-bold text-purple-600">{stats.active}</p>
            </div>
            <TruckIcon className="h-10 w-10 text-purple-600" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Available Orders</p>
              <p className="text-2xl font-bold text-green-600">{stats.available}</p>
            </div>
            <Package className="h-10 w-10 text-green-600" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-gray-600">{stats.completed}</p>
            </div>
            <CheckCircle className="h-10 w-10 text-gray-600" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Earnings</p>
              <p className="text-2xl font-bold text-green-600">₹{stats.totalEarnings.toFixed(2)}</p>
            </div>
            <Package className="h-10 w-10 text-green-600" />
          </div>
        </Card>
      </div>

      {/* Active Deliveries */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Active Deliveries</h2>
        {myActiveOrders.length === 0 ? (
          <Card className="p-6 text-center text-gray-500">
            <TruckIcon className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p>No active deliveries</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {myActiveOrders.map((order) => (
              <Card key={order.id} className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">{order.orderNumber}</h3>
                    <p className="text-sm text-gray-600">
                      Picked up on {new Date(order.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-start space-x-2">
                    <MapPin className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Delivery Address:</p>
                      <p className="text-sm text-gray-600">{order.deliveryAddress}</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Customer:</span> {order.customer.name} ({order.customer.phone})
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Items:</span> {order.orderItems.length}
                  </p>
                  <p className="text-lg font-bold text-primary-600">
                    Order Value: ₹{order.totalAmount.toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Your Earning:</span> ₹{(order.totalAmount * 0.1).toFixed(2)} (10%)
                  </p>
                </div>

                <Button
                  fullWidth
                  onClick={() => handleDeliver(order.id)}
                  className="flex items-center justify-center space-x-2"
                >
                  <CheckCircle className="h-5 w-5" />
                  <span>Mark as Delivered</span>
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Available Orders */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Available for Pickup</h2>
        {availableOrders.length === 0 ? (
          <Card className="p-6 text-center text-gray-500">
            <Package className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p>No orders available for pickup</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {availableOrders.map((order) => (
              <Card key={order.id} className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">{order.orderNumber}</h3>
                    <p className="text-sm text-gray-600">
                      Confirmed on {new Date(order.updatedAt).toLocaleString()}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-start space-x-2">
                    <MapPin className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Pickup Location:</p>
                      <p className="text-sm text-gray-600">
                        {order.orderItems[0]?.crop?.farmer?.location || 'N/A'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-2">
                    <MapPin className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-gray-700">Delivery Address:</p>
                      <p className="text-sm text-gray-600">{order.deliveryAddress}</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Customer:</span> {order.customer.name} ({order.customer.phone})
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Items:</span> {order.orderItems.length}
                  </p>
                  <p className="text-lg font-bold text-primary-600">
                    Order Value: ₹{order.totalAmount.toFixed(2)}
                  </p>
                  <p className="text-sm text-green-600 font-medium">
                    You'll earn: ₹{(order.totalAmount * 0.1).toFixed(2)} (10%)
                  </p>
                </div>

                <Button
                  fullWidth
                  onClick={() => handlePickup(order.id)}
                  className="flex items-center justify-center space-x-2"
                >
                  <TruckIcon className="h-5 w-5" />
                  <span>Accept & Pickup</span>
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Completed Deliveries */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Completed Deliveries</h2>
        {completedOrders.length === 0 ? (
          <Card className="p-6 text-center text-gray-500">
            No completed deliveries yet
          </Card>
        ) : (
          <div className="space-y-4">
            {completedOrders.slice(0, 5).map((order) => (
              <Card key={order.id} className="p-6 bg-gray-50">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold">{order.orderNumber}</h3>
                    <p className="text-sm text-gray-600">
                      Delivered on {new Date(order.updatedAt).toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-600 mt-2">
                      <span className="font-medium">Customer:</span> {order.customer.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                    <p className="text-sm text-green-600 font-bold mt-2">
                      Earned: ₹{(order.totalAmount * 0.1).toFixed(2)}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryDashboard;
