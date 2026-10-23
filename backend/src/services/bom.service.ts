export interface BomItem {
  category: string;
  item: string;
  brand: string;
  qty: number;
  unitPrice: number;
  totalPrice: number;
}

export class BomService {
  generateBOM(kwp: number): { items: BomItem[]; totalCost: number } {
    const panelsCount = Math.ceil((kwp * 1000) / 540);
    const panelRate = 12500;
    const inverterRate = kwp > 10 ? 95000 : 48000;
    const rackingPerPanel = 1800;
    const cablingCost = 15000;

    const items: BomItem[] = [
      {
        category: 'Solar PV Modules',
        item: '540W Mono PERC Bifacial Modules',
        brand: 'Waaree / Adani Solar',
        qty: panelsCount,
        unitPrice: panelRate,
        totalPrice: panelsCount * panelRate
      },
      {
        category: 'Grid-Tied Inverter',
        item: `${kwp} kW Hybrid Three-Phase Inverter`,
        brand: 'SolarEdge / Sungrow',
        qty: 1,
        unitPrice: inverterRate,
        totalPrice: inverterRate
      },
      {
        category: 'Mounting Structure',
        item: 'Anodized Aluminum Elevated Structure (1.5m clearance)',
        brand: 'ApnaSolar HeavyDuty',
        qty: panelsCount,
        unitPrice: rackingPerPanel,
        totalPrice: panelsCount * rackingPerPanel
      },
      {
        category: 'Electrical BoS & Switchgear',
        item: 'ACDB/DCDB, 4 sq mm DC UV Cable, Lightning Arrester',
        brand: 'Schneider / Polycab',
        qty: 1,
        unitPrice: cablingCost,
        totalPrice: cablingCost
      }
    ];

    const totalCost = items.reduce((acc, i) => acc + i.totalPrice, 0);
    return { items, totalCost };
  }
}
export const bomService = new BomService();
