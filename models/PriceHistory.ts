import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IPriceHistory extends Document {
  cartItemId: Types.ObjectId;
  price: number;
  checkedAt: Date;
}

const PriceHistorySchema = new Schema<IPriceHistory>({
  cartItemId: {
    type: Schema.Types.ObjectId,
    ref: 'CartItem',
    required: [true, 'Cart Item ID is required'],
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: 0,
  },
  checkedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.PriceHistory || mongoose.model<IPriceHistory>('PriceHistory', PriceHistorySchema);
