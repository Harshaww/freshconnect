const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// @desc    Get all crops with filters
// @route   GET /api/crops
// @access  Public
const getCrops = async (req, res) => {
  try {
    const {
      search,
      minPrice,
      maxPrice,
      location,
      isAvailable,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 10,
    } = req.query;

    // Build where clause
    const where = {};

    if (search) {
      where.cropName = {
        contains: search,
        mode: 'insensitive',
      };
    }

    if (minPrice || maxPrice) {
      where.pricePerUnit = {};
      if (minPrice) where.pricePerUnit.gte = parseFloat(minPrice);
      if (maxPrice) where.pricePerUnit.lte = parseFloat(maxPrice);
    }

    if (location) {
      where.location = {
        contains: location,
        mode: 'insensitive',
      };
    }

    if (isAvailable !== undefined) {
      where.isAvailable = isAvailable === 'true';
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    // Get crops with pagination
    const [crops, total] = await Promise.all([
      prisma.crop.findMany({
        where,
        include: {
          farmer: {
            select: {
              id: true,
              name: true,
              location: true,
              phone: true,
            },
          },
        },
        orderBy: {
          [sortBy]: order,
        },
        skip,
        take,
      }),
      prisma.crop.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      data: crops,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Get crops error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching crops',
      error: error.message,
    });
  }
};

// @desc    Get single crop by ID
// @route   GET /api/crops/:id
// @access  Public
const getCropById = async (req, res) => {
  try {
    const { id } = req.params;

    const crop = await prisma.crop.findUnique({
      where: { id },
      include: {
        farmer: {
          select: {
            id: true,
            name: true,
            location: true,
            phone: true,
            email: true,
          },
        },
      },
    });

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: 'Crop not found',
      });
    }

    res.status(200).json({
      success: true,
      data: crop,
    });
  } catch (error) {
    console.error('Get crop by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching crop',
      error: error.message,
    });
  }
};

// @desc    Create new crop
// @route   POST /api/crops
// @access  Private (Farmer only)
const createCrop = async (req, res) => {
  try {
    const {
      cropName,
      quantityAvailable,
      pricePerUnit,
      unit,
      harvestDate,
      location,
      description,
      imageUrl,
    } = req.body;

    const crop = await prisma.crop.create({
      data: {
        cropName,
        quantityAvailable: parseFloat(quantityAvailable),
        pricePerUnit: parseFloat(pricePerUnit),
        unit: unit || 'kg',
        harvestDate: new Date(harvestDate),
        location,
        description,
        imageUrl,
        isAvailable: true,
        farmerId: req.user.id,
      },
      include: {
        farmer: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Crop created successfully',
      data: crop,
    });
  } catch (error) {
    console.error('Create crop error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating crop',
      error: error.message,
    });
  }
};

// @desc    Update crop
// @route   PUT /api/crops/:id
// @access  Private (Farmer only - own crops)
const updateCrop = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if crop exists and belongs to the farmer
    const existingCrop = await prisma.crop.findUnique({
      where: { id },
    });

    if (!existingCrop) {
      return res.status(404).json({
        success: false,
        message: 'Crop not found',
      });
    }

    if (existingCrop.farmerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this crop',
      });
    }

    const {
      cropName,
      quantityAvailable,
      pricePerUnit,
      unit,
      harvestDate,
      location,
      description,
      imageUrl,
      isAvailable,
    } = req.body;

    const updateData = {};
    if (cropName) updateData.cropName = cropName;
    if (quantityAvailable !== undefined) updateData.quantityAvailable = parseFloat(quantityAvailable);
    if (pricePerUnit !== undefined) updateData.pricePerUnit = parseFloat(pricePerUnit);
    if (unit) updateData.unit = unit;
    if (harvestDate) updateData.harvestDate = new Date(harvestDate);
    if (location) updateData.location = location;
    if (description !== undefined) updateData.description = description;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
    if (isAvailable !== undefined) updateData.isAvailable = isAvailable;

    const crop = await prisma.crop.update({
      where: { id },
      data: updateData,
      include: {
        farmer: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: 'Crop updated successfully',
      data: crop,
    });
  } catch (error) {
    console.error('Update crop error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating crop',
      error: error.message,
    });
  }
};

// @desc    Delete crop
// @route   DELETE /api/crops/:id
// @access  Private (Farmer only - own crops)
const deleteCrop = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if crop exists and belongs to the farmer
    const existingCrop = await prisma.crop.findUnique({
      where: { id },
    });

    if (!existingCrop) {
      return res.status(404).json({
        success: false,
        message: 'Crop not found',
      });
    }

    if (existingCrop.farmerId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this crop',
      });
    }

    await prisma.crop.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: 'Crop deleted successfully',
    });
  } catch (error) {
    console.error('Delete crop error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting crop',
      error: error.message,
    });
  }
};

// @desc    Get farmer's crops
// @route   GET /api/crops/farmer/my-crops
// @access  Private (Farmer only)
const getMyFarmerCrops = async (req, res) => {
  try {
    const crops = await prisma.crop.findMany({
      where: {
        farmerId: req.user.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.status(200).json({
      success: true,
      data: crops,
    });
  } catch (error) {
    console.error('Get farmer crops error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching crops',
      error: error.message,
    });
  }
};

module.exports = {
  getCrops,
  getCropById,
  createCrop,
  updateCrop,
  deleteCrop,
  getMyFarmerCrops,
};
