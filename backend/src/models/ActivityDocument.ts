import mongoose, { Document, Schema } from 'mongoose';

export interface IActivityDocument extends Document {
  activityId: mongoose.Types.ObjectId;
  documentType: 'PLAN' | 'PROPOSAL' | 'EXECUTION' | 'FEEDBACK' | 'ATTACHMENT';
  fileName: string;
  fileUrl: string;
  fileSize: number;
  uploadedBy: mongoose.Types.ObjectId;
  description?: string;
  createdAt: Date;
}

const activityDocumentSchema = new Schema<IActivityDocument>(
  {
    activityId: { type: Schema.Types.ObjectId, ref: 'MarketActivity', required: true },
    documentType: {
      type: String,
      enum: ['PLAN', 'PROPOSAL', 'EXECUTION', 'FEEDBACK', 'ATTACHMENT'],
      required: true,
    },
    fileName: { type: String, required: true },
    fileUrl: { type: String, required: true },
    fileSize: { type: Number, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    description: { type: String },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<IActivityDocument>('ActivityDocument', activityDocumentSchema);