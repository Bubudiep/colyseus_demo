import { SkillHelper } from "../helper/SkillHelper.js";
import { Player, PlayerInputState } from "../schema/PlayerState.js";

export class PlayerInputHandler {
  // Cấu hình chỉ số Vật lý cơ bản
  public static platforms: {
    id: number;
    x: number;
    y: number;
    width: number;
    height: number;
    oneway: boolean;
  }[] = [];
  public static deadY = -500;
  public static gameStarted: boolean = false;
  private static readonly GRAVITY = -1200;
  static handleInputMessage(
    player: Player,
    inputData: Partial<PlayerInputState>,
    sessionId: string,
  ): void {
    if (!player || !player.isOnline) return;
    if (inputData.dash === true) {
      if (SkillHelper.isCoolingDown(sessionId, "dash")) {
        inputData.dash = false;
      } else {
        SkillHelper.setCooldown(sessionId, "dash");
      }
    }
    if (inputData.attack === true) {
      if (SkillHelper.isCoolingDown(sessionId, "attack")) {
        inputData.attack = false;
      } else {
        SkillHelper.setCooldown(sessionId, "attack");
      }
    }
    if (inputData.x !== undefined) player.input.x = inputData.x;
    if (inputData.y !== undefined) player.input.y = inputData.y;
    if (inputData.dash !== undefined) player.input.dash = inputData.dash;
    if (inputData.attack !== undefined) player.input.attack = inputData.attack;
    if (inputData.run !== undefined) player.input.run = inputData.run;
    if (inputData.block !== undefined) player.input.block = inputData.block;
  }

  static updatePhysics(player: Player, dt: number): void {
    if (!player || !player.isOnline) return;
    const SUB_STEPS = 3;
    const subDt = dt / SUB_STEPS;
    for (let i = 0; i < SUB_STEPS; i++) {
      this.updatePhysicsStep(player, subDt);
    }
  }
  private static updatePhysicsStep(player: Player, dt: number): void {
    const currentTime = Date.now() / 1000;
    const transform = player.transform;
    const input = player.input;
    const timestate = player.timestate;
    const stats = player.stats;
    if (transform.y < this.deadY) stats.isDead = true;
    if (stats.isDead) {
      // chết r thì ko làm gì hết
      if (stats.reboneCount) {
      }
      return;
    }
    // if (!this.gameStarted) return;
    // --- A. XỬ LÝ DI CHUYỂN NGANG (X AXIS) & CHECK VA CHẠM NGANG ---
    let moveDir = 0;
    if (input.x) moveDir = input.x;
    if (moveDir !== 0) {
      transform.direction = moveDir;
    }
    transform.vx = moveDir * stats.speed;
    // Di chuyển trục X và check va chạm tường
    transform.x += transform.vx * dt;
    let playerRect = this.getPlayerRect(
      transform.x,
      transform.y,
      stats.width,
      stats.height,
    );

    for (const plat of this.platforms) {
      if (plat.oneway) continue;
      if (this.checkCollision(playerRect, plat)) {
        if (transform.vx > 0) {
          transform.x = plat.x - stats.width / 2;
        } else if (transform.vx < 0) {
          transform.x = plat.x + plat.width + stats.width / 2;
        }
        playerRect = this.getPlayerRect(
          transform.x,
          transform.y,
          stats.width,
          stats.height,
        );
        break;
      }
    }
    // --- B. XỬ LÝ NHẢY VỚI TIMESTAMPS ---
    const canJump = input.y === 1 && transform.isGrounded;
    if (canJump) {
      if (stats.skippedPlatId !== 0) stats.skippedPlatId = 0;
      input.y = 0;
      transform.vy = stats.jumpforce;
      transform.isGrounded = false;
    }
    const candbJump = input.y === 1 && !transform.isGrounded && !stats.dbjump;
    if (candbJump) {
      if (stats.skippedPlatId !== 0) stats.skippedPlatId = 0;
      input.y = 0;
      stats.dbjump = true;
      transform.vy = (stats.jumpforce * 4) / 5;
      transform.isGrounded = false;
    }
    const reQuestDown = input.y === -1 && transform.isGrounded;
    transform.vy += Math.min(this.GRAVITY * dt, 800);
    transform.y += transform.vy * dt;
    transform.isGrounded = false;
    playerRect = this.getPlayerRect(
      transform.x,
      transform.y,
      stats.width,
      stats.height,
    );
    for (const plat of this.platforms) {
      if (this.checkCollision(playerRect, plat)) {
        // Đang rơi xuống và chạm đỉnh platform
        if (
          transform.vy < 0 &&
          transform.y - stats.height / 2 + 15 >= plat.y + plat.height
        ) {
          if (plat.oneway && reQuestDown && stats.skippedPlatId === 0) {
            stats.skippedPlatId = plat.id;
          }
          if (stats.skippedPlatId && plat.id === stats.skippedPlatId) {
            continue;
          } else {
            if (stats.skippedPlatId !== 0) stats.skippedPlatId = 0;
          }
          transform.y = plat.y + plat.height + stats.height / 2;
          transform.vy = 0;
          timestate.lasttimeGrounded = currentTime;
          stats.dbjump = false;
          transform.isGrounded = true;
        }
        // Đang nhảy lên và đập đầu vào đáy platform
        else if (transform.vy > 0 && transform.y <= plat.y + 10) {
          if (plat.oneway) continue;
          transform.y = plat.y - stats.height / 2;
          transform.vy = 0;
        }
        playerRect = this.getPlayerRect(
          transform.x,
          transform.y,
          stats.width,
          stats.height,
        );
        break;
      }
    }
    this.updatePlayerState(player);
  }

  private static getPlayerRect(
    x: number,
    y: number,
    width: number,
    height: number,
  ) {
    // Giả sử x, y là tâm của nhân vật
    return {
      x: x - width / 2,
      y: y - height / 2,
      width: width,
      height: height,
    };
  }

  private static updatePlayerState(player: Player): void {
    const transform = player.transform;
    const input = player.input;
    if (input.attack) {
      player.stats.state = "attack";
    } else if (!transform.isGrounded) {
      player.stats.state = transform.vy > 0 ? "jump" : "fall";
    } else if (transform.vx !== 0) {
      player.stats.state = "run";
    } else {
      player.stats.state = "idle";
    }
  }

  private static checkCollision(
    rect1: { x: number; y: number; width: number; height: number },
    rect2: { x: number; y: number; width: number; height: number },
  ): boolean {
    return (
      rect1.x < rect2.x + rect2.width &&
      rect1.x + rect1.width > rect2.x &&
      rect1.y < rect2.y + rect2.height &&
      rect1.y + rect1.height > rect2.y
    );
  }
}
