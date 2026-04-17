# API Documentation

## Base URL

```
http://localhost:3000/api
```

## Authentication

All endpoints except `/auth/*` require authentication via NextAuth.js. Authentication is handled automatically via session cookies.

## Response Format

### Success Response

```json
{
  "success": true,
  "data": { /* response data */ },
  "timestamp": "2026-04-17T10:30:00Z"
}
```

### Error Response

```json
{
  "success": false,
  "error": "Error message",
  "timestamp": "2026-04-17T10:30:00Z"
}
```

## Endpoints

### Cart Management

#### Get Cart Items

Retrieve all cart items for the authenticated user.

**Endpoint:** `GET /cart`

**Authentication:** Required

**Response:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "userId": "507f1f77bcf86cd799439012",
        "title": "Product Name",
        "price": 5999,
        "image": "https://example.com/image.jpg",
        "productUrl": "https://amazon.com/dp/...",
        "source": "amazon",
        "createdAt": "2026-04-17T10:30:00Z",
        "updatedAt": "2026-04-17T10:30:00Z"
      }
    ],
    "statistics": {
      "total": 1,
      "totalPrice": 5999,
      "averagePrice": 5999,
      "sourceBreakdown": {
        "amazon": 1
      }
    }
  }
}
```

**Status Codes:**
- `200`: Success
- `401`: Unauthorized
- `500`: Server error

---

#### Add Product to Cart

Add a new product to the user's cart.

**Endpoint:** `POST /cart/add`

**Authentication:** Required

**Request Body:**
```json
{
  "url": "https://amazon.com/dp/...",
  "title": "Optional product title",
  "price": 5999,
  "image": "https://example.com/image.jpg",
  "source": "amazon"
}
```

**Request Fields:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| url | string | Yes | Valid product URL |
| title | string | No | Product title (auto-scraped if not provided) |
| price | number | No | Product price |
| image | string | No | Product image URL |
| source | string | No | Platform name (auto-detected if not provided) |

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Product successfully added to cart",
    "item": {
      "_id": "507f1f77bcf86cd799439011",
      "userId": "507f1f77bcf86cd799439012",
      "title": "Product Name",
      "price": 5999,
      "image": "https://example.com/image.jpg",
      "productUrl": "https://amazon.com/dp/...",
      "source": "amazon",
      "createdAt": "2026-04-17T10:30:00Z",
      "updatedAt": "2026-04-17T10:30:00Z"
    }
  }
}
```

**Status Codes:**
- `201`: Created successfully
- `400`: Bad request (invalid URL, missing title, etc.)
- `401`: Unauthorized
- `409`: Product already in cart
- `500`: Server error

**Example cURL:**
```bash
curl -X POST http://localhost:3000/api/cart/add \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://amazon.com/dp/B08EXAMPLE",
    "title": "Sample Product"
  }'
```

---

#### Delete Product from Cart

Remove a product from the user's cart.

**Endpoint:** `DELETE /cart/:id`

**Authentication:** Required

**Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | MongoDB ObjectId of cart item |

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Item successfully removed from cart",
    "itemId": "507f1f77bcf86cd799439011"
  }
}
```

**Status Codes:**
- `200`: Success
- `401`: Unauthorized
- `404`: Item not found
- `500`: Server error

**Example cURL:**
```bash
curl -X DELETE http://localhost:3000/api/cart/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json"
```

---

### Authentication

#### Sign In

Initiate Google OAuth sign-in.

**Endpoint:** `GET /auth/signin`

**Response:** Redirects to Google OAuth consent screen

---

#### OAuth Callback

Handles Google OAuth callback (automatic).

**Endpoint:** `POST /auth/callback/google`

**Note:** This is handled automatically by NextAuth.js

---

#### Sign Out

Sign out the current user.

**Endpoint:** `GET /auth/signout` or `POST /auth/signout`

**Response:** Clears session and redirects to home page

---

## Error Codes

| Code | Message | Solution |
|------|---------|----------|
| 400 | Bad Request | Check request format and required fields |
| 401 | Unauthorized | Sign in first using Google OAuth |
| 404 | Not Found | Resource doesn't exist or you don't have permission |
| 409 | Conflict | Product already exists in cart |
| 500 | Internal Server Error | Server-side error, try again later |

## Platform Detection

The API automatically detects the product source based on URL:

| URL Pattern | Detected Source |
|------------|-----------------|
| amazon.com, amazon.in | amazon |
| flipkart.com | flipkart |
| myntra.com | myntra |
| nykaa.com | nykaa |
| ajio.com | ajio |
| Other | other |

## Rate Limiting

Currently no rate limiting in development. For production, implement:

```typescript
// Example (production only)
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
```

## Validation Rules

### URL Validation
- Must start with `http://` or `https://`
- Must be a valid URL format
- Max length: 2048 characters

### Title Validation
- Min length: 3 characters
- Max length: 500 characters
- Sanitized for XSS prevention

### Price Validation
- Must be a valid number
- Must be >= 0
- Decimal places supported

### Image URL Validation
- Must be valid URL format
- Must start with `http://` or `https://`

## Common Issues & Solutions

### "Product already in cart"
The same product URL cannot be added twice. Delete the existing item first.

### "Could not extract product details from URL"
The scraper couldn't extract data. Provide `title` manually in request body.

### Scraping timeout
Large pages may timeout. Provide product data manually instead of relying on scraping.

## Testing with Postman

1. Sign in via browser first (set session cookie)
2. Copy session cookie from browser credentials
3. In Postman, add to Headers:
   ```
   Cookie: [paste session cookie]
   Content-Type: application/json
   ```
4. Make API requests

## Example Workflows

### Add Product by URL Only

```bash
POST /api/cart/add
{
  "url": "https://amazon.in/dp/B08EXAMPLE"
}
```

### Add Product with Manual Details

```bash
POST /api/cart/add
{
  "url": "https://example.com/product",
  "title": "My Custom Product",
  "price": 2999,
  "image": "https://example.com/image.jpg"
}
```

### Get Cart Statistics

```bash
GET /api/cart
```

Response includes total items, total price, average price, and breakdown by source.

---

**Last Updated:** 2026-04-17
