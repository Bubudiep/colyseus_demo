import { ArraySchema, Schema, type } from "@colyseus/schema";
import { Rarity } from "../config/EquipmentConfig.js";

export class WeaponItemState extends Schema {
  @type("string") id: string = "";
  @type("string") name: string = "";
  @type("string") type: string = "sword";
  @type("number") rarity: number = 0;
  @type("number") level: number = 1;
  @type("number") damage: number = 30;
  @type("number") armorPierce?: number = 0;
  @type("number") lifeSteal?: number = 0;
  @type("number") knockback?: number = 0;
  @type("string") passiveSkillId?: string = "";
}
export class PlayerWeaponDeckState extends Schema {
  @type("number") activeIndex: number = 0; // Slot đang cầm trên tay (0 -> 3)
  @type("number") maxSlots: number = 4; // Tối đa 4 slot
  @type("number") unlockedSlots: number = 2; // Mặc định chỉ mở 2 slot đầu (0, 1)
  @type(["string"]) weapons = new ArraySchema<WeaponItemState>(); // Khởi tạo sẵn 4 ô
}
// Schema của 1 Slot đồ trong rương
export class InventoryItemState extends Schema {
  @type("string") id: string = ""; // Unique ID của Item (hoặc itemId)
  @type("string") itemId: string = ""; // Mã đồ từ Config (vd: "weapon_long_tuyen")
  @type("number") slotIndex: number = 0; // Vị trí slot trong rương (0 -> 19)
  @type("number") quantity: number = 1; // Số lượng (cho item cộng dồn như Dược phẩm)
}
export class PlayerInventoryState extends Schema {
  @type("number") maxSlots: number = 12; // Tối đa toàn bộ rương là 12 slots
  @type("number") unlockedSlots: number = 6; // Mặc định chỉ mở 6 slots đầu (0 -> 5)
  @type([InventoryItemState]) items = new ArraySchema<InventoryItemState>();
}
// Sub-Schema: Quản lý các Món đồ đang trang bị (Lưu Item ID)
export class PlayerEquipmentState extends Schema {
  @type("string") armor: string = ""; // Giáp (Tăng Def, HP)
  @type("string") helmet: string = ""; // Mũ (Tăng HP, Def)
  @type("string") ring: string = ""; // Nhẫn (Tăng Crit, Damage)
  @type("string") amulet: string = ""; // Dây chuyền (Tăng MP, MP Reg)
  @type("string") boots: string = ""; // Giày (Tăng Speed)
}
// Sub-Schema: Quản lý Input phím bấm của Player
export class PlayerInputState extends Schema {
  @type("number") x: number = 0;
  @type("number") y: number = 0;
  @type("boolean") run: boolean = false;
  @type("boolean") dash: boolean = false;
  @type("boolean") attack: boolean = false;
  @type("boolean") block: boolean = false;
}
// Sub-Schema: Vị trí & Động lực học
export class PlayerTransformState extends Schema {
  @type("number") x: number = 0;
  @type("number") y: number = 0;
  @type("number") vx: number = 0;
  @type("number") vy: number = 0;
  @type("number") direction: number = 1; // 1: Phải, -1: Trái
  @type("boolean") isGrounded: boolean = false;
}

// Sub-Schema: Chỉ số & Trạng thái combat
export class PlayerStatsState extends Schema {
  @type("boolean") isDead: boolean = false;
  @type("number") hp: number = 100;
  @type("number") maxHp: number = 100;
  @type("number") mp: number = 50;
  @type("number") maxMp: number = 50;
  @type("string") state: string = "idle";
  @type("number") damage: number = 30;
  @type("number") width: number = 40;
  @type("number") height: number = 80;
  @type("number") speed: number = 250;
  @type("boolean") dbjump: boolean = false;
  @type("number") jumpforce: number = 550;
  @type("number") jumpCooldown: number = 0.1;
  @type("number") skippedPlatId: number = 0;
  @type("number") reboneCount: number = 1;
}

export class PlayerLastTimeState extends Schema {
  @type("number") lasttimeGrounded: number = 0;
  @type("number") nextTimeRebone: number = 0;
}
// Schema chính của Player
export class Player extends Schema {
  @type("string") id: string = "";
  @type("string") sessionId: string = "";
  @type("string") userId: string = "";
  @type("string") name: string = "";
  @type("number") teamId: number = 1;
  @type("number") selectedSpawnIndex: number = -1;
  @type("boolean") isOnline: boolean = false;
  @type("number") loadingMap: number = 0;

  // Ghép các Sub-Schema vào
  @type(PlayerLastTimeState) timestate = new PlayerLastTimeState();
  @type(PlayerInputState) input = new PlayerInputState();
  @type(PlayerTransformState) transform = new PlayerTransformState();
  @type(PlayerStatsState) stats = new PlayerStatsState();
  @type(PlayerInventoryState) inventory = new PlayerInventoryState();
  @type(PlayerWeaponDeckState) weaponDeck = new PlayerWeaponDeckState();
}
