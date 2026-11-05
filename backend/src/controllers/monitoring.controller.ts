import { randomUUID } from 'crypto';
import { Request, Response } from 'express';
import { findMany, insertDoc } from '../config/db';
import { ownerScope, publicErrorMessage } from '../utils/access';

const offlineTelemetry = {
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
};

export const getTelemetry = async (req: Request, res: Response) => {
  try {
    const rows = await findMany('inverter_telemetry', ownerScope(req.user!), { sort: { created_at: -1 }, limit: 1 });
    res.json(rows[0] || offlineTelemetry);
  } catch (error) {
    console.error('Error in getTelemetry controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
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

    const created = await insertDoc('inverter_telemetry', randomUUID(), {
      is_hardware_connected: true,
      inverter_serial: String(inverter_serial || '').toUpperCase().slice(0, 64),
      inverter_model,
      instant_output_kw: 4.2,
      max_capacity_kw,
      home_load_kw: 2.8,
      export_kw: 1.4,
      array_voltage_v: 382.4,
      grid_frequency_hz: 50.02,
      internal_temp_c: 41.2,
      wifi_signal_dbm: -58,
      total_optimizers,
      active_optimizers: total_optimizers,
      last_sync_time: 'Live IoT Sync Online',
      user_id: req.user!.id,
    });

    res.status(201).json(created);
  } catch (error) {
    console.error('Error in pairInverter controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};

export const disconnectInverter = async (req: Request, res: Response) => {
  try {
    await insertDoc('inverter_telemetry', randomUUID(), {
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
      last_sync_time: 'Hardware Disconnected',
      user_id: req.user!.id,
    });
    res.json({ success: true, message: 'Hardware disconnected' });
  } catch (error) {
    console.error('Error in disconnectInverter controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};

export const getDailyGeneration = async (req: Request, res: Response) => {
  try {
    const projectId = req.query.projectId as string | undefined;
    const filter = {
      ...ownerScope(req.user!),
      ...(projectId ? { project_id: projectId } : {}),
    };
    const rows = await findMany('daily_generation', filter, { sort: { created_at: 1 } });
    res.json(rows);
  } catch (error) {
    console.error('Error in getDailyGeneration controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};

export const recordDailyGeneration = async (req: Request, res: Response) => {
  try {
    const { project_id, day_label, date_str, kwh } = req.body;
    const created = await insertDoc('daily_generation', randomUUID(), {
      project_id: project_id || null,
      day_label,
      date_str,
      kwh,
      user_id: req.user!.id,
    });
    res.status(201).json(created);
  } catch (error) {
    console.error('Error in recordDailyGeneration controller:', error);
    res.status(500).json({ error: publicErrorMessage(error) });
  }
};
