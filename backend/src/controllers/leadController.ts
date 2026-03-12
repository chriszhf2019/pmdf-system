import { Response } from 'express';
import Lead from '../models/Lead';
import LeadFollowUp from '../models/LeadFollowUp';
import { AuthRequest } from '../middleware/auth';

export const createLead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      activityId,
      customerName,
      companyName,
      contactPerson,
      phone,
      email,
      position,
      industry,
      region,
      estimatedValue,
      probability,
      stage,
      priority,
      source,
      notes,
      assignedTo,
    } = req.body;

    const lead = new Lead({
      activityId,
      customerName,
      companyName,
      contactPerson,
      phone,
      email,
      position,
      industry,
      region,
      estimatedValue,
      probability,
      stage,
      priority,
      source,
      notes,
      assignedTo,
      createdBy: req.userId,
    });

    await lead.save();
    res.status(201).json({ message: 'Lead created successfully', lead });
  } catch (error) {
    console.error('Create lead error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getLeads = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { activityId, stage, priority, assignedTo } = req.query;
    const filter: any = {};

    if (activityId) filter.activityId = activityId;
    if (stage) filter.stage = stage;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;

    const leads = await Lead.find(filter)
      .populate('activityId', 'name type')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ leads });
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getLeadById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('activityId', 'name type')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    if (!lead) {
      res.status(404).json({ message: 'Lead not found' });
      return;
    }

    res.json({ lead });
  } catch (error) {
    console.error('Get lead error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateLead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const updates = req.body;
    const lead = await Lead.findByIdAndUpdate(req.params.id, updates, { new: true });

    if (!lead) {
      res.status(404).json({ message: 'Lead not found' });
      return;
    }

    res.json({ message: 'Lead updated successfully', lead });
  } catch (error) {
    console.error('Update lead error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteLead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);

    if (!lead) {
      res.status(404).json({ message: 'Lead not found' });
      return;
    }

    res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    console.error('Delete lead error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createFollowUp = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      leadId,
      followUpDate,
      followUpType,
      notes,
      outcome,
      nextAction,
      nextFollowUpDate,
      stageChange,
      probabilityChange,
    } = req.body;

    const lead = await Lead.findById(leadId);
    if (!lead) {
      res.status(404).json({ message: 'Lead not found' });
      return;
    }

    if (stageChange) {
      lead.stage = stageChange.to as any;
    }

    if (probabilityChange) {
      lead.probability = probabilityChange.to;
    }

    await lead.save();

    const followUp = new LeadFollowUp({
      leadId,
      followUpDate,
      followUpType,
      notes,
      outcome,
      nextAction,
      nextFollowUpDate,
      stageChange,
      probabilityChange,
      createdBy: req.userId,
    });

    await followUp.save();
    res.status(201).json({ message: 'Follow-up created successfully', followUp });
  } catch (error) {
    console.error('Create follow-up error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getFollowUps = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { leadId } = req.query;
    const filter: any = {};

    if (leadId) filter.leadId = leadId;

    const followUps = await LeadFollowUp.find(filter)
      .populate('leadId', 'customerName companyName')
      .populate('createdBy', 'name email')
      .sort({ followUpDate: -1 });

    res.json({ followUps });
  } catch (error) {
    console.error('Get follow-ups error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getLeadAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const currentYear = new Date().getFullYear();

    const leads = await Lead.find({ createdAt: { $gte: new Date(currentYear, 0, 1) } });

    const stageStats = {
      NEW: leads.filter(l => l.stage === 'NEW').length,
      QUALIFIED: leads.filter(l => l.stage === 'QUALIFIED').length,
      PROPOSAL: leads.filter(l => l.stage === 'PROPOSAL').length,
      NEGOTIATION: leads.filter(l => l.stage === 'NEGOTIATION').length,
      WON: leads.filter(l => l.stage === 'WON').length,
      LOST: leads.filter(l => l.stage === 'LOST').length,
    };

    const priorityStats = {
      LOW: leads.filter(l => l.priority === 'LOW').length,
      MEDIUM: leads.filter(l => l.priority === 'MEDIUM').length,
      HIGH: leads.filter(l => l.priority === 'HIGH').length,
      URGENT: leads.filter(l => l.priority === 'URGENT').length,
    };

    const totalValue = leads.reduce((sum, lead) => sum + lead.estimatedValue, 0);
    const wonValue = leads.filter(l => l.stage === 'WON').reduce((sum, lead) => sum + lead.estimatedValue, 0);
    const conversionRate = leads.length > 0 ? (stageStats.WON / leads.length) * 100 : 0;

    const monthlyLeads = await Lead.aggregate([
      { $match: { createdAt: { $gte: new Date(currentYear, 0, 1) } } },
      {
        $group: {
          _id: { $month: '$createdAt' },
          count: { $sum: 1 },
          value: { $sum: '$estimatedValue' },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    res.json({
      stageStats,
      priorityStats,
      totalValue,
      wonValue,
      conversionRate: conversionRate.toFixed(2),
      monthlyLeads,
    });
  } catch (error) {
    console.error('Get lead analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};