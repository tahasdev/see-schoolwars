import { Container, Graphics, Text, TextStyle } from "pixi.js";

export abstract class BaseModal extends Container {
  protected backdrop: Graphics;
  protected card: Container;
  protected cardBg: Graphics;
  protected titleText: Text;

  protected modalWidth: number;
  protected modalHeight: number;
  protected isModalVisible: boolean = false;
  protected animProgress: number = 0;
  protected isClosing: boolean = false;

  constructor(title: string, width: number = 320, height: number = 360) {
    super();

    this.modalWidth = width;
    this.modalHeight = height;
    this.visible = false;

    // 1. Fullscreen dark backdrop
    this.backdrop = new Graphics();
    this.backdrop.eventMode = "static";
    this.backdrop.on("pointerdown", (e) => e.stopPropagation());
    this.addChild(this.backdrop);

    // 2. Card container
    this.card = new Container();
    this.addChild(this.card);

    this.cardBg = new Graphics();
    this.card.addChild(this.cardBg);

    // 3. Modal Title (Retro Minecraft / Flash style)
    this.titleText = new Text({
      text: title,
      style: new TextStyle({
        fontFamily: '"Segoe UI", "Trebuchet MS", sans-serif',
        fontSize: 18,
        fontWeight: "900",
        fill: 0x333333,
        letterSpacing: 1.5,
        dropShadow: {
          alpha: 0.8,
          angle: Math.PI / 4,
          blur: 0,
          color: 0xffffff,
          distance: 1,
        },
      }),
    });
    this.titleText.anchor.set(0.5, 0);
    this.titleText.position.set(0, -this.modalHeight / 2 + 18);
    this.card.addChild(this.titleText);

    this.drawCardBackground();
    this.reposition();

    window.addEventListener("resize", () => this.reposition());
  }

  protected drawCardBackground(): void {
    const hw = this.modalWidth / 2;
    const hh = this.modalHeight / 2;

    this.cardBg.clear();

    // 1. Outer Solid Black Border (3px)
    this.cardBg.rect(
      -hw - 3,
      -hh - 3,
      this.modalWidth + 6,
      this.modalHeight + 6,
    );
    this.cardBg.fill({ color: 0x000000 });

    // 2. Classic Inventory Light Gray (#c6c6c6)
    this.cardBg.rect(-hw, -hh, this.modalWidth, this.modalHeight);
    this.cardBg.fill({ color: 0xc6c6c6 });

    // 3. 3D Bevel Box Highlights
    this.cardBg.rect(-hw, -hh, this.modalWidth, 3);
    this.cardBg.fill({ color: 0xffffff });

    this.cardBg.rect(-hw, -hh, 3, this.modalHeight);
    this.cardBg.fill({ color: 0xffffff });

    this.cardBg.rect(-hw, hh - 3, this.modalWidth, 3);
    this.cardBg.fill({ color: 0x555555 });

    this.cardBg.rect(hw - 3, -hh, 3, this.modalHeight);
    this.cardBg.fill({ color: 0x555555 });

    // Separator line under title
    const sepY = -hh + 50;
    this.cardBg.rect(-hw + 16, sepY, this.modalWidth - 32, 2);
    this.cardBg.fill({ color: 0x555555 });

    this.cardBg.rect(-hw + 16, sepY + 2, this.modalWidth - 32, 1);
    this.cardBg.fill({ color: 0xffffff });
  }

  public reposition(): void {
    const sw = window.innerWidth;
    const sh = window.innerHeight;

    this.backdrop.clear();
    this.backdrop.rect(0, 0, sw, sh);
    this.backdrop.fill({ color: 0x000000, alpha: 0.65 });

    this.card.position.set(sw / 2, sh / 2);
  }

  public show(): void {
    this.visible = true;
    this.isModalVisible = true;
    this.isClosing = false;
    this.animProgress = 0;
    this.card.alpha = 0;
    this.backdrop.alpha = 0;
    this.reposition();
  }

  public hide(): void {
    this.isClosing = true;
  }

  public updateAnimation(deltaMs: number): void {
    if (!this.visible) return;

    // Fast, crisp animation (~80ms transition)
    const speed = deltaMs * 0.018;

    const sw = window.innerWidth;
    const sh = window.innerHeight;
    const fitScale = Math.min(
      1.0,
      (sw - 24) / this.modalWidth,
      (sh - 24) / this.modalHeight,
    );

    if (!this.isClosing) {
      if (this.animProgress < 1) {
        this.animProgress = Math.min(1, this.animProgress + speed);
        const p = this.animProgress;
        const scale = fitScale * (0.94 + 0.06 * (1 - Math.pow(1 - p, 3)));
        this.card.scale.set(scale);
        this.card.alpha = p;
        this.backdrop.alpha = p;
      }
    } else {
      if (this.animProgress > 0) {
        this.animProgress = Math.max(0, this.animProgress - speed * 1.8);
        this.card.scale.set(fitScale * (0.94 + 0.06 * this.animProgress));
        this.card.alpha = this.animProgress;
        this.backdrop.alpha = this.animProgress;
      } else {
        this.visible = false;
        this.isModalVisible = false;
        this.isClosing = false;
      }
    }
  }

  public getIsOpen(): boolean {
    return this.isModalVisible;
  }
}
