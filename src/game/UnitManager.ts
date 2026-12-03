import { PMAX, UnitState } from "./Constants";
import { GameMap } from "./GameMap";
import { Unit } from "./Unit";

export class UnitManager {
  public units: Unit[] = [];
  public map: GameMap;
  public userCol: number = 0;
  public topLeader: number = -1;
  public pnCom: number = 0;

  constructor(map: GameMap, userCol: number = 0) {
    this.map = map;
    this.userCol = userCol;

    // Create 48 Unit instances (Zero-allocation Object Pool)
    this.units = [];
    for (let i = 0; i < PMAX; i++) {
      const unit = new Unit(i);
      this.units.push(unit);
      this.map.objectLayer.addChild(unit.container);
    }
  }

  public reset(userCol: number): void {
    this.userCol = userCol;
    this.topLeader = -1;
    this.pnCom = 0;

    for (let i = 0; i < PMAX; i++) {
      this.units[i].stat = UnitState.NONE;
      this.units[i].container.visible = false;
      this.units[i].setPickup(false);
    }

    // Spawn 3 initial units for each existing faction
    for (let col = 0; col < 4; col++) {
      if (this.map.player[col].exist) {
        for (let j = 0; j < 3; j++) {
          this.addPeople(col);
        }
      }
    }
  }

  public appearPeople(pn: number, cx: number, cy: number, col: number): void {
    this.map.smap[cy][cx].pn = pn;
    this.units[pn].appear(cx, cy, col);
    this.units[pn].container.zIndex = this.map.smap[cy][cx].prio;
    this.map.player[col].peopleCnt++;
  }

  public addPeople(col: number): void {
    if (!this.map.player[col].exist) return;
    if (this.map.player[col].peopleCnt >= Math.floor(PMAX / 4)) return;

    let freeIndex = -1;
    for (let i = 0; i < PMAX; i++) {
      if (this.units[i].stat === UnitState.NONE) {
        freeIndex = i;
        break;
      }
    }
    if (freeIndex < 0) return;

    const baseX = this.map.player[col].baseX;
    const baseY = this.map.player[col].baseY;
    const freeCells: { cx: number; cy: number }[] = [];

    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const subX = baseX * 4 + j;
        const subY = baseY * 4 + i;
        if (this.map.smap[subY][subX].pn < 0) {
          freeCells.push({ cx: subX, cy: subY });
        }
      }
    }

    if (freeCells.length === 0) return;

    const r = Math.floor(Math.random() * freeCells.length);
    this.appearPeople(freeIndex, freeCells[r].cx, freeCells[r].cy, col);
  }
}
