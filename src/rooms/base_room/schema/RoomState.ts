import { Schema, MapSchema, type } from "@colyseus/schema";
import { Player } from "./PlayerState.js";

export class BaseRoomState extends Schema {
  // Quản lý danh sách Player bằng MapSchema (Key là userId)
  @type("string") mapId: string = "tu_tien_gioi";
  @type("string") status: string = "waiting"; // "waiting" | "playing"
  @type("number") countdown: number = 30; // Đếm ngược 30s cho client đồng bộ UI
  @type("boolean") canAttack: boolean = false; // Các player có thể vả nhau
  @type("number") playingTime: number = 0;
  @type("number") startTime: number = 0;
  @type("number") waittingTime: number = 60;
  @type({ map: Player }) players = new MapSchema<Player>();
}
