import { Response } from 'express';
import MarketActivity from '../models/MarketActivity';
import AnnualPlan from '../models/AnnualPlan';
import QuarterlyPlan from '../models/QuarterlyPlan';
import { AuthRequest } from '../middleware/auth';

export const createAnnualPlan = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { year, totalBudget, marketGoals, strategicDirection } = req.body;

    const existingPlan = await AnnualPlan.findOne({ year });
    if (existingPlan) {
      res.status(400).json({ message: 'Annual plan for this year already exists' });
      return;
    }

    const annualPlan = new AnnualPlan({
      year,
      totalBudget,
      marketGoals,
      strategicDirection,
      createdBy: req.userId,
    });

    await annualPlan.save();
    res.status(201).json({ message: 'Annual plan created successfully', annualPlan });
  } catch (error) {
    console.error('Create annual plan error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAnnualPlans = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const plans = await AnnualPlan.find().sort({ year: -1 });
    res.json({ plans });
  } catch (error) {
    console.error('Get annual plans error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createQuarterlyPlan = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { annualPlanId, year, quarter, totalBudget, monthlyBudgets, regionalBudgets, productBudgets } =
      req.body;

    const annualPlan = await AnnualPlan.findById(annualPlanId);
    if (!annualPlan) {
      res.status(404).json({ message: 'Annual plan not found' });
      return;
    }

    const existingPlan = await QuarterlyPlan.findOne({ year, quarter });
    if (existingPlan) {
      res.status(400).json({ message: 'Quarterly plan for this period already exists' });
      return;
    }

    const quarterlyPlan = new QuarterlyPlan({
      annualPlanId,
      year,
      quarter,
      totalBudget,
      monthlyBudgets,
      regionalBudgets,
      productBudgets,
      createdBy: req.userId,
    });

    await quarterlyPlan.save();
    res.status(201).json({ message: 'Quarterly plan created successfully', quarterlyPlan });
  } catch (error) {
    console.error('Create quarterly plan error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getQuarterlyPlans = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { year } = req.query;
    const filter = year ? { year: parseInt(year as string) } : {};
    const plans = await QuarterlyPlan.find(filter).sort({ year: -1, quarter: -1 });
    res.json({ plans });
  } catch (error) {
    console.error('Get quarterly plans error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createActivity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      name,
      type,
      description,
      quarterlyPlanId,
      year,
      quarter,
      region,
      product,
      budget,
      plannedStartDate,
      plannedEndDate,
      location,
    } = req.body;

    const quarterlyPlan = await QuarterlyPlan.findById(quarterlyPlanId);
    if (!quarterlyPlan) {
      res.status(404).json({ message: 'Quarterly plan not found' });
      return;
    }

    const activity = new MarketActivity({
      name,
      type,
      description,
      quarterlyPlanId,
      year,
      quarter,
      region,
      product,
      budget,
      plannedStartDate,
      plannedEndDate,
      location,
      status: 'PLANNING',
      createdBy: req.userId,
    });

    await activity.save();
    res.status(201).json({ message: 'Activity created successfully', activity });
  } catch (error) {
    console.error('Create activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getActivities = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { year, quarter, status } = req.query;
    const filter: any = {};

    if (year) filter.year = parseInt(year as string);
    if (quarter) filter.quarter = parseInt(quarter as string);
    if (status) filter.status = status;

    const activities = await MarketActivity.find(filter)
      .populate('quarterlyPlanId')
      .populate('assignedChannelPartner', 'name email')
      .populate('applicantChannelPartner', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ activities });
  } catch (error) {
    console.error('Get activities error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getActivityById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const activity = await MarketActivity.findById(req.params.id)
      .populate('quarterlyPlanId')
      .populate('assignedChannelPartner', 'name email')
      .populate('applicantChannelPartner', 'name email')
      .populate('createdBy', 'name email')
      .populate('approvedBy', 'name email');

    if (!activity) {
      res.status(404).json({ message: 'Activity not found' });
      return;
    }

    res.json({ activity });
  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateActivity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const updates = req.body;
    const activity = await MarketActivity.findByIdAndUpdate(req.params.id, updates, { new: true });

    if (!activity) {
      res.status(404).json({ message: 'Activity not found' });
      return;
    }

    res.json({ message: 'Activity updated successfully', activity });
  } catch (error) {
    console.error('Update activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const assignChannelPartner = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { channelPartnerId } = req.body;
    const activity = await MarketActivity.findByIdAndUpdate(
      req.params.id,
      { assignedChannelPartner: channelPartnerId },
      { new: true }
    ).populate('assignedChannelPartner', 'name email');

    if (!activity) {
      res.status(404).json({ message: 'Activity not found' });
      return;
    }

    res.json({ message: 'Channel partner assigned successfully', activity });
  } catch (error) {
    console.error('Assign channel partner error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const submitActivityApplication = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const activity = await MarketActivity.findByIdAndUpdate(
      req.params.id,
      {
        applicantChannelPartner: req.userId,
        status: 'PENDING_APPROVAL',
        approvalStatus: 'PENDING',
      },
      { new: true }
    ).populate('applicantChannelPartner', 'name email');

    if (!activity) {
      res.status(404).json({ message: 'Activity not found' });
      return;
    }

    res.json({ message: 'Application submitted successfully', activity });
  } catch (error) {
    console.error('Submit application error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const approveActivity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { approved, rejectionReason } = req.body;

    const activity = await MarketActivity.findByIdAndUpdate(
      req.params.id,
      {
        approvalStatus: approved ? 'APPROVED' : 'REJECTED',
        status: approved ? 'APPROVED' : 'PENDING_APPROVAL',
        approvedBy: req.userId,
        approvedAt: new Date(),
        rejectionReason: approved ? undefined : rejectionReason,
      },
      { new: true }
    ).populate('approvedBy', 'name email');

    if (!activity) {
      res.status(404).json({ message: 'Activity not found' });
      return;
    }

    res.json({ message: approved ? 'Activity approved' : 'Activity rejected', activity });
  } catch (error) {
    console.error('Approve activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const startActivity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { actualStartDate, actualEndDate, location } = req.body;

    const activity = await MarketActivity.findByIdAndUpdate(
      req.params.id,
      {
        status: 'IN_PROGRESS',
        actualStartDate,
        actualEndDate,
        location,
      },
      { new: true }
    );

    if (!activity) {
      res.status(404).json({ message: 'Activity not found' });
      return;
    }

    res.json({ message: 'Activity started successfully', activity });
  } catch (error) {
    console.error('Start activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const completeActivity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const activity = await MarketActivity.findByIdAndUpdate(
      req.params.id,
      {
        status: 'COMPLETED',
        actualEndDate: new Date(),
      },
      { new: true }
    );

    if (!activity) {
      res.status(404).json({ message: 'Activity not found' });
      return;
    }

    res.json({ message: 'Activity completed successfully', activity });
  } catch (error) {
    console.error('Complete activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};