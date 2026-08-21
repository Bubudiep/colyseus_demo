import { Room, Client, CloseCode } from "colyseus";
import { MyRoomState, Player, PlayerInputState } from "./schema/MyRoomState.js";
import { PlayerInputHandler } from "./my_room/handle/PlayerInputHandler.js";

export class MyRoom extends Room {
  maxClients = 4;
  state = new MyRoomState();

  messages = {
    yourMessageType: (client: Client, message: any) => {
      /**
       * Handle "yourMessageType" message.
       */
      console.log(client.sessionId, "sent a message:", message);
    },
  };

  onCreate(options: any) {
    // 1. Tắt tự động hủy phòng khi vắng người
    this.autoDispose = false;
    console.log(`Room [${this.roomId}] khởi tạo thành công!`);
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
    this.setSimulationInterval((deltaTime) => {
      const dt = deltaTime / 1000;
      this.state.players.forEach((player) => {
        PlayerInputHandler.updatePhysics(player, dt);
      });
    }, 1000 / 30); // 33.3ms
  }

  onJoin(client: Client, options: any) {
    const userId = options?.userId;
    let player = this.state.players.get(userId);
    if (player) {
      player.sessionId = client.sessionId;
      player.isOnline = true;
      console.log(player.sessionId, "đã kết nối lại");
    } else {
      const newplayer = new Player();
      newplayer.sessionId = client.sessionId;
      newplayer.userId = options?.userId || `guest`;
      newplayer.name = options.name || "Tu Tiên Giả";
      newplayer.isOnline = true;
      newplayer.x = 0;
      newplayer.y = 0;
      newplayer.vx = 0;
      newplayer.vy = 0;
      newplayer.direction = 1;
      this.state.players.set(userId, newplayer);
      console.log(newplayer.sessionId, "đã vào game");
    }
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
    const player = Array.from(this.state.players.values()).find(
      (p) => p.sessionId === sessionId,
    );
    if (!player || !player.isOnline) return;
    for (const [userId, player] of this.state.players.entries()) {
      if (player.sessionId === sessionId) {
        player.isOnline = false;
        console.log(
          `Player [${player.name}] (${userId}) đã chuyển sang Offline.`,
        );
        break;
      }
    }
  }
  onDispose() {
    console.log("room", this.roomId, "disposing...");
  }
}
