import { Request, Response } from 'express';
import { query } from '../config/db';

export const getTelemetry = async (req: Request, res: Response) => {
  try {
    const result = await query('SELECT * FROM inverter_telemetry ORDER BY id DESC LIMIT 1');
    if (result.rows.length === 0) {
      return res.json({
        is_hardware_connected: false,
        instant_output_kw: 0.0,
        max_capacity_kw: 5.0,
        home_load_kw: 0.0,
        export_kw: 0.0,
        array_voltage_v: 0.0,
        grid_frequency_hz: 0.0,
        internal_temp_c: 0.0,
        wifi_signal_dbm: 0,
        total_optimizers: 12,
        active_optimizers: 0,
        last_sync_time: 'Hardware Offline'
      });
    }
    res.json(result.rows[0]);
  } catch (error: any) {
    console.error('Error in getTelemetry controller:', error);
    res.status(500).json({ error: error.message });
  }
};

export const pairInverter = async (req: Request, res: Response) => {
  try {
    const {
      inverter_serial,
      inverter_model = 'Growatt Hybrid SPF 6000',
      max_capacity_kw = 5.0,
      total_optimizers = 12
    } = req.body;

    const insertQuery = `
      INSERT INTO inverter_telemetry (
        is_hardware_connected, inverter_serial, inverter_model, instant_output_kw,
        max_capacity_kw, home_load_kw, export_kw, array_voltage_v, grid_frequency_hz,
        internal_temp_c, wifi_signal_dbm, total_optimizers, active_optimizers, last_sync_time
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *;
    `;

    const result = await query(insertQuery, [
      true,
      inverter_serial.toUpperCase(),
      inverter_model,
      4.2,
      max_capacity_kw,
      2.8,
      1.4,
      382.4,
      50.02,
      41.2,
      -58,
      total_optimizers,
      total_optimizers,
      'Live IoT Sync Online'
    ]);

    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    console.error('Error in pairInverter controller:', error);
    res.status(500).json({ error: error.message });
  }
};

export const disconnectInverter = async (req: Request, res: Response) => {
  try {
    await query(`
      INSERT INTO inverter_telemetry (
        is_hardware_connected, instant_output_kw, max_capacity_kw, home_load_kw, export_kw,
        array_voltage_v, grid_frequency_hz, internal_temp_c, wifi_signal_dbm, total_optimizers, active_optimizers, last_sync_time
      )
      VALUES (FALSE, 0.0, 5.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0, 12, 0, 'Hardware Disconnected')
    `);
    res.json({ success: true, message: 'Hardware disconnected' });
  } catch (error: any) {
    console.error('Error in disconnectInverter controller:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getDailyGeneration = async (req: Request, res: Response) => {
  try {
    const projectId = req.query.projectId as string | undefined;
    let queryStr = 'SELECT * FROM daily_generation';
    const params: any[] = [];
    if (projectId) {
      queryStr += ' WHERE project_id = $1';
      params.push(projectId);
    }
    queryStr += ' ORDER BY id ASC';
    const result = await query(queryStr, params);
    res.json(result.rows);
  } catch (error: any) {
    console.error('Error in getDailyGeneration controller:', error);
    res.status(500).json({ error: error.message });
  }
};

export const recordDailyGeneration = async (req: Request, res: Response) => {
  try {
    const { project_id, day_label, date_str, kwh } = req.body;
    const result = await query(
      `INSERT INTO daily_generation (project_id, day_label, date_str, kwh)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [project_id || null, day_label, date_str, kwh]
    );
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    console.error('Error in recordDailyGeneration controller:', error);
    res.status(500).json({ error: error.message });
  }
};
