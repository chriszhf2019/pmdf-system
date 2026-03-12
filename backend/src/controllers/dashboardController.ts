import { Response } from 'express';
import MarketActivity from '../models/MarketActivity';
import AnnualPlan from '../models/AnnualPlan';
import QuarterlyPlan from '../models/QuarterlyPlan';
import Lead from '../models/Lead';
import { AuthRequest } from '../middleware/auth';

export const getDashboardData = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const currentYear = new Date().getFullYear();
    const currentQuarter = Math.ceil((new Date().getMonth() + 1) / 3);

    const annualPlan = await AnnualPlan.findOne({ year: currentYear });
    const quarterlyPlan = await QuarterlyPlan.findOne({ year: currentYear, quarter: currentQuarter });

    let totalBudget = 0;
    let usedBudget = 0;

    if (annualPlan) {
      totalBudget = annualPlan.totalBudget;
    }

    if (quarterlyPlan) {
      usedBudget = quarterlyPlan.totalBudget;
    }

    const activities = await MarketActivity.find({
      year: currentYear,
      status: { $in: ['APPROVED', 'IN_PROGRESS', 'COMPLETED'] },
    });

    const activityStats = {
      total: activities.length,
      planning: activities.filter(a => a.status === 'PLANNING').length,
      pendingApproval: activities.filter(a => a.status === 'PENDING_APPROVAL').length,
      approved: activities.filter(a => a.status === 'APPROVED').length,
      inProgress: activities.filter(a => a.status === 'IN_PROGRESS').length,
      completed: activities.filter(a => a.status === 'COMPLETED').length,
    };

    const leads = await Lead.find({ createdAt: { $gte: new Date(currentYear, 0, 1) } });

    const leadStats = {
      total: leads.length,
      new: leads.filter(l => l.stage === 'NEW').length,
      qualified: leads.filter(l => l.stage === 'QUALIFIED').length,
      proposal: leads.filter(l => l.stage === 'PROPOSAL').length,
      negotiation: leads.filter(l => l.stage === 'NEGOTIATION').length,
      won: leads.filter(l => l.stage === 'WON').length,
      lost: leads.filter(l => l.stage === 'LOST').length,
      totalValue: leads.reduce((sum, lead) => sum + lead.estimatedValue, 0),
      wonValue: leads.filter(l => l.stage === 'WON').reduce((sum, lead) => sum + lead.estimatedValue, 0),
    };

    const conversionRate = leadStats.total > 0 ? (leadStats.won / leadStats.total) * 100 : 0;
    const budgetEfficiency = totalBudget > 0 ? (leadStats.wonValue / totalBudget) * 100 : 0;

    const monthlyActivities = await MarketActivity.aggregate([
      { $match: { year: currentYear } },
      {
        $group: {
          _id: '$plannedStartDate',
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          month: { $month: '$_id' },
          count: 1,
        },
      },
      {
        $sort: { month: 1 },
      },
    ]);

    const budgetAllocation = quarterlyPlan
      ? {
          monthly: quarterlyPlan.monthlyBudgets,
          regional: quarterlyPlan.regionalBudgets,
          product: quarterlyPlan.productBudgets,
        }
      : { monthly: [], regional: [], product: [] };

    res.json({
      budget: {
        total: totalBudget,
        used: usedBudget,
        remaining: totalBudget - usedBudget,
        allocation: budgetAllocation,
      },
      activities: activityStats,
      leads: leadStats,
      kpis: {
        totalActivities: activityStats.total,
        budgetEfficiency: budgetEfficiency.toFixed(2),
        conversionRate: conversionRate.toFixed(2),
        totalLeads: leadStats.total,
        wonDeals: leadStats.won,
        totalRevenue: leadStats.wonValue,
      },
      monthlyActivities,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};