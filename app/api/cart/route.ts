import { connectDB } from '@/lib/db';
import CartItem from '@/models/CartItem';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import User from '@/models/User';
import {
  UnauthorizedError,
  NotFoundError,
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/errors';

export async function GET(request: Request) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
      return createErrorResponse(new UnauthorizedError('You must be logged in'), 401);
    }

    // Connect to database
    await connectDB();

    // Get user
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return createErrorResponse(new NotFoundError('User not found'), 404);
    }

    // Fetch cart items
    const cartItems = await CartItem.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .lean();

    // Calculate statistics
    const totalPrice = cartItems.reduce((sum, item) => sum + (item.price || 0), 0);
    const averagePrice = cartItems.length > 0 ? totalPrice / cartItems.length : 0;

    // Count by source
    const sourceBreakdown = cartItems.reduce(
      (acc, item) => {
        acc[item.source] = (acc[item.source] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    return createSuccessResponse({
      items: cartItems,
      statistics: {
        total: cartItems.length,
        totalPrice,
        averagePrice,
        sourceBreakdown,
      },
    });
  } catch (error) {
    return createErrorResponse(error);
  }
}
