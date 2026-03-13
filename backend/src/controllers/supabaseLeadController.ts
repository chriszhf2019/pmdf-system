import { Response } from 'express';
import { supabase } from '../config/supabase';
import { AuthRequest } from '../middleware/auth';

export const createLead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { activityId, customerName, companyName, contactPerson, phone, email, position, industry, region, estimatedValue, probability, stage, priority, source, notes, assignedTo } = req.body;

    const { data, error } = await supabase
      .from('leads')
      .insert({
        activity_id: activityId,
        customer_name: customerName,
        company_name: companyName,
        contact_person: contactPerson,
        phone,
        email,
        position,
        industry,
        region,
        estimated_value: estimatedValue,
        probability,
        stage,
        priority,
        source,
        notes,
        assigned_to: assignedTo,
        created_by: req.userId,
      })
      .select()
      .single();

    if (error) {
      res.status(400).json({ message: error.message });
      return;
    }

    res.status(201).json({ message: 'Lead created successfully', lead: data });
  } catch (error) {
    console.error('Create lead error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getLeads = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { activityId, stage, priority, assignedTo } = req.query;
    
    let query = supabase.from('leads').select('*');
    
    if (activityId) {
      query = query.eq('activity_id', activityId);
    }
    
    if (stage) {
      query = query.eq('stage', stage);
    }
    
    if (priority) {
      query = query.eq('priority', priority);
    }
    
    if (assignedTo) {
      query = query.eq('assigned_to', assignedTo);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ message: error.message });
      return;
    }

    res.json({ leads: data });
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getLeadById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      res.status(404).json({ message: 'Lead not found' });
      return;
    }

    res.json({ lead: data });
  } catch (error) {
    console.error('Get lead error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateLead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const { data, error } = await supabase
      .from('leads')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      res.status(400).json({ message: error.message });
      return;
    }

    res.json({ message: 'Lead updated successfully', lead: data });
  } catch (error) {
    console.error('Update lead error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteLead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('leads')
      .delete()
      .eq('id', id);

    if (error) {
      res.status(400).json({ message: error.message });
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
    const { leadId, followUpDate, followUpType, notes, outcome, nextAction, nextFollowUpDate, stageChange, probabilityChange } = req.body;

    const { data, error } = await supabase
      .from('lead_follow_ups')
      .insert({
        lead_id: leadId,
        follow_up_date: followUpDate,
        follow_up_type: followUpType,
        notes,
        outcome,
        next_action: nextAction,
        next_follow_up_date: nextFollowUpDate,
        stage_change: stageChange,
        probability_change: probabilityChange,
        created_by: req.userId,
      })
      .select()
      .single();

    if (error) {
      res.status(400).json({ message: error.message });
      return;
    }

    res.status(201).json({ message: 'Follow-up created successfully', followUp: data });
  } catch (error) {
    console.error('Create follow-up error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getFollowUps = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { leadId } = req.query;
    
    let query = supabase.from('lead_follow_ups').select('*');
    
    if (leadId) {
      query = query.eq('lead_id', leadId);
    }

    const { data, error } = await query.order('follow_up_date', { ascending: false });

    if (error) {
      res.status(500).json({ message: error.message });
      return;
    }

    res.json({ followUps: data });
  } catch (error) {
    console.error('Get follow-ups error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getLeadAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const currentYear = new Date().getFullYear();

    const { data: leads } = await supabase
      .from('leads')
      .select('*')
      .gte('created_at', new Date(currentYear, 0, 1).toISOString());

    if (!leads || leads.length === 0) {
      res.json({
        stageStats: { NEW: 0, QUALIFIED: 0, PROPOSAL: 0, NEGOTIATION: 0, WON: 0, LOST: 0 },
        priorityStats: { LOW: 0, MEDIUM: 0, HIGH: 0, URGENT: 0 },
        totalValue: 0,
        wonValue: 0,
        conversionRate: '0.00',
      });
      return;
    }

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

    const totalValue = leads.reduce((sum, lead) => sum + (lead.estimated_value || 0), 0);
    const wonValue = leads.filter(l => l.stage === 'WON').reduce((sum, lead) => sum + (lead.estimated_value || 0), 0);
    const conversionRate = leads.length > 0 ? (stageStats.WON / leads.length) * 100 : 0;

    res.json({
      stageStats,
      priorityStats,
      totalValue,
      wonValue,
      conversionRate: conversionRate.toFixed(2),
    });
  } catch (error) {
    console.error('Get lead analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};