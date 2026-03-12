import mongoose, { Document, Schema } from 'mongoose';

export interface IAnnualPlan extends Document {
  year: number;
  totalBudget: number;
  marketGoals: string[];
  strategicDirection: string;
  createdBy: mongoose.Types.ObjectId;
  status: 'DRAFT' | 'APPROVED' | 'ACTIVE' | 'COMPLETED';
  createdAt: Date;
  updatedAt: Date;
}

const annualPlanSchema = new Schema<IAnnualPlan>(
  {
    year: { type: Number, required: true, unique: true },
    totalBudget: { type: Number, required: true },
    marketGoals: [{ type: String }],
    strategicDirection: { type: String, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['DRAFT', 'APPROVED', 'ACTIVE', 'COMPLETED'],
      default: 'DRAFT',
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IAnnualPlan>('AnnualPlan', annualPlanSchema);