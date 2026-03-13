import { Response } from 'express';
import { supabase } from '../config/supabase';
import { AuthRequest } from '../middleware/auth';

export const createAnnualPlan = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { year, totalBudget, marketGoals, strategicDirection } = req.body;

    const { data, error } = await supabase
      .from('annual_plans')
      .insert({
        year,
        total_budget: totalBudget,
        market_goals: marketGoals,
        strategic_direction: strategicDirection,
        created_by: req.userId,
      })
      .select()
      .single();

    if (error) {
      res.status(400).json({ message: error.message });
      return;
    }

    res.status(201).json({ message: 'Annual plan created successfully', annualPlan: data });
  } catch (error) {
    console.error('Create annual plan error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAnnualPlans = async (req: Request, res: Response): Promise<void> => {
  try {
    const { data, error } = await supabase
      .from('annual_plans')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ message: error.message });
      return;
    }

    res.json({ plans: data });
  } catch (error) {
    console.error('Get annual plans error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};