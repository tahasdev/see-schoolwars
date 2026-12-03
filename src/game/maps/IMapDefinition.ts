import { Container, Graphics } from "pixi.js";

export interface IMapDefinition {
  id: string;
  name: string;
  subtitle: string;
  badgeText: string;
  description: string;
  accentColor: number;
  backgroundColor: number;
  groundFloorColor: number;
  groundEdgeColor: number;
  groundBorderColor: number;
  features: string[];
  bgmUrl?: string;
  drawCustomGround?: (graphics: Graphics) => void;
  createBackgroundEffect?: () =>
    (Container & { update?: (deltaMS: number) => void }) | null;
}
