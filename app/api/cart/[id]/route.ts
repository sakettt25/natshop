import { connectDB } from '@/lib/db';
import CartItem from '@/models/CartItem';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import User from '@/models/User';
import {
  UnauthorizedError,
  NotFoundError,
  ForbiddenError,
  createErrorResponse,
  createSuccessResponse,
} from '@/lib/errors';

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Await params in Next.js 16+
    const { id } = await params;

    // Check authentication
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.email) {
      return createErrorResponse(new UnauthorizedError('You must be logged in'), 401);
    }

    // Validate ID format
    if (!id || typeof id !== 'string') {
      return createErrorResponse(
        new Error('Invalid cart item ID format'),
        400
      );
    }

    // Connect to database
    await connectDB();

    // Get user
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return createErrorResponse(new NotFoundError('User not found'), 404);
    }

    // Check if item exists and belongs to user
    const cartItem = await CartItem.findOne({
      _id: id,
      userId: user._id,
    });

    if (!cartItem) {
      return createErrorResponse(
        new NotFoundError('Cart item not found or you do not have permission to delete it'),
        404
      );
    }

    // Delete the item
    await CartItem.deleteOne({ _id: id });

    return createSuccessResponse({
      message: 'Item successfully removed from cart',
      itemId: id,
    });
  } catch (error) {
    return createErrorResponse(error);
  }
}
