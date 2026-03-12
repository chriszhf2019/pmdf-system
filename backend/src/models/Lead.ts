import mongoose, { Document, Schema } from 'mongoose';

export interface ILead extends Document {
  activityId: mongoose.Types.ObjectId;
  customerName: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  position?: string;
  industry?: string;
  region?: string;
  estimatedValue: number;
  probability: number;
  stage: 'NEW' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  source: string;
  notes?: string;
  assignedTo?: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const leadSchema = new Schema<ILead>(
  {
    activityId: { type: Schema.Types.ObjectId, ref: 'MarketActivity', required: true },
    customerName: { type: String, required: true },
    companyName: { type: String, required: true },
    contactPerson: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    position: { type: String },
    industry: { type: String },
    region: { type: String },
    estimatedValue: { type: Number, required: true },
    probability: { type: Number, required: true, min: 0, max: 100 },
    stage: {
      type: String,
      enum: ['NEW', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'],
      default: 'NEW',
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
      default: 'MEDIUM',
    },
    source: { type: String, required: true },
    notes: { type: String },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: true,
  }
);

leadSchema.index({ activityId: 1 });
leadSchema.index({ stage: 1 });
leadSchema.index({ priority: 1 });

export default mongoose.model<ILead>('Lead', leadSchema);