import { Player, PlayerInputState } from "../../schema/MyRoomState.js";

export class PlayerInputHandler {
  // Cấu hình chỉ số Vật lý cơ bản
  private static readonly MOVE_SPEED = 250;
  private static readonly JUMP_FORCE = 550;
  private static readonly GRAVITY = -1200;
  private static readonly GROUND_Y = 0; // Giả lập mặt đất (nếu chưa dùng Body Vật lý)
  static handleInputMessage(
    player: Player,
    inputData: Partial<PlayerInputState>,
    sessionId: string,
  ): void {
    if (!player || !player.isOnline) return;
    if (inputData.left !== undefined) player.input.left = inputData.left;
    if (inputData.right !== undefined) player.input.right = inputData.right;
    if (inputData.jump !== undefined) player.input.jump = inputData.jump;
    if (inputData.dash !== undefined) player.input.dash = inputData.dash;
    if (inputData.attack !== undefined) player.input.attack = inputData.attack;
  }
  static updatePhysics(player: Player, dt: number): void {
    if (!player || !player.isOnline) return;
    const input = player.input;
    // --- A. XỬ LÝ DI CHUYỂN NGANG (LEFT / RIGHT) ---
    let moveDir = 0;
    if (input.left) moveDir -= 1;
    if (input.right) moveDir += 1;
    // Cập nhật hướng quay mặt (1: Phải, -1: Trái)
    if (moveDir !== 0) {
      player.direction = moveDir;
      console.log(`Player ${player.sessionId} đang di chuyển`, {
        ...player,
      });
    }
    player.vx = moveDir * this.MOVE_SPEED;
    player.x += player.vx * dt;
    // --- B. XỬ LÝ NHẢY (JUMP) ---
    if (input.jump && player.isGrounded) {
      player.vy = this.JUMP_FORCE;
      player.isGrounded = false;
    }
    // --- C. ÁP DỤNG TRỌNG LỰC & MẶT ĐẤT ---
    if (!player.isGrounded) {
      player.vy += this.GRAVITY * dt;
      player.y += player.vy * dt;
      // Check va chạm mặt đất (Ví dụ đơn giản)
      if (player.y <= this.GROUND_Y) {
        player.y = this.GROUND_Y;
        player.vy = 0;
        player.isGrounded = true;
      }
    }
  }
}
