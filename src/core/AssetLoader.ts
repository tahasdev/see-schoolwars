import { Assets, Texture } from "pixi.js";
import { SoundManager } from "./SoundManager";

export class AssetLoader {
  private static instance: AssetLoader;
  public characterTextures: Texture[] = [];
  public tileTextures: Texture[] = [];
  public isLoaded = false;

  private constructor() {}

  public static getInstance(): AssetLoader {
    if (!AssetLoader.instance) {
      AssetLoader.instance = new AssetLoader();
    }
    return AssetLoader.instance;
  }

  public async loadAll(onProgress?: (ratio: number) => void): Promise<void> {
    if (this.isLoaded) return;

    const charModules = import.meta.glob<{ default: string }>(
      "../assets/characters/*.png",
      { eager: true },
    );
    const tileModules = import.meta.glob<{ default: string }>(
      "../assets/tiles/*.png",
      { eager: true },
    );

    // 1. Load 400 character frames (1..400) in parallel
    this.characterTextures = new Array(401);
    let loadedCount = 0;
    const totalAssets = 400 + 15 + 8;

    const charPromises = Array.from({ length: 400 }, async (_, idx) => {
      const i = idx + 1;
      const path = `../assets/characters/${i}.png`;
      if (charModules[path]) {
        const tex = await Assets.load<Texture>(charModules[path].default);
        this.characterTextures[i] = tex;
      }
      loadedCount++;
      if (onProgress && loadedCount % 15 === 0) {
        onProgress(loadedCount / totalAssets);
      }
    });

    // 2. Load 15 tile frames (1..15) in parallel
    this.tileTextures = new Array(16);
    const tilePromises = Array.from({ length: 15 }, async (_, idx) => {
      const i = idx + 1;
      const path = `../assets/tiles/${i}.png`;
      if (tileModules[path]) {
        const tex = await Assets.load<Texture>(tileModules[path].default);
        this.tileTextures[i] = tex;
      }
      loadedCount++;
      if (onProgress) onProgress(loadedCount / totalAssets);
    });

    // ... UI & audio asset promises ...
    const musicPromise = SoundManager.getInstance().preloadBGM();

    await Promise.all([...charPromises, ...tilePromises, musicPromise]);

    this.isLoaded = true;
    if (onProgress) onProgress(1.0);
  }

  public getCharacterTexture(frameIndex: number): Texture {
    const clamped = Math.max(1, Math.min(400, frameIndex));
    return this.characterTextures[clamped] || Texture.EMPTY;
  }

  public getTileTexture(frameIndex: number): Texture {
    const clamped = Math.max(1, Math.min(15, frameIndex));
    return this.tileTextures[clamped] || Texture.EMPTY;
  }
}
