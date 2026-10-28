import { Router, Request, Response } from 'express';
import { query } from '../../config/db';

const router = Router();

// Helper to parse device info from User-Agent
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

router.get('/', async (req: Request, res: Response) => {
  try {
    const resDb = await query(
      `SELECT id, name, email, phone, address, city, state, created_at,
              lead_status, source, device, browser, os, ip_address, referrer_url,
              landing_page, survey_slot, survey_date, property_type, notes
       FROM users
       WHERE role = 'Customer' AND lead_status IS NOT NULL
       ORDER BY created_at DESC`
    );
    res.json(resDb.rows || []);
  } catch (err) {
    res.json([]);
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { 
      name, email, phone, address, 
      propertyType, preferredDate, preferredTime, notes,
      referrer, landingPage, clientDevice, clientBrowser, clientOs
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    // Capture User-Agent & IP from request headers if client didn't supply
    const ua = req.headers['user-agent'] || '';
    const parsed = parseUserAgent(ua);
    const device = clientDevice || parsed.device;
    const browser = clientBrowser || parsed.browser;
    const os = clientOs || parsed.os;
    const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress || '127.0.0.1';
    const referrerUrl = referrer || (req.headers['referer'] as string) || 'Website Direct (apnasolar.in)';
    const landing = landingPage || '/book-survey';

    // 1. Check if user already exists
    const existing = await query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [email.trim()]);

    let userId: string;
    if (existing.rows.length > 0) {
      userId = existing.rows[0].id;
      // Update with new survey request & device info, and ensure role is Customer
      await query(
        `UPDATE users 
         SET name = $1, phone = COALESCE($2, phone), address = COALESCE($3, address),
             role = 'Customer',
             lead_status = 'New inquiry',
             source = 'Website Survey Form',
             device = $4, browser = $5, os = $6, ip_address = $7, referrer_url = $8,
             landing_page = $9, survey_slot = $10, survey_date = $11, property_type = $12,
             notes = $13, updated_at = NOW()
         WHERE id = $14`,
        [
          name.trim(), phone || null, address || null,
          device, browser, os, ipAddress, referrerUrl,
          landing, preferredTime || null, preferredDate || null, propertyType || 'Residential',
          notes || null, userId
        ]
      );
    } else {
      // Create new customer lead in users table
      const insertRes = await query(
        `INSERT INTO users (
           email, name, phone, address, role, status, lead_status, source,
           device, browser, os, ip_address, referrer_url, landing_page,
           survey_slot, survey_date, property_type, notes, created_at, updated_at
         )
         VALUES ($1, $2, $3, $4, 'Customer', 'Active', 'New inquiry', 'Website Survey Form',
                 $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW(), NOW())
         RETURNING id`,
        [
          email.trim(), name.trim(), phone || null, address || null,
          device, browser, os, ipAddress, referrerUrl, landing,
          preferredTime || null, preferredDate || null, propertyType || 'Residential',
          notes || null
        ]
      );
      userId = insertRes.rows[0].id;
    }

    // 2. Return created lead with full tracking details
    const savedUser = await query('SELECT * FROM users WHERE id = $1', [userId]);

    res.status(201).json({
      success: true,
      message: 'Survey booked and lead logged to admin pipeline',
      lead: savedUser.rows[0]
    });
  } catch (err: any) {
    console.error('Error booking survey / logging lead:', err);
    res.status(500).json({ error: 'Failed to book survey' });
  }
});

export default router;
