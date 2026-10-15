import { Request, Response } from 'express';
import { query } from '../config/db';

export const getDocuments = async (req: Request, res: Response) => {
  try {
    const result = await query('SELECT * FROM system_documents ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error: any) {
    console.error('Error in getDocuments controller:', error);
    res.status(500).json({ error: error.message });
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
      content_html
    } = req.body;

    const docId = `DOC-0${Date.now().toString().slice(-4)}`;
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    const sha256 = Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

    const insertQuery = `
      INSERT INTO system_documents (id, title, category, size, date_str, doc_ref, issuer, verified, sha256, description, content_html)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *;
    `;

    const result = await query(insertQuery, [
      docId,
      title,
      category,
      size,
      dateStr,
      doc_ref || `SLX-REF-${Date.now().toString().slice(-5)}`,
      issuer,
      true,
      sha256,
      description,
      content_html || `<p>${description}</p>`
    ]);

    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    console.error('Error in createDocument controller:', error);
    res.status(500).json({ error: error.message });
  }
};

export const deleteDocument = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await query('DELETE FROM system_documents WHERE id = $1', [id]);
    res.json({ success: true, message: `Document ${id} removed` });
  } catch (error: any) {
    console.error('Error in deleteDocument controller:', error);
    res.status(500).json({ error: error.message });
  }
};
