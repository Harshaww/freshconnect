import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { ShoppingCart, Search, MapPin, Package } from 'lucide-react';
import Button from '../components/Button';
import Card from '../components/Card';
import Input from '../components/Input';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [crops, setCrops] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState(user.location || '');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [cropsRes, ordersRes] = await Promise.all([
        api.get('/crops?isAvailable=true'),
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

  const addToCart = (crop) => {
    const existingItem = cart.find(item => item.cropId === crop.id);
    if (existingItem) {
      setCart(cart.map(item =>
        item.cropId === crop.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { cropId: crop.id, crop, quantity: 1 }]);
    }
    toast.success(`${crop.cropName} added to cart`);
  };

  const updateQuantity = (cropId, quantity) => {
    if (quantity <= 0) {
      setCart(cart.filter(item => item.cropId !== cropId));
    } else {
      setCart(cart.map(item =>
        item.cropId === cropId ? { ...item, quantity } : item
      ));
    }
  };

  const getTotalAmount = () => {
    return cart.reduce((sum, item) => sum + (item.crop.pricePerUnit * item.quantity), 0);
  };

  const handleCheckout = async () => {
    if (!deliveryAddress.trim()) {
      toast.error('Please enter delivery address');
      return;
    }

    try {
      const orderData = {
        items: cart.map(item => ({
          cropId: item.cropId,
          quantity: item.quantity,
        })),
        deliveryAddress,
      };

      await api.post('/orders', orderData);
      toast.success('Order placed successfully!');
      setCart([]);
      setShowCheckout(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error placing order');
    }
  };

  const cancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;

    try {
      await api.delete(`/orders/${orderId}`);
      toast.success('Order cancelled successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error cancelling order');
    }
  };

  const filteredCrops = crops.filter(crop =>
    crop.cropName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    crop.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    const colors = {
      PLACED: 'bg-blue-100 text-blue-800',
      CONFIRMED: 'bg-green-100 text-green-800',
      PICKED_UP: 'bg-purple-100 text-purple-800',
      DELIVERED: 'bg-gray-100 text-gray-800',
      CANCELLED: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Customer Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome, {user.name}! Browse fresh crops from local farmers.</p>
      </div>

      {/* Cart Summary */}
      {cart.length > 0 && (
        <Card className="p-4 mb-6 bg-primary-50 border-primary-200">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <ShoppingCart className="h-5 w-5 text-primary-600" />
              <span className="font-medium">{cart.length} items in cart</span>
              <span className="text-gray-600">• Total: ₹{getTotalAmount().toFixed(2)}</span>
            </div>
            <Button size="sm" onClick={() => setShowCheckout(true)}>
              Checkout
            </Button>
          </div>
        </Card>
      )}

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-2xl font-bold mb-4">Checkout</h2>
            
            <div className="space-y-4 mb-6">
              <h3 className="font-semibold">Order Items:</h3>
              {cart.map((item) => (
                <div key={item.cropId} className="flex justify-between items-center border-b pb-2">
                  <div>
                    <p className="font-medium">{item.crop.cropName}</p>
                    <p className="text-sm text-gray-600">₹{item.crop.pricePerUnit}/{item.crop.unit}</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => updateQuantity(item.cropId, item.quantity - 1)}
                      className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                    >
                      -
                    </button>
                    <span className="font-medium">{item.quantity} {item.crop.unit}</span>
                    <button
                      onClick={() => updateQuantity(item.cropId, item.quantity + 1)}
                      className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                    >
                      +
                    </button>
                    <span className="ml-4 font-medium">
                      ₹{(item.crop.pricePerUnit * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
              <div className="pt-4 border-t">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total Amount:</span>
                  <span className="text-primary-600">₹{getTotalAmount().toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Delivery Address *
              </label>
              <textarea
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter your full delivery address"
              />
            </div>

            <div className="flex space-x-4">
              <Button onClick={handleCheckout} className="flex-1">
                Place Order
              </Button>
              <Button variant="ghost" onClick={() => setShowCheckout(false)} className="flex-1">
                Cancel
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search crops by name or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      {/* Available Crops */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Available Crops</h2>
        {filteredCrops.length === 0 ? (
          <Card className="p-6 text-center text-gray-500">
            No crops found matching your search
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCrops.map((crop) => (
              <Card key={crop.id} className="p-6" hover>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">{crop.cropName}</h3>
                <div className="space-y-2 mb-4">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Farmer:</span> {crop.farmer.name}
                  </p>
                  <p className="flex items-center text-sm text-gray-600">
                    <MapPin className="h-4 w-4 mr-1" />
                    {crop.location}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">Available:</span> {crop.quantityAvailable} {crop.unit}
                  </p>
                  <p className="text-xl font-bold text-primary-600">
                    ₹{crop.pricePerUnit}/{crop.unit}
                  </p>
                  {crop.description && (
                    <p className="text-sm text-gray-600 mt-2">{crop.description}</p>
                  )}
                </div>
                <Button
                  fullWidth
                  onClick={() => addToCart(crop)}
                  className="flex items-center justify-center space-x-2"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span>Add to Cart</span>
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* My Orders */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">My Orders</h2>
        {orders.length === 0 ? (
          <Card className="p-6 text-center text-gray-500">
            <Package className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p>No orders yet. Start shopping!</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Card key={order.id} className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">{order.orderNumber}</h3>
                    <p className="text-sm text-gray-600">
                      Ordered on {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>
                
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">
                    <span className="font-medium">Delivery Address:</span> {order.deliveryAddress}
                  </p>
                  <p className="text-sm text-gray-600 mb-2">
                    <span className="font-medium">Items:</span> {order.orderItems.length}
                  </p>
                  {order.deliveryPartner && (
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Delivery Partner:</span> {order.deliveryPartner.name} ({order.deliveryPartner.phone})
                    </p>
                  )}
                </div>

                <div className="flex justify-between items-center pt-4 border-t">
                  <p className="text-lg font-bold text-primary-600">
                    Total: ₹{order.totalAmount.toFixed(2)}
                  </p>
                  {order.status === 'PLACED' && (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => cancelOrder(order.id)}
                    >
                      Cancel Order
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDashboard;
