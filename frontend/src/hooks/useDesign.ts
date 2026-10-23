"use client";

import { useState, useCallback } from "react";
import { api } from "@/lib/api";
import { 
  calculateDailySolarOutput, 
  calculateMonthlySolarOutput, 
  calculateAnnualSolarOutput, 
  getSolarDataForState 
} from "@/config/sun-hours";
import { SubsidyRules } from "@/config/subsidy-slabs";
import { ElectricityTariffs } from "@/config/tariffs";

export interface SolarSystemCalculation {
  systemSizeKw: number;
  state: string;
  peakSunHours: number;
  dailyGenerationKwh: number;
  monthlyGenerationKwh: number;
  annualGenerationKwh: number;
  estimatedSubsidy: number;
  monthlyBillWithoutSolar: number;
  monthlyBillWithSolar: number;
  monthlySavings: number;
  annualSavings: number;
  estimatedCost: number;
  netCostAfterSubsidy: number;
  paybackPeriodYears: number;
}

export function useDesign() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Calculates comprehensive solar performance, subsidy, and financial ROI
   * using the system configuration files
   */
  const calculateSolarMetrics = useCallback((
    systemSizeKw: number,
    stateName?: string,
    monthlyUsageKwh = 400
  ): SolarSystemCalculation => {
    const solarData = getSolarDataForState(stateName);
    const dailyKwh = calculateDailySolarOutput(systemSizeKw, stateName);
    const monthlyKwh = calculateMonthlySolarOutput(systemSizeKw, stateName);
    const annualKwh = calculateAnnualSolarOutput(systemSizeKw, stateName);
    
    // Subsidy Calculation (PM Surya Ghar / State policy)
    const subsidy = SubsidyRules.calculateSubsidy(systemSizeKw);

    // Bill & Savings Calculation
    const billWithoutSolar = ElectricityTariffs.calculateMonthlyBill(monthlyUsageKwh, stateName);
    const remainingUnits = Math.max(0, monthlyUsageKwh - monthlyKwh);
    const billWithSolar = ElectricityTariffs.calculateMonthlyBill(remainingUnits, stateName);
    const monthlySavings = Math.max(0, billWithoutSolar - billWithSolar);
    const annualSavings = monthlySavings * 12;

    // Approximate EPC benchmark cost: ~₹55,000 per kW
    const estimatedCost = Math.round(systemSizeKw * 55000);
    const netCost = Math.max(0, estimatedCost - subsidy);
    const paybackYears = annualSavings > 0 ? parseFloat((netCost / annualSavings).toFixed(1)) : 0;

    return {
      systemSizeKw,
      state: solarData.state,
      peakSunHours: solarData.peakSunHours,
      dailyGenerationKwh: dailyKwh,
      monthlyGenerationKwh: monthlyKwh,
      annualGenerationKwh: annualKwh,
      estimatedSubsidy: subsidy,
      monthlyBillWithoutSolar: billWithoutSolar,
      monthlyBillWithSolar: billWithSolar,
      monthlySavings,
      annualSavings,
      estimatedCost,
      netCostAfterSubsidy: netCost,
      paybackPeriodYears: paybackYears,
    };
  }, []);

  /**
   * Submits 3D roof CAD design and bill of materials to backend workflow engine
   */
  const submitDesign = useCallback(async (
    designPayload: Record<string, unknown>, 
    calculations?: Record<string, unknown>
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.post<{ success: boolean; designId?: string; localOnly?: boolean }>("/designs/submit", {
        design: designPayload,
        calculations: calculations || {},
      }).catch(async (err) => {
        const errorMsg = err instanceof Error ? err.message : "Network error";
        console.warn("Backend design submit endpoint unreachable, saving to sessionStorage:", errorMsg);
        // Fallback for offline demo resilience
        const localDesigns = JSON.parse(sessionStorage.getItem("apnasolar_saved_designs") || "[]");
        const newRecord = {
          id: `DSG-${Date.now()}`,
          design: designPayload,
          calculations,
          createdAt: new Date().toISOString(),
        };
        localDesigns.push(newRecord);
        sessionStorage.setItem("apnasolar_saved_designs", JSON.stringify(localDesigns));
        return { success: true, designId: newRecord.id, localOnly: true };
      });

      return res;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to submit solar design";
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    isLoading,
    error,
    calculateSolarMetrics,
    submitDesign,
  };
}