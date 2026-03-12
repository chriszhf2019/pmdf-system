import { Response } from 'express';
import ActivityExecution from '../models/ActivityExecution';
import MarketActivity from '../models/MarketActivity';
import ActivityDocument from '../models/ActivityDocument';
import { AuthRequest } from '../middleware/auth';

export const createExecution = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { activityId, executionDetails, actualStartDate, actualEndDate, actualBudget, attendeeCount, keyHighlights, challenges } = req.body;

    const activity = await MarketActivity.findById(activityId);
    if (!activity) {
      res.status(404).json({ message: 'Activity not found' });
      return;
    }

    const execution = new ActivityExecution({
      activityId,
      executionDetails,
      actualStartDate,
      actualEndDate,
      actualBudget,
      attendeeCount,
      keyHighlights,
      challenges,
      createdBy: req.userId,
    });

    await execution.save();
    res.status(201).json({ message: 'Execution record created successfully', execution });
  } catch (error) {
    console.error('Create execution error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getExecutionByActivityId = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const execution = await ActivityExecution.findOne({ activityId: req.params.activityId })
      .populate('createdBy', 'name email');

    if (!execution) {
      res.status(404).json({ message: 'Execution record not found' });
      return;
    }

    res.json({ execution });
  } catch (error) {
    console.error('Get execution error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateExecution = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const updates = req.body;
    const execution = await ActivityExecution.findOneAndUpdate(
      { activityId: req.params.activityId },
      updates,
      { new: true }
    );

    if (!execution) {
      res.status(404).json({ message: 'Execution record not found' });
      return;
    }

    res.json({ message: 'Execution record updated successfully', execution });
  } catch (error) {
    console.error('Update execution error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const uploadDocument = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { activityId, documentType, description } = req.body;
    const file = req.file;

    if (!file) {
      res.status(400).json({ message: 'No file uploaded' });
      return;
    }

    const document = new ActivityDocument({
      activityId,
      documentType,
      fileName: file.originalname,
      fileUrl: `/uploads/${file.filename}`,
      fileSize: file.size,
      uploadedBy: req.userId,
      description,
    });

    await document.save();
    res.status(201).json({ message: 'Document uploaded successfully', document });
  } catch (error) {
    console.error('Upload document error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getDocumentsByActivityId = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const documents = await ActivityDocument.find({ activityId: req.params.activityId })
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ documents });
  } catch (error) {
    console.error('Get documents error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteDocument = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const document = await ActivityDocument.findByIdAndDelete(req.params.id);

    if (!document) {
      res.status(404).json({ message: 'Document not found' });
      return;
    }

    res.json({ message: 'Document deleted successfully' });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};