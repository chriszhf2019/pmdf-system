import mongoose, { Document, Schema } from 'mongoose';

export interface IMarketActivity extends Document {
  name: string;
  type: string;
  description: string;
  quarterlyPlanId: mongoose.Types.ObjectId;
  year: number;
  quarter: number;
  region: string;
  product?: string;
  budget: number;
  plannedStartDate: Date;
  plannedEndDate: Date;
  actualStartDate?: Date;
  actualEndDate?: Date;
  location?: string;
  assignedChannelPartner?: mongoose.Types.ObjectId;
  applicantChannelPartner?: mongoose.Types.ObjectId;
  status: 'PLANNING' | 'PENDING_APPROVAL' | 'APPROVED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedBy?: mongoose.Types.ObjectId;
  approvedAt?: Date;
  rejectionReason?: string;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const marketActivitySchema = new Schema<IMarketActivity>(
  {
    name: { type: String, required: true },
    type: { type: String, required: true },
    description: { type: String, required: true },
    quarterlyPlanId: { type: Schema.Types.ObjectId, ref: 'QuarterlyPlan', required: true },
    year: { type: Number, required: true },
    quarter: { type: Number, required: true, min: 1, max: 4 },
    region: { type: String, required: true },
    product: { type: String },
    budget: { type: Number, required: true },
    plannedStartDate: { type: Date, required: true },
    plannedEndDate: { type: Date, required: true },
    actualStartDate: { type: Date },
    actualEndDate: { type: Date },
    location: { type: String },
    assignedChannelPartner: { type: Schema.Types.ObjectId, ref: 'User' },
    applicantChannelPartner: { type: Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: ['PLANNING', 'PENDING_APPROVAL', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
      default: 'PLANNING',
    },
    approvalStatus: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
    },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    rejectionReason: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: true,
  }
);

marketActivitySchema.index({ year: 1, quarter: 1 });
marketActivitySchema.index({ status: 1 });
marketActivitySchema.index({ quarterlyPlanId: 1 });

export default mongoose.model<IMarketActivity>('MarketActivity', marketActivitySchema);