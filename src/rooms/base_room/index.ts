import { Room, Client, CloseCode, Delayed } from "colyseus";
import { BaseRoomState } from "./schema/RoomState.js";
import { PlayerHelper } from "./helper/PlayerHelper.js";
import { RoomHelper } from "./helper/RoomHelper.js";
import { PlayerInputState } from "./schema/PlayerState.js";
import { PlayerInputHandler } from "./handle/PlayerInputHandler.js";
import { MapConfig } from "./config/MapConfig.js";

export class BaseRoom extends Room {
  maxClients = 10;
  patchRate = 1000 / 20;
  state = new BaseRoomState();
  private disposeTimer?: Delayed;
  private countdownTimer?: Delayed;
  private readonly MIN_PLAYERS_TO_START = 6;
  private readonly COUNTDOWN_TIME = 30;
  messages = {
    yourMessageType: (client: Client, message: any) => {
      console.log(client.sessionId, "sent a message:", message);
    },
  };
  private playingTimeAccumulator: number = 0;
  onCreate(options: any) {
    // 1. Tắt tự động hủy phòng khi vắng người
    this.autoDispose = false;
    this.state.mapId = options.mapId || "hoang_co_dong";
    console.log(
      `Room [${this.roomId}] - map [${options.mapId}] khởi tạo thành công!`,
    );
    console.log(this.state.mapId, MapConfig.getPlatforms(this.state.mapId));
    PlayerInputHandler.platforms = MapConfig.getPlatforms(this.state.mapId);
    this.onMessage(
      "player_input",
      (client, data: Partial<PlayerInputState>) => {
        const player = Array.from(this.state.players.values()).find(
          (p) => p.sessionId === client.sessionId,
        );
        if (player) {
          PlayerInputHandler.handleInputMessage(player, data, client.sessionId);
        }
      },
    );
    this.onMessage("getMapStastic", (client: Client, data: any) => {
      console.log(client.sessionId, " lấy map data");
      const platforms = MapConfig.getPlatforms(this.state.mapId);
      client.send("platforms", platforms);
    });
    this.onMessage("ping", (client: Client, data: any) => {
      client.send("pong");
    });
    // 2. Loop tính toán Vật lý 60 FPS
    this.setSimulationInterval((deltaTime) => {
      const dt = deltaTime / 1000;
      this.playingTimeAccumulator += dt;
      this.state.playingTime = Math.floor(this.playingTimeAccumulator);
      this.state.players.forEach((player) => {
        PlayerInputHandler.updatePhysics(player, dt);
      });
    }, 1000 / 40);
  }
  onJoin(client: Client, options: any) {
    RoomHelper.cancelDisposeTimer(this.roomId);
    const userId = client.sessionId;
    let player = this.state.players.get(userId);
    if (player) {
      PlayerHelper.rebindPlayer(player, client.sessionId);
      this.state.players.set(userId, player);
      console.log(`Player [${player.name}] quay lại phòng! [${this.roomId}]`);
    } else {
      player = PlayerHelper.createPlayer(client.sessionId, options);
      this.state.players.set(userId, player);
      if (this.state.players.size >= this.maxClients && !this.locked) {
        this.lock();
      }
      console.log(
        `Player [${player.name}]-[${userId}] gia nhập phòng! [${this.state.players.size}]`,
      );
    }
    // 3. Check xem đã đủ điều kiện đếm ngược chưa
    this.checkAndStartCountdown();
  }
  onLeave(client: Client, code: CloseCode) {
    console.log(client.sessionId, "đã thoát!", code);
    this.handlePlayerOut(client.sessionId);
  }
  onDrop(client: Client, code: number) {
    console.log(client.sessionId, "bị rớt kết nối!", code);
    this.handlePlayerOut(client.sessionId);
  }
  private handlePlayerOut(sessionId: string) {
    // Tìm player xem có đang Online không
    const player = Array.from(this.state.players.values()).find(
      (p) => p.sessionId === sessionId,
    );
    if (!player || !player.isOnline) return;
    PlayerHelper.markPlayerOffline(this.state.players, sessionId);
    // Nếu rớt/thoát làm số người online < 6 thì hủy đếm ngược ngay
    this.checkAndCancelCountdown();
    RoomHelper.checkEmptyRoomAndScheduleDispose(this);
  }
  onDispose() {
    RoomHelper.cancelDisposeTimer(this.roomId);
    console.log(`Room [${this.roomId}] đã bị hủy hoàn toàn!`);
  }
  private startGame() {
    this.state.status = "playing";
    // KHÓA PHÒNG: Không cho bất kỳ ai join mới nữa (chỉ Reconnect mới vào được)
    this.lock();
    console.log(`Room [${this.roomId}] BẮT ĐẦU TRẬN ĐẤU! Đã khóa phòng.`);
    // Bung toàn bộ người chơi ra tọa độ chiến đấu ngẫu nhiên
    PlayerHelper.spawnAllPlayersToBattle(this.state.players, this.state.mapId);
  }
  /**
   * Đếm số lượng Player đang Online
   */
  private getOnlinePlayersCount(): number {
    return Array.from(this.state.players.values()).length;
  }
  /**
   * Kích hoạt đếm ngược khi đủ 6 người online
   */
  private checkAndStartCountdown() {
    if (this.state.status !== "waiting" || this.countdownTimer) return;
    if (this.getOnlinePlayersCount() >= this.MIN_PLAYERS_TO_START) {
      console.log(
        `Đã đủ ${this.MIN_PLAYERS_TO_START} người! Bắt đầu đếm ngược 30s...`,
      );
      this.state.countdown = this.COUNTDOWN_TIME;
      this.countdownTimer = this.clock.setInterval(() => {
        this.state.countdown--;
        if (this.state.countdown <= 0) {
          this.clearCountdown();
          this.startGame();
        }
      }, 1000);
    } else {
      console.log(`Đang chờ người khác tham gia`, this.getOnlinePlayersCount());
    }
  }
  private checkAndCancelCountdown() {
    if (this.state.status === "waiting" && this.countdownTimer) {
      if (this.getOnlinePlayersCount() < this.MIN_PLAYERS_TO_START) {
        console.log(
          `Thiếu người (dưới ${this.MIN_PLAYERS_TO_START}), hủy đếm ngược!`,
        );
        this.clearCountdown();
        this.state.countdown = this.COUNTDOWN_TIME; // Reset lại 30s
      }
    }
  }
  private clearCountdown() {
    if (this.countdownTimer) {
      this.countdownTimer.clear();
      this.countdownTimer = undefined;
    }
  }
}
