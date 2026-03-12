import mongoose, { Document, Schema } from 'mongoose';

export interface ILeadFollowUp extends Document {
  leadId: mongoose.Types.ObjectId;
  followUpDate: Date;
  followUpType: 'CALL' | 'EMAIL' | 'MEETING' | 'VISIT' | 'OTHER';
  notes: string;
  outcome?: string;
  nextAction?: string;
  nextFollowUpDate?: Date;
  stageChange?: {
    from: string;
    to: string;
  };
  probabilityChange?: {
    from: number;
    to: number;
  };
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
}

const leadFollowUpSchema = new Schema<ILeadFollowUp>(
  {
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead', required: true },
    followUpDate: { type: Date, required: true },
    followUpType: {
      type: String,
      enum: ['CALL', 'EMAIL', 'MEETING', 'VISIT', 'OTHER'],
      required: true,
    },
    notes: { type: String, required: true },
    outcome: { type: String },
    nextAction: { type: String },
    nextFollowUpDate: { type: Date },
    stageChange: {
      from: { type: String },
      to: { type: String },
    },
    probabilityChange: {
      from: { type: Number },
      to: { type: Number },
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model<ILeadFollowUp>('LeadFollowUp', leadFollowUpSchema);