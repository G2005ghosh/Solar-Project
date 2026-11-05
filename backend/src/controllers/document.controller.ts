import { Request, Response } from 'express';
import { deleteById, findById, findMany, insertDoc, routeParam } from '../config/db';
import { forbidIfNotOwned, ownerScope, publicErrorMessage } from '../utils/access';
import { sanitizeHtml, stripHtml } from '../utils/sanitizeHtml';

export const getDocuments = async (req: Request, res: Response) => {
  try {
    res.json(await findMany('system_documents', ownerScope(req.user!), { sort: { created_at: -1 } }));
  } catch (error) {
    console.error('Error in getDocuments controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};

export const createDocument = async (req: Request, res: Response) => {
  try {
    const {
      title,
      category,
      size = '1.8 MB',
      doc_ref,
      issuer = 'Customer Verified Upload',
      description,
    } = req.body;

    const safeTitle = stripHtml(title).slice(0, 200);
    const safeDescription = stripHtml(description).slice(0, 2000);
    const docId = `DOC-0${Date.now().toString().slice(-4)}`;
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

    const created = await insertDoc('system_documents', docId, {
      title: safeTitle,
      category: stripHtml(category).slice(0, 80),
      size: stripHtml(size).slice(0, 32),
      date_str: dateStr,
      doc_ref: stripHtml(doc_ref || `SLX-REF-${Date.now().toString().slice(-5)}`).slice(0, 80),
      issuer: stripHtml(issuer).slice(0, 80),
      verified: true,
      description: safeDescription,
      content_html: sanitizeHtml(`<p>${safeDescription}</p>`),
      user_id: req.user!.id,
    });

    res.status(201).json(created);
  } catch (error) {
    console.error('Error in createDocument controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};

export const deleteDocument = async (req: Request, res: Response) => {
  try {
    const id = routeParam(req.params.id);
    const doc = await findById('system_documents', id);
    if (!forbidIfNotOwned(res, req.user!, doc)) return;
    await deleteById('system_documents', id);
    res.json({ success: true, message: `Document ${id} removed` });
  } catch (error) {
    console.error('Error in deleteDocument controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};
