import mongoose, { Document, Schema } from 'mongoose';

export interface IQuarterlyPlan extends Document {
  annualPlanId: mongoose.Types.ObjectId;
  year: number;
  quarter: number;
  totalBudget: number;
  monthlyBudgets: {
    month: number;
    budget: number;
  }[];
  regionalBudgets: {
    region: string;
    budget: number;
  }[];
  productBudgets: {
    product: string;
    budget: number;
  }[];
  createdBy: mongoose.Types.ObjectId;
  status: 'DRAFT' | 'APPROVED' | 'ACTIVE' | 'COMPLETED';
  createdAt: Date;
  updatedAt: Date;
}

const quarterlyPlanSchema = new Schema<IQuarterlyPlan>(
  {
    annualPlanId: { type: Schema.Types.ObjectId, ref: 'AnnualPlan', required: true },
    year: { type: Number, required: true },
    quarter: { type: Number, required: true, min: 1, max: 4 },
    totalBudget: { type: Number, required: true },
    monthlyBudgets: [
      {
        month: { type: Number, required: true, min: 1, max: 12 },
        budget: { type: Number, required: true },
      },
    ],
    regionalBudgets: [
      {
        region: { type: String, required: true },
        budget: { type: Number, required: true },
      },
    ],
    productBudgets: [
      {
        product: { type: String, required: true },
        budget: { type: Number, required: true },
      },
    ],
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

quarterlyPlanSchema.index({ year: 1, quarter: 1 }, { unique: true });

export default mongoose.model<IQuarterlyPlan>('QuarterlyPlan', quarterlyPlanSchema);