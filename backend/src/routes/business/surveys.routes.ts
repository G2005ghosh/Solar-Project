import { Router, Request, Response } from 'express';
import { randomUUID } from 'crypto';
import { col, escapeRegex, findById, insertDoc, toPublic, updateById } from '../../config/db';
import { requireAuth } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { authLimiter } from '../../middleware/rateLimit.middleware';
import { normalizeRole } from '../../utils/access';

const router = Router();

function parseUserAgent(uaString: string = '') {
  let device = 'Desktop';
  let os = 'Windows';
  let browser = 'Chrome';

  if (/mobile/i.test(uaString)) {
    device = 'Mobile';
  } else if (/tablet|ipad/i.test(uaString)) {
    device = 'Tablet';
  }

  if (/iphone/i.test(uaString)) {
    os = 'iOS (iPhone)';
    device = 'Mobile';
  } else if (/ipad/i.test(uaString)) {
    os = 'iPadOS';
    device = 'Tablet';
  } else if (/android/i.test(uaString)) {
    os = 'Android';
  } else if (/macintosh|mac os x/i.test(uaString)) {
    os = 'macOS';
  } else if (/windows/i.test(uaString)) {
    os = 'Windows';
  } else if (/linux/i.test(uaString)) {
    os = 'Linux';
  }

  if (/edg/i.test(uaString)) {
    browser = 'Edge';
  } else if (/chrome|crios/i.test(uaString)) {
    browser = 'Chrome';
  } else if (/firefox|fxios/i.test(uaString)) {
    browser = 'Firefox';
  } else if (/safari/i.test(uaString) && !/chrome/i.test(uaString)) {
    browser = 'Safari';
  }

  return { device, os, browser };
}

router.get('/', requireAuth, requireRole('Admin', 'Business'), async (req: Request, res: Response) => {
  try {
    const users = await col('users');
    const docs = await users
      .find({ role: 'Customer', lead_status: { $exists: true, $nin: [null] } })
      .sort({ created_at: -1 })
      .toArray();
    res.json(docs.map((doc) => {
      const user = toPublic(doc);
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        city: user.city,
        state: user.state,
        created_at: user.created_at,
        lead_status: user.lead_status,
        source: user.source,
        device: user.device,
        browser: user.browser,
        os: user.os,
        ip_address: user.ip_address,
        referrer_url: user.referrer_url,
        landing_page: user.landing_page,
        survey_slot: user.survey_slot,
        survey_date: user.survey_date,
        property_type: user.property_type,
        notes: user.notes,
      };
    }));
  } catch (err) {
    res.json([]);
  }
});

router.post('/', authLimiter, async (req: Request, res: Response) => {
  try {
    // #region agent log
    fetch('http://127.0.0.1:7580/ingest/10490f35-be1e-41d5-8a72-d673d710d488',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'e5dfa1'},body:JSON.stringify({sessionId:'e5dfa1',runId:'pre-fix',hypothesisId:'C',location:'backend/src/routes/business/surveys.routes.ts:post-entry',message:'Survey POST reached handler',data:{hasName:Boolean(req.body?.name),hasEmail:Boolean(req.body?.email),authed:Boolean(req.user)},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    const {
      name, email, phone, address,
      propertyType, preferredDate, preferredTime, notes,
      referrer, landingPage, clientDevice, clientBrowser, clientOs
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const ua = req.headers['user-agent'] || '';
    const parsed = parseUserAgent(ua);
    const device = clientDevice || parsed.device;
    const browser = clientBrowser || parsed.browser;
    const os = clientOs || parsed.os;
    const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || '127.0.0.1';
    const referrerUrl = referrer || (req.headers['referer'] as string) || 'Website Direct (apnasolar.in)';
    const landing = landingPage || '/book-survey';

    const users = await col('users');
    const existing = await users.findOne({
      email: { $regex: `^${escapeRegex(String(email).trim())}$`, $options: 'i' },
    });

    let userId: string;
    const surveyFields = {
      name: String(name).trim(),
      phone: phone || null,
      address: address || null,
      lead_status: 'New inquiry',
      source: 'Website Survey Form',
      device,
      browser,
      os,
      ip_address: ipAddress,
      referrer_url: referrerUrl,
      landing_page: landing,
      survey_slot: preferredTime || null,
      survey_date: preferredDate || null,
      property_type: propertyType || 'Residential',
      notes: notes || null,
    };

    if (existing) {
      const existingRole = normalizeRole(String(existing.role || ''));
      if (existingRole === 'admin' || existingRole === 'installer' || existingRole === 'business') {
        return res.status(409).json({ error: 'This email is already registered to a staff account. Use a customer email.' });
      }
      userId = String(existing._id);
      await updateById('users', userId, {
        ...surveyFields,
        role: 'Customer',
        phone: phone || existing.phone || null,
        address: address || existing.address || null,
      });
    } else {
      userId = randomUUID();
      await insertDoc('users', userId, {
        email: String(email).trim().toLowerCase(),
        status: 'Active',
        role: 'Customer',
        ...surveyFields,
      });
    }

    const projects = await col('projects');
    let project = await projects.findOne({ user_id: userId });
    let projectId = project ? String(project._id) : null;
    if (!project) {
      projectId = `PRJ-${Math.floor(1000 + Math.random() * 9000)}`;
      await insertDoc('projects', projectId, {
        title: `${String(name).trim()} Rooftop Survey`,
        address: address || '',
        status: 'SURVEY_SCHEDULED',
        phase: 'survey',
        system_capacity_kw: 5.0,
        user_id: userId,
        assigned_user_id: null,
        assigned_to: null,
      });
    }

    const savedUser = await findById('users', userId);
    if (savedUser) delete savedUser.password;

    // #region agent log
    fetch('http://127.0.0.1:7580/ingest/10490f35-be1e-41d5-8a72-d673d710d488',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'e5dfa1'},body:JSON.stringify({sessionId:'e5dfa1',runId:'pre-fix',hypothesisId:'C',location:'backend/src/routes/business/surveys.routes.ts:post',message:'Survey booked',data:{createdNew:!existing,hasProjectId:Boolean(projectId),userIdLen:String(userId).length},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    res.status(201).json({
      success: true,
      message: 'Survey booked and lead logged to admin pipeline',
      lead: savedUser,
      projectId,
    });
  } catch (err: any) {
    console.error('Error booking survey / logging lead:', err);
    res.status(500).json({ error: 'Failed to book survey' });
  }
});

export default router;
