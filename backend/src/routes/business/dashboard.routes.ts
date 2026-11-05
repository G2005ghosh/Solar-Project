import { Router, Request, Response } from 'express';
import { col } from '../../config/db';

const router = Router();

router.get('/metrics', async (req: Request, res: Response) => {
  try {
    const projects = await col('projects');
    const quotations = await col('quotations');
    const users = await col('users');

    const [projectAgg] = await projects.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          total_kw: { $sum: { $ifNull: ['$system_capacity_kw', 0] } },
        },
      },
    ]).toArray();
    const [quoteAgg] = await quotations.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          total_proposed: { $sum: { $ifNull: ['$gross_price', 0] } },
        },
      },
    ]).toArray();
    const totalCustomers = await users.countDocuments({
      $or: [{ role: 'Customer' }, { role: null }, { role: { $exists: false } }],
    });
    const activeProjects = await projects.countDocuments({ status: { $ne: 'COMPLETED' } });

    const totalProjects = Number(projectAgg?.total || 0);
    const activeKw = Number(projectAgg?.total_kw || 0);
    const totalQuotes = Number(quoteAgg?.total || 0);
    const grossProposed = Number(quoteAgg?.total_proposed || 0);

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
