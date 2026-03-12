import { Request, Response } from 'express';
import { supabase } from '../config/supabase';

export const getDashboardData = async (req: Request, res: Response): Promise<void> => {
  try {
    const currentYear = new Date().getFullYear();
    const currentQuarter = Math.ceil((new Date().getMonth() + 1) / 3);

    const { data: annualPlan } = await supabase
      .from('annual_plans')
      .select('*')
      .eq('year', currentYear)
      .single();

    const { data: quarterlyPlan } = await supabase
      .from('quarterly_plans')
      .select('*')
      .eq('year', currentYear)
      .eq('quarter', currentQuarter)
      .single();

    const { data: activities } = await supabase
      .from('market_activities')
      .select('*')
      .eq('year', currentYear)
      .in('status', ['APPROVED', 'IN_PROGRESS', 'COMPLETED']);

    const { data: leads } = await supabase
      .from('leads')
      .select('*')
      .gte('created_at', new Date(currentYear, 0, 1).toISOString());

    const totalBudget = annualPlan?.total_budget || 0;
    const usedBudget = quarterlyPlan?.total_budget || 0;
    const remainingBudget = totalBudget - usedBudget;

    const activityStats = {
      total: activities?.length || 0,
      planning: activities?.filter(a => a.status === 'PLANNING').length || 0,
      pendingApproval: activities?.filter(a => a.status === 'PENDING_APPROVAL').length || 0,
      approved: activities?.filter(a => a.status === 'APPROVED').length || 0,
      inProgress: activities?.filter(a => a.status === 'IN_PROGRESS').length || 0,
      completed: activities?.filter(a => a.status === 'COMPLETED').length || 0,
    };

    const leadStats = {
      total: leads?.length || 0,
      new: leads?.filter(l => l.stage === 'NEW').length || 0,
      qualified: leads?.filter(l => l.stage === 'QUALIFIED').length || 0,
      proposal: leads?.filter(l => l.stage === 'PROPOSAL').length || 0,
      negotiation: leads?.filter(l => l.stage === 'NEGOTIATION').length || 0,
      won: leads?.filter(l => l.stage === 'WON').length || 0,
      lost: leads?.filter(l => l.stage === 'LOST').length || 0,
      totalValue: leads?.reduce((sum, lead) => sum + (lead.estimated_value || 0), 0) || 0,
      wonValue: leads?.filter(l => l.stage === 'WON').reduce((sum, lead) => sum + (lead.estimated_value || 0), 0) || 0,
    };

    const conversionRate = leadStats.total > 0 ? (leadStats.won / leadStats.total) * 100 : 0;
    const budgetEfficiency = totalBudget > 0 ? (leadStats.wonValue / totalBudget) * 100 : 0;

    res.json({
      budget: {
        total: totalBudget,
        used: usedBudget,
        remaining: remainingBudget,
        allocation: {
          monthly: quarterlyPlan?.monthly_budgets || [],
          regional: quarterlyPlan?.regional_budgets || [],
          product: quarterlyPlan?.product_budgets || [],
        },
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
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};