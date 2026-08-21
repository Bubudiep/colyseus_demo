import { MapSchema, Schema, type } from "@colyseus/schema";

export class PlayerInputState extends Schema {
  @type("boolean") left: boolean = false;
  @type("boolean") right: boolean = false;
  @type("boolean") jump: boolean = false;
  @type("boolean") dash: boolean = false;
  @type("boolean") attack: boolean = false;
  @type("boolean") skill1: boolean = false;
  @type("boolean") skill2: boolean = false;
  @type("boolean") skill3: boolean = false;
}
export class Player extends Schema {
  @type("string") id: string = "";
  @type("string") sessionId: string = "";
  @type("string") userId: string = "";
  @type("string") name: string = "";
  @type("number") teamId: number = 1;
  @type("number") selectedSpawnIndex: number = -1;
  @type("boolean") isOnline: boolean = false;
  @type("number") x: number = 0;
  @type("number") y: number = 0;
  @type("number") vx: number = 0;
  @type("number") vy: number = 0;
  @type("number") direction: number = 1; // 1: Phải, -1: Trái
  @type("boolean") isGrounded: boolean = true;
  @type(PlayerInputState) input = new PlayerInputState();
}

export class MyRoomState extends Schema {
  @type({ map: Player }) players = new MapSchema<Player>();
  @type("string") mySynchronizedProperty: string = "Hello world";
}
