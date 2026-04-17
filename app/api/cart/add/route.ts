import { connectDB } from '@/lib/db';
import CartItem from '@/models/CartItem';
import { scrapeProductMetadata, detectSource } from '@/lib/scraper';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import User from '@/models/User';
import { validateAddToCartForm, sanitizeInput } from '@/lib/validation';
import {
  UnauthorizedError,
  NotFoundError,
  ConflictError,
  BadRequestError,
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/errors';

export async function POST(request: Request) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
      return createErrorResponse(new UnauthorizedError('You must be logged in to add items to cart'), 401);
    }

    // Connect to database
    await connectDB();

    // Get user
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return createErrorResponse(new NotFoundError('User not found'), 404);
    }

    // Parse and validate request body
    const body = await request.json();
    const { url, title, price, image, source } = body;

    // Validate input
    const validation = validateAddToCartForm({ url, title, price, image });
    if (!validation.valid) {
      const errorMessage = Object.values(validation.errors).join(', ');
      return createErrorResponse(new BadRequestError(errorMessage), 400);
    }

    // Validate URL
    if (!url || !url.startsWith('http')) {
      return createErrorResponse(
        new BadRequestError('Product URL must be a valid HTTP/HTTPS link'),
        400
      );
    }

    // Sanitize inputs
    const sanitizedTitle = title ? sanitizeInput(title) : undefined;
    const sanitizedImage = image ? sanitizeInput(image) : undefined;

    let productTitle = sanitizedTitle;
    let productPrice = price ? parseFloat(price) : null;
    let productImage = sanitizedImage;
    let productSource = source || detectSource(url);

    // If metadata not fully provided, attempt to scrape from URL
    if (!productTitle || !productImage) {
      try {
        console.log('Scraping product metadata from URL:', url);
        const scraped = await scrapeProductMetadata(url);
        productTitle = productTitle || scraped.title;
        productPrice = productPrice || scraped.price;
        productImage = productImage || (scraped.image || undefined);
      } catch (scrapingError) {
        console.error('Scraping error (non-fatal):', scrapingError);
        // If title is missing and we couldn't scrape, return error
        if (!productTitle) {
          return createErrorResponse(
            new BadRequestError(
              'Could not extract product details from URL. Please provide product title manually.'
            ),
            400
          );
        }
      }
    }

    // Final validation of critical fields
    if (!productTitle || productTitle.trim().length === 0) {
      return createErrorResponse(
        new BadRequestError('Product title is required'),
        400
      );
    }

    // Check for duplicate items
    const existingItem = await CartItem.findOne({
      userId: user._id,
      productUrl: url,
    });

    if (existingItem) {
      return createErrorResponse(
        new ConflictError('This product is already in your cart'),
        409
      );
    }

    // Check cart size limit (max 100 items per user)
    const cartCount = await CartItem.countDocuments({ userId: user._id });
    if (cartCount >= 100) {
      return createErrorResponse(
        new BadRequestError('You can only have up to 100 items in your cart'),
        400
      );
    }

    // Create cart item
    const cartItem = await CartItem.create({
      userId: user._id,
      title: productTitle,
      price: productPrice || 0,
      image: productImage || '',
      productUrl: url,
      source: productSource,
    });

    // Populate necessary fields before returning
    await cartItem.populate('userId', 'name email');

    return createSuccessResponse(
      {
        message: 'Product successfully added to cart',
        item: cartItem,
      },
      201
    );
  } catch (error) {
    return createErrorResponse(error);
  }
}
