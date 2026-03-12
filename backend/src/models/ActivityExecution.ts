import mongoose, { Document, Schema } from 'mongoose';

export interface IActivityExecution extends Document {
  activityId: mongoose.Types.ObjectId;
  executionDetails: string;
  actualStartDate: Date;
  actualEndDate: Date;
  actualBudget: number;
  attendeeCount: number;
  keyHighlights: string[];
  challenges: string[];
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const activityExecutionSchema = new Schema<IActivityExecution>(
  {
    activityId: { type: Schema.Types.ObjectId, ref: 'MarketActivity', required: true },
    executionDetails: { type: String, required: true },
    actualStartDate: { type: Date, required: true },
    actualEndDate: { type: Date, required: true },
    actualBudget: { type: Number, required: true },
    attendeeCount: { type: Number, required: true },
    keyHighlights: [{ type: String }],
    challenges: [{ type: String }],
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IActivityExecution>('ActivityExecution', activityExecutionSchema);