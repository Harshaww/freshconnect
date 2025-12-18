const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Generate unique order number
const generateOrderNumber = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `ORD-${timestamp}-${random}`;
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private (Customer only)
const createOrder = async (req, res) => {
  try {
    const { items, deliveryAddress, notes } = req.body;

    // Validate items
    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item',
      });
    }

    // Fetch crop details and validate availability
    const cropIds = items.map(item => item.cropId);
    const crops = await prisma.crop.findMany({
      where: {
        id: { in: cropIds },
        isAvailable: true,
      },
    });

    if (crops.length !== items.length) {
      return res.status(400).json({
        success: false,
        message: 'One or more crops are not available',
      });
    }

    // Create crop map for easy lookup
    const cropMap = {};
    crops.forEach(crop => {
      cropMap[crop.id] = crop;
    });

    // Validate quantities and calculate totals
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const crop = cropMap[item.cropId];
      
      if (!crop) {
        return res.status(400).json({
          success: false,
          message: `Crop ${item.cropId} not found or not available`,
        });
      }

      if (item.quantity > crop.quantityAvailable) {
        return res.status(400).json({
          success: false,
          message: `Insufficient quantity for ${crop.cropName}. Available: ${crop.quantityAvailable}`,
        });
      }

      const subtotal = item.quantity * crop.pricePerUnit;
      totalAmount += subtotal;

      orderItems.push({
        cropId: item.cropId,
        quantity: item.quantity,
        price: crop.pricePerUnit,
        subtotal,
      });
    }

    // Create order with items in a transaction
    const order = await prisma.$transaction(async (tx) => {
      // Create order
      const newOrder = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          customerId: req.user.id,
          totalAmount,
          deliveryAddress,
          notes,
          status: 'PLACED',
          orderItems: {
            create: orderItems,
          },
        },
        include: {
          orderItems: {
            include: {
              crop: {
                include: {
                  farmer: {
                    select: {
                      id: true,
                      name: true,
                      phone: true,
                      location: true,
                    },
                  },
                },
              },
            },
          },
          customer: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
        },
      });

      // Update crop quantities
      for (const item of orderItems) {
        await tx.crop.update({
          where: { id: item.cropId },
          data: {
            quantityAvailable: {
              decrement: item.quantity,
            },
          },
        });
      }

      return newOrder;
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: order,
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating order',
      error: error.message,
    });
  }
};

// @desc    Get all orders (with role-based filtering)
// @route   GET /api/orders
// @access  Private
const getOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build where clause based on user role
    const where = {};

    if (req.user.role === 'CUSTOMER') {
      where.customerId = req.user.id;
    } else if (req.user.role === 'FARMER') {
      where.orderItems = {
        some: {
          crop: {
            farmerId: req.user.id,
          },
        },
      };
    } else if (req.user.role === 'DELIVERY_PARTNER') {
      where.OR = [
        { deliveryPartnerId: req.user.id },
        { deliveryPartnerId: null, status: 'CONFIRMED' },
      ];
    }

    if (status) {
      where.status = status;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          orderItems: {
            include: {
              crop: {
                include: {
                  farmer: {
                    select: {
                      id: true,
                      name: true,
                      phone: true,
                      location: true,
                    },
                  },
                },
              },
            },
          },
          customer: {
            select: {
              id: true,
              name: true,
              phone: true,
              location: true,
            },
          },
          deliveryPartner: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: parseInt(limit),
      }),
      prisma.order.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      data: orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error.message,
    });
  }
};

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        orderItems: {
          include: {
            crop: {
              include: {
                farmer: {
                  select: {
                    id: true,
                    name: true,
                    phone: true,
                    location: true,
                    email: true,
                  },
                },
              },
            },
          },
        },
        customer: {
          select: {
            id: true,
            name: true,
            phone: true,
            location: true,
            email: true,
          },
        },
        deliveryPartner: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Check authorization
    const isCustomer = req.user.role === 'CUSTOMER' && order.customerId === req.user.id;
    const isFarmer = req.user.role === 'FARMER' && order.orderItems.some(item => item.crop.farmerId === req.user.id);
    const isDelivery = req.user.role === 'DELIVERY_PARTNER' && (order.deliveryPartnerId === req.user.id || !order.deliveryPartnerId);

    if (!isCustomer && !isFarmer && !isDelivery) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order',
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error('Get order by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order',
      error: error.message,
    });
  }
};

// @desc    Update order status (Farmer confirms/rejects)
// @route   PUT /api/orders/:id/status
// @access  Private (Farmer or Delivery Partner)
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        orderItems: {
          include: {
            crop: true,
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // Validate status transitions based on role
    if (req.user.role === 'FARMER') {
      // Farmer can only confirm orders with their crops
      const hasFarmerCrops = order.orderItems.some(item => item.crop.farmerId === req.user.id);
      
      if (!hasFarmerCrops) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to update this order',
        });
      }

      if (order.status !== 'PLACED') {
        return res.status(400).json({
          success: false,
          message: 'Order can only be confirmed when status is PLACED',
        });
      }

      if (status !== 'CONFIRMED' && status !== 'CANCELLED') {
        return res.status(400).json({
          success: false,
          message: 'Farmer can only confirm or cancel orders',
        });
      }
    } else if (req.user.role === 'DELIVERY_PARTNER') {
      // Delivery partner can pick up and deliver
      if (status === 'PICKED_UP' && order.status !== 'CONFIRMED') {
        return res.status(400).json({
          success: false,
          message: 'Order must be confirmed before pickup',
        });
      }

      if (status === 'DELIVERED' && order.status !== 'PICKED_UP') {
        return res.status(400).json({
          success: false,
          message: 'Order must be picked up before delivery',
        });
      }

      if (!['PICKED_UP', 'DELIVERED'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Delivery partner can only update to PICKED_UP or DELIVERED',
        });
      }
    } else {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update order status',
      });
    }

    // Update order
    const updateData = { status };
    
    // Assign delivery partner when picking up
    if (status === 'PICKED_UP' && !order.deliveryPartnerId) {
      updateData.deliveryPartnerId = req.user.id;
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: updateData,
      include: {
        orderItems: {
          include: {
            crop: {
              include: {
                farmer: {
                  select: {
                    id: true,
                    name: true,
                    phone: true,
                  },
                },
              },
            },
          },
        },
        customer: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        deliveryPartner: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: `Order ${status.toLowerCase()} successfully`,
      data: updatedOrder,
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating order status',
      error: error.message,
    });
  }
};

// @desc    Cancel order (Customer only)
// @route   DELETE /api/orders/:id
// @access  Private (Customer only)
const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        orderItems: true,
      },
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    if (order.customerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this order',
      });
    }

    if (order.status !== 'PLACED') {
      return res.status(400).json({
        success: false,
        message: 'Order can only be cancelled when status is PLACED',
      });
    }

    // Cancel order and restore crop quantities
    await prisma.$transaction(async (tx) => {
      // Update order status
      await tx.order.update({
        where: { id },
        data: { status: 'CANCELLED' },
      });

      // Restore crop quantities
      for (const item of order.orderItems) {
        await tx.crop.update({
          where: { id: item.cropId },
          data: {
            quantityAvailable: {
              increment: item.quantity,
            },
          },
        });
      }
    });

    res.status(200).json({
      success: true,
      message: 'Order cancelled successfully',
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling order',
      error: error.message,
    });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
};
