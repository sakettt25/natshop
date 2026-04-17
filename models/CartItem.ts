import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICartItem extends Document {
  userId: Types.ObjectId;
  title: string;
  price: number;
  image: string;
  productUrl: string;
  source: 'amazon' | 'flipkart' | 'myntra' | 'nykaa' | 'ajio' | 'other';
  createdAt: Date;
  updatedAt: Date;
}

const CartItemSchema = new Schema<ICartItem>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    title: {
      type: String,
      required: [true, 'Product title is required'],
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: 0,
    },
    image: {
      type: String,
      required: [true, 'Product image URL is required'],
    },
    productUrl: {
      type: String,
      required: [true, 'Product URL is required'],
    },
    source: {
      type: String,
      enum: ['amazon', 'flipkart', 'myntra', 'nykaa', 'ajio', 'other'],
      default: 'other',
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.CartItem || mongoose.model<ICartItem>('CartItem', CartItemSchema);
