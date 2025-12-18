# API Testing Examples

This document provides example requests for testing the FreshConnect API using curl, Postman, or any HTTP client.

## Base URL
```
http://localhost:5000/api
```

## 1. Authentication

### Register a New User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User",
    "phone": "+91-9999999999",
    "role": "CUSTOMER",
    "location": "Delhi, India"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "farmer1@freshconnect.com",
    "password": "password123"
  }'
```

**Save the token from response for authenticated requests!**

### Get Current User
```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 2. Crops

### Get All Crops (Public)
```bash
# Basic request
curl -X GET http://localhost:5000/api/crops

# With filters
curl -X GET "http://localhost:5000/api/crops?search=wheat&minPrice=20&maxPrice=30&location=Punjab&isAvailable=true"
```

### Get Single Crop
```bash
curl -X GET http://localhost:5000/api/crops/CROP_ID_HERE
```

### Create Crop (Farmer Only)
```bash
curl -X POST http://localhost:5000/api/crops \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_FARMER_TOKEN" \
  -d '{
    "cropName": "Fresh Tomatoes",
    "quantityAvailable": 100,
    "pricePerUnit": 30,
    "unit": "kg",
    "harvestDate": "2024-12-20",
    "location": "Mumbai, India",
    "description": "Farm-fresh organic tomatoes"
  }'
```

### Update Crop (Farmer Only)
```bash
curl -X PUT http://localhost:5000/api/crops/CROP_ID_HERE \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_FARMER_TOKEN" \
  -d '{
    "quantityAvailable": 80,
    "pricePerUnit": 32,
    "isAvailable": true
  }'
```

### Delete Crop (Farmer Only)
```bash
curl -X DELETE http://localhost:5000/api/crops/CROP_ID_HERE \
  -H "Authorization: Bearer YOUR_FARMER_TOKEN"
```

### Get My Crops (Farmer Only)
```bash
curl -X GET http://localhost:5000/api/crops/farmer/my-crops \
  -H "Authorization: Bearer YOUR_FARMER_TOKEN"
```

## 3. Orders

### Create Order (Customer Only)
```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_CUSTOMER_TOKEN" \
  -d '{
    "items": [
      {
        "cropId": "CROP_ID_1",
        "quantity": 10
      },
      {
        "cropId": "CROP_ID_2",
        "quantity": 5
      }
    ],
    "deliveryAddress": "123 Main Street, Delhi, India",
    "notes": "Please deliver in the morning"
  }'
```

### Get All Orders (Role-based)
```bash
# For Customer (their orders)
curl -X GET http://localhost:5000/api/orders \
  -H "Authorization: Bearer YOUR_CUSTOMER_TOKEN"

# For Farmer (orders with their crops)
curl -X GET http://localhost:5000/api/orders \
  -H "Authorization: Bearer YOUR_FARMER_TOKEN"

# For Delivery Partner (assigned + available orders)
curl -X GET http://localhost:5000/api/orders \
  -H "Authorization: Bearer YOUR_DELIVERY_TOKEN"

# With filters
curl -X GET "http://localhost:5000/api/orders?status=PLACED&page=1&limit=5" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Single Order
```bash
curl -X GET http://localhost:5000/api/orders/ORDER_ID_HERE \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Update Order Status (Farmer - Confirm Order)
```bash
curl -X PUT http://localhost:5000/api/orders/ORDER_ID_HERE/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_FARMER_TOKEN" \
  -d '{
    "status": "CONFIRMED"
  }'
```

### Update Order Status (Farmer - Cancel Order)
```bash
curl -X PUT http://localhost:5000/api/orders/ORDER_ID_HERE/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_FARMER_TOKEN" \
  -d '{
    "status": "CANCELLED"
  }'
```

### Update Order Status (Delivery - Pickup)
```bash
curl -X PUT http://localhost:5000/api/orders/ORDER_ID_HERE/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_DELIVERY_TOKEN" \
  -d '{
    "status": "PICKED_UP"
  }'
```

### Update Order Status (Delivery - Deliver)
```bash
curl -X PUT http://localhost:5000/api/orders/ORDER_ID_HERE/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_DELIVERY_TOKEN" \
  -d '{
    "status": "DELIVERED"
  }'
```

### Cancel Order (Customer Only)
```bash
curl -X DELETE http://localhost:5000/api/orders/ORDER_ID_HERE \
  -H "Authorization: Bearer YOUR_CUSTOMER_TOKEN"
```

## Complete Test Flow

### 1. Setup Users
```bash
# Login as Farmer
TOKEN_FARMER=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"farmer1@freshconnect.com","password":"password123"}' \
  | jq -r '.data.token')

# Login as Customer
TOKEN_CUSTOMER=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"customer1@freshconnect.com","password":"password123"}' \
  | jq -r '.data.token')

# Login as Delivery Partner
TOKEN_DELIVERY=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"delivery1@freshconnect.com","password":"password123"}' \
  | jq -r '.data.token')
```

### 2. Farmer Creates a Crop
```bash
CROP_ID=$(curl -s -X POST http://localhost:5000/api/crops \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN_FARMER" \
  -d '{
    "cropName": "Test Wheat",
    "quantityAvailable": 100,
    "pricePerUnit": 25,
    "unit": "kg",
    "harvestDate": "2024-12-25",
    "location": "Punjab, India",
    "description": "Test crop for API testing"
  }' | jq -r '.data.id')

echo "Created crop ID: $CROP_ID"
```

### 3. Customer Places Order
```bash
ORDER_ID=$(curl -s -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN_CUSTOMER" \
  -d "{
    \"items\": [{\"cropId\": \"$CROP_ID\", \"quantity\": 10}],
    \"deliveryAddress\": \"Test Address, Delhi, India\"
  }" | jq -r '.data.id')

echo "Created order ID: $ORDER_ID"
```

### 4. Farmer Confirms Order
```bash
curl -X PUT http://localhost:5000/api/orders/$ORDER_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN_FARMER" \
  -d '{"status": "CONFIRMED"}'
```

### 5. Delivery Partner Picks Up
```bash
curl -X PUT http://localhost:5000/api/orders/$ORDER_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN_DELIVERY" \
  -d '{"status": "PICKED_UP"}'
```

### 6. Delivery Partner Delivers
```bash
curl -X PUT http://localhost:5000/api/orders/$ORDER_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN_DELIVERY" \
  -d '{"status": "DELIVERED"}'
```

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Access denied. No token provided."
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Access denied. Required role: FARMER"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Crop not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Error creating order",
  "error": "Error details..."
}
```

## Response Format

All successful responses follow this format:
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { /* response data */ }
}
```

Paginated responses include:
```json
{
  "success": true,
  "data": [ /* items */ ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "pages": 5
  }
}
```

## Notes

1. Replace `YOUR_TOKEN_HERE`, `CROP_ID_HERE`, `ORDER_ID_HERE` with actual values
2. Tokens expire after 7 days (configurable in .env)
3. All timestamps are in ISO 8601 format
4. Prices are in Indian Rupees (₹)
5. Use `jq` for parsing JSON responses (optional but recommended)

## Postman Collection

You can import these requests into Postman:
1. Create a new collection
2. Add these requests
3. Create environment variables for tokens and IDs
4. Use {{variable}} syntax for dynamic values

Happy Testing! 🚀
