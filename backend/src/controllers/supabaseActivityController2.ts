import { Response } from 'express';
import { supabase } from '../config/supabase';
import { AuthRequest } from '../middleware/auth';

export const createQuarterlyPlan = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { annualPlanId, year, quarter, totalBudget, monthlyBudgets, regionalBudgets, productBudgets } = req.body;

    const { data, error } = await supabase
      .from('quarterly_plans')
      .insert({
        annual_plan_id: annualPlanId,
        year,
        quarter,
        total_budget: totalBudget,
        monthly_budgets: monthlyBudgets,
        regional_budgets: regionalBudgets,
        product_budgets: productBudgets,
        created_by: req.userId,
      })
      .select()
      .single();

    if (error) {
      res.status(400).json({ message: error.message });
      return;
    }

    res.status(201).json({ message: 'Quarterly plan created successfully', quarterlyPlan: data });
  } catch (error) {
    console.error('Create quarterly plan error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getQuarterlyPlans = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { year } = req.query;
    
    let query = supabase.from('quarterly_plans').select('*');
    
    if (year) {
      query = query.eq('year', parseInt(year as string));
    }
    
    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ message: error.message });
      return;
    }

    res.json({ plans: data });
  } catch (error) {
    console.error('Get quarterly plans error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createActivity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, type, description, quarterlyPlanId, year, quarter, region, product, budget, plannedStartDate, plannedEndDate, location } = req.body;

    const { data, error } = await supabase
      .from('market_activities')
      .insert({
        name,
        type,
        description,
        quarterly_plan_id: quarterlyPlanId,
        year,
        quarter,
        region,
        product,
        budget,
        planned_start_date: plannedStartDate,
        planned_end_date: plannedEndDate,
        location,
        status: 'PLANNING',
        created_by: req.userId,
      })
      .select()
      .single();

    if (error) {
      res.status(400).json({ message: error.message });
      return;
    }

    res.status(201).json({ message: 'Activity created successfully', activity: data });
  } catch (error) {
    console.error('Create activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getActivities = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { year, quarter, status } = req.query;
    
    let query = supabase.from('market_activities').select('*');
    
    if (year) {
      query = query.eq('year', parseInt(year as string));
    }
    
    if (quarter) {
      query = query.eq('quarter', parseInt(quarter as string));
    }
    
    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ message: error.message });
      return;
    }

    res.json({ activities: data });
  } catch (error) {
    console.error('Get activities error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateActivity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const { data, error } = await supabase
      .from('market_activities')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      res.status(400).json({ message: error.message });
      return;
    }

    res.json({ message: 'Activity updated successfully', activity: data });
  } catch (error) {
    console.error('Update activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const assignChannelPartner = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { channelPartnerId } = req.body;

    const { data, error } = await supabase
      .from('market_activities')
      .update({ assigned_channel_partner: channelPartnerId })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      res.status(400).json({ message: error.message });
      return;
    }

    res.json({ message: 'Channel partner assigned successfully', activity: data });
  } catch (error) {
    console.error('Assign channel partner error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const submitActivityApplication = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('market_activities')
      .update({
        applicant_channel_partner: req.userId,
        status: 'PENDING_APPROVAL',
        approval_status: 'PENDING',
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      res.status(400).json({ message: error.message });
      return;
    }

    res.json({ message: 'Application submitted successfully', activity: data });
  } catch (error) {
    console.error('Submit application error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const approveActivity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { approved, rejectionReason } = req.body;

    const { data, error } = await supabase
      .from('market_activities')
      .update({
        approval_status: approved ? 'APPROVED' : 'REJECTED',
        status: approved ? 'APPROVED' : 'PENDING_APPROVAL',
        approved_by: approved ? req.userId : null,
        approved_at: approved ? new Date().toISOString() : null,
        rejection_reason: approved ? null : rejectionReason,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      res.status(400).json({ message: error.message });
      return;
    }

    res.json({ message: approved ? 'Activity approved' : 'Activity rejected', activity: data });
  } catch (error) {
    console.error('Approve activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const startActivity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { actualStartDate, actualEndDate, location } = req.body;

    const { data, error } = await supabase
      .from('market_activities')
      .update({
        actual_start_date: actualStartDate,
        actual_end_date: actualEndDate,
        location,
        status: 'IN_PROGRESS',
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      res.status(400).json({ message: error.message });
      return;
    }

    res.json({ message: 'Activity started successfully', activity: data });
  } catch (error) {
    console.error('Start activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const completeActivity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('market_activities')
      .update({
        actual_end_date: new Date().toISOString(),
        status: 'COMPLETED',
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      res.status(400).json({ message: error.message });
      return;
    }

    res.json({ message: 'Activity completed successfully', activity: data });
  } catch (error) {
    console.error('Complete activity error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};