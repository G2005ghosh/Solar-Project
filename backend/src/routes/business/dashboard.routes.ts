import { Router, Request, Response } from 'express';
import { query } from '../../config/db';

const router = Router();

router.get('/metrics', async (req: Request, res: Response) => {
  try {
    const projectsRes = await query('SELECT count(*) as total, coalesce(sum(system_capacity_kw), 0) as total_kw FROM projects');
    const quotesRes = await query('SELECT count(*) as total, coalesce(sum(gross_price), 0) as total_proposed FROM quotations');
    const usersRes = await query("SELECT count(*) as total FROM users WHERE role = 'Customer' OR role IS NULL");
    const activeProjectsRes = await query("SELECT count(*) as total FROM projects WHERE status != 'COMPLETED'");

    const totalProjects = parseInt(projectsRes.rows[0]?.total || '0', 10);
    const activeProjects = parseInt(activeProjectsRes.rows[0]?.total || '0', 10);
    const activeKw = parseFloat(projectsRes.rows[0]?.total_kw || '0');
    const totalQuotes = parseInt(quotesRes.rows[0]?.total || '0', 10);
    const grossProposed = parseFloat(quotesRes.rows[0]?.total_proposed || '0');
    const totalCustomers = parseInt(usersRes.rows[0]?.total || '0', 10);

    res.json({
      activeProjects: activeProjects || totalProjects,
      totalProjects,
      activeProjectsKw: activeKw,
      revenueYtd: grossProposed,
      qualifiedLeads: totalCustomers,
      closeRate: totalQuotes > 0 ? parseFloat(((totalProjects / totalQuotes) * 100).toFixed(1)) : 0,
      techniciansAvailable: 0
    });
  } catch (error: any) {
    res.json({
      activeProjects: 0,
      totalProjects: 0,
      activeProjectsKw: 0,
      revenueYtd: 0,
      qualifiedLeads: 0,
      closeRate: 0,
      techniciansAvailable: 0
    });
  }
});

export default router;
