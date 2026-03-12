import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  username: string;
  password: string;
  email: string;
  name: string;
  phone?: string;
  role: 'MARKETING_MANAGER' | 'CHANNEL_MANAGER' | 'CHANNEL_PARTNER';
  department?: string;
  region?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    phone: { type: String },
    role: {
      type: String,
      enum: ['MARKETING_MANAGER', 'CHANNEL_MANAGER', 'CHANNEL_PARTNER'],
      required: true,
    },
    department: { type: String },
    region: { type: String },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ username: 1 });
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });

export default mongoose.model<IUser>('User', userSchema);