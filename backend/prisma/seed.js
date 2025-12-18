const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Clear existing data
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.crop.deleteMany();
  await prisma.user.deleteMany();

  console.log('🗑️  Cleared existing data');

  // Hash password
  const hashedPassword = await bcrypt.hash('password123', 10);

  // Create Farmers
  const farmer1 = await prisma.user.create({
    data: {
      email: 'farmer1@freshconnect.com',
      password: hashedPassword,
      name: 'Rajesh Kumar',
      phone: '+91-9876543210',
      role: 'FARMER',
      location: 'Punjab, India',
    },
  });

  const farmer2 = await prisma.user.create({
    data: {
      email: 'farmer2@freshconnect.com',
      password: hashedPassword,
      name: 'Amit Patel',
      phone: '+91-9876543211',
      role: 'FARMER',
      location: 'Gujarat, India',
    },
  });

  console.log('👨‍🌾 Created farmers');

  // Create Customers
  const customer1 = await prisma.user.create({
    data: {
      email: 'customer1@freshconnect.com',
      password: hashedPassword,
      name: 'Priya Sharma',
      phone: '+91-9876543212',
      role: 'CUSTOMER',
      location: 'Delhi, India',
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      email: 'customer2@freshconnect.com',
      password: hashedPassword,
      name: 'Arjun Mehta',
      phone: '+91-9876543213',
      role: 'CUSTOMER',
      location: 'Mumbai, India',
    },
  });

  console.log('🛒 Created customers');

  // Create Delivery Partners
  const delivery1 = await prisma.user.create({
    data: {
      email: 'delivery1@freshconnect.com',
      password: hashedPassword,
      name: 'Vikram Singh',
      phone: '+91-9876543214',
      role: 'DELIVERY_PARTNER',
      location: 'Delhi, India',
    },
  });

  const delivery2 = await prisma.user.create({
    data: {
      email: 'delivery2@freshconnect.com',
      password: hashedPassword,
      name: 'Ravi Kumar',
      phone: '+91-9876543215',
      role: 'DELIVERY_PARTNER',
      location: 'Mumbai, India',
    },
  });

  console.log('🚚 Created delivery partners');

  // Create Crops
  const crops = await Promise.all([
    prisma.crop.create({
      data: {
        cropName: 'Organic Wheat',
        quantityAvailable: 500,
        pricePerUnit: 25,
        unit: 'kg',
        harvestDate: new Date('2024-12-01'),
        location: 'Punjab, India',
        description: 'Premium quality organic wheat, freshly harvested',
        isAvailable: true,
        farmerId: farmer1.id,
      },
    }),
    prisma.crop.create({
      data: {
        cropName: 'Basmati Rice',
        quantityAvailable: 750,
        pricePerUnit: 60,
        unit: 'kg',
        harvestDate: new Date('2024-11-25'),
        location: 'Punjab, India',
        description: 'Aromatic basmati rice, aged for perfection',
        isAvailable: true,
        farmerId: farmer1.id,
      },
    }),
    prisma.crop.create({
      data: {
        cropName: 'Fresh Tomatoes',
        quantityAvailable: 200,
        pricePerUnit: 30,
        unit: 'kg',
        harvestDate: new Date('2024-12-15'),
        location: 'Gujarat, India',
        description: 'Juicy red tomatoes, perfect for cooking',
        isAvailable: true,
        farmerId: farmer2.id,
      },
    }),
    prisma.crop.create({
      data: {
        cropName: 'Green Mangoes',
        quantityAvailable: 300,
        pricePerUnit: 45,
        unit: 'kg',
        harvestDate: new Date('2024-12-10'),
        location: 'Gujarat, India',
        description: 'Fresh green mangoes for pickles and cooking',
        isAvailable: true,
        farmerId: farmer2.id,
      },
    }),
    prisma.crop.create({
      data: {
        cropName: 'Organic Potatoes',
        quantityAvailable: 400,
        pricePerUnit: 20,
        unit: 'kg',
        harvestDate: new Date('2024-12-05'),
        location: 'Punjab, India',
        description: 'Chemical-free organic potatoes',
        isAvailable: true,
        farmerId: farmer1.id,
      },
    }),
    prisma.crop.create({
      data: {
        cropName: 'Fresh Onions',
        quantityAvailable: 350,
        pricePerUnit: 25,
        unit: 'kg',
        harvestDate: new Date('2024-12-08'),
        location: 'Gujarat, India',
        description: 'Premium quality onions',
        isAvailable: true,
        farmerId: farmer2.id,
      },
    }),
  ]);

  console.log('🌾 Created crops');

  // Create Sample Orders
  const order1 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-2024-001',
      status: 'PLACED',
      totalAmount: 1500,
      deliveryAddress: '123 Main Street, Delhi, India',
      customerId: customer1.id,
      orderItems: {
        create: [
          {
            quantity: 50,
            price: 25,
            subtotal: 1250,
            cropId: crops[0].id, // Wheat
          },
          {
            quantity: 10,
            price: 25,
            subtotal: 250,
            cropId: crops[5].id, // Onions
          },
        ],
      },
    },
  });

  const order2 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-2024-002',
      status: 'CONFIRMED',
      totalAmount: 900,
      deliveryAddress: '456 Park Avenue, Mumbai, India',
      customerId: customer2.id,
      deliveryPartnerId: delivery2.id,
      orderItems: {
        create: [
          {
            quantity: 20,
            price: 30,
            subtotal: 600,
            cropId: crops[2].id, // Tomatoes
          },
          {
            quantity: 10,
            price: 30,
            subtotal: 300,
            cropId: crops[2].id, // Tomatoes
          },
        ],
      },
    },
  });

  console.log('📦 Created orders');

  console.log('✅ Seed completed successfully!');
  console.log('\n📝 Test Credentials:');
  console.log('Farmer: farmer1@freshconnect.com / password123');
  console.log('Customer: customer1@freshconnect.com / password123');
  console.log('Delivery: delivery1@freshconnect.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
