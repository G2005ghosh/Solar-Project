export class SiteDesignerService {
  computeObstacleShadow(obstacle: { heightMeters: number; type: string }, sunAltitudeDeg = 45) {
    const shadowLengthMeters = obstacle.heightMeters / Math.tan((sunAltitudeDeg * Math.PI) / 180);
    return {
      obstacleType: obstacle.type,
      shadowLengthMeters: Number(shadowLengthMeters.toFixed(2)),
      setbackBufferMeters: Number((shadowLengthMeters * 1.2).toFixed(2))
    };
  }
}
export const siteDesignerService = new SiteDesignerService();
