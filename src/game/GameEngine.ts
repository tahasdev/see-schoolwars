import { Application, Container } from "pixi.js";
import { UnitManager } from "./UnitManager";
import { InputController } from "./InputController";
import { Minimap } from "../ui/Minimap";
import { UIManager } from "../ui/UIManager";
import { LoadingScreen } from "../ui/components/LoadingScreen";
import { StudioSplashScreen } from "../ui/screens/StudioSplashScreen";
import { SchoolWarsSplashScreen } from "../ui/screens/SchoolWarsSplashScreen";

export class GameEngine {
  public app: Application;
  public cameraContainer: Container;

  public unitManager!: UnitManager;
  public inputController!: InputController;
  public minimap!: Minimap;
  public uiManager!: UIManager;
  public loadingScreen!: LoadingScreen;
  public studioSplash!: StudioSplashScreen;
  public schoolWarsSplash!: SchoolWarsSplashScreen;

  private bgEffectContainer:
    (Container & { update?: (deltaMS: number) => void }) | null = null;
  private isGameRunning: boolean = false;
  private isPaused: boolean = false;
  private readonly fixedTimeStep = 1000 / 18; // Flash SWF ran at 18 FPS (55.5ms per tick)
  private accumulator = 0;

  constructor() {
    this.app = new Application();
    this.cameraContainer = new Container();
  }

  public async init(containerElement: HTMLElement): Promise<void> {
    // ... Pixi & scene setup ...

    // 6. Game Loop ticker with 18 FPS Fixed Timestep
    this.app.ticker.add((ticker) => {
      this.studioSplash.update(ticker.deltaMS);
      this.schoolWarsSplash.update(ticker.deltaMS);
      this.loadingScreen.update(ticker.deltaMS);

      if (this.bgEffectContainer && this.bgEffectContainer.update) {
        this.bgEffectContainer.update(ticker.deltaMS);
      }

      if (this.isGameRunning && !this.isPaused) {
        this.accumulator += ticker.deltaMS;
        let ticks = 0;
        while (this.accumulator >= this.fixedTimeStep && ticks < 5) {
          this.unitManager.update();
          this.accumulator -= this.fixedTimeStep;
          ticks++;
        }
        this.minimap.update();
        this.inputController.update(ticker.deltaMS);
        this.uiManager.updateHUDState(
          this.inputController.hasSelectedUnits,
          this.inputController.getIsSelectMode(),
          this.inputController.getControlMode() === "single-finger-button",
          this.inputController.getIsTouchDevice(),
        );
      }
      this.uiManager.update(ticker.deltaMS);
    });
  }
}
