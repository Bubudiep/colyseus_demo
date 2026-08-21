import { MapSchema } from "@colyseus/schema";
import { Player } from "../schema/PlayerState.js";
import { MapConfig } from "../config/MapConfig.js";

export class PlayerHelper {
  /**
   * Khởi tạo một Player mới với các thông số ban đầu
   */
  static createPlayer(sessionId: string, options: any): Player {
    const player = new Player();
    // 1. Thông tin định danh
    player.sessionId = sessionId;
    player.userId = options.userId || `guest_${sessionId.substring(0, 4)}`;
    player.name = options.name || "Tu Tiên Giả";
    player.isOnline = true;
    // 2. Vị trí Spawn (Ví dụ: random nhẹ quanh điểm xuất phát để tránh đè lên nhau)
    const lobbySpawn = MapConfig.getRandomSpawnPoint(options?.mapId);
    player.transform.x = lobbySpawn.x;
    player.transform.y = lobbySpawn.y;
    player.transform.vx = 0;
    player.transform.vy = 0;
    // 3. Chỉ số sinh tồn & Trạng thái
    player.stats.hp = options.hp || 100;
    player.stats.maxHp = options.maxHp || 100;
    player.stats.state = "idle";
    player.transform.direction = 1; // 1: Phải, -1: Trái
    return player;
  }
  static selectSpawnPoint(
    player: Player,
    spawnIndex: number,
    mapId: string,
  ): boolean {
    const map = MapConfig.MAPS[mapId] || MapConfig.MAPS["tu_tien_gioi"];
    const maxSpawns = map.spawnPoints.length;
    if (spawnIndex >= 0 && spawnIndex < maxSpawns) {
      player.selectedSpawnIndex = spawnIndex;
      console.log(
        `Player [${player.name}] đã chọn điểm Spawn #${spawnIndex} (Team ${player.teamId})`,
      );
      return true;
    }
    return false;
  }

  static spawnAllPlayersToBattle(
    players: MapSchema<Player>,
    mapId: string,
  ): void {
    players.forEach((player) => {
      let spawnPoint;
      if (player.selectedSpawnIndex !== -1) {
        spawnPoint = MapConfig.getSpawnPointByIndex(
          mapId,
          player.teamId,
          player.selectedSpawnIndex,
        );
      } else {
        spawnPoint = MapConfig.getRandomSpawnPoint(mapId);
      }
      player.transform.x = spawnPoint.x;
      player.transform.y = spawnPoint.y;
    });
  }
  static rebindPlayer(player: Player, newSessionId: string): void {
    player.sessionId = newSessionId;
    player.isOnline = true;
  }
  static markPlayerOffline(
    players: MapSchema<Player>,
    sessionId: string,
  ): void {
    for (const [userId, player] of players.entries()) {
      if (player.sessionId === sessionId) {
        player.isOnline = false;
        console.log(
          `Player [${player.name}] (${userId}) đã chuyển sang Offline.`,
        );
        break;
      }
    }
  }
}
