import { IMapDefinition } from "./IMapDefinition";
import { ClassicSchoolMap } from "./ClassicSchoolMap";
import { SpaceMap } from "./SpaceMap";

export const MAP_LIST: IMapDefinition[] = [ClassicSchoolMap, SpaceMap];

export const MAP_REGISTRY: Record<string, IMapDefinition> = {
  [ClassicSchoolMap.id]: ClassicSchoolMap,
  [SpaceMap.id]: SpaceMap,
};

export const DEFAULT_MAP_ID = ClassicSchoolMap.id;

export function getMapDefinition(mapId: string): IMapDefinition {
  return MAP_REGISTRY[mapId] || ClassicSchoolMap;
}
