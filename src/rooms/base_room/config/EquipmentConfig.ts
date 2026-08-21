export enum Rarity {
  COMMON = "common", // Trắng
  RARE = "rare", // Xanh
  EPIC = "epic", // Tím
  LEGENDARY = "legendary", // Vàng
  MYTHIC = "mythic", // Đỏ
}
export interface ItemStats {
  id: string;
  name: string;
  type: "weapon" | "armor" | "helmet" | "ring" | "amulet" | "boots";
  hp?: number;
  mp?: number;
  damage?: number;
  defense?: number;
  critRate?: number;
}
export class EquipmentConfig {
  static readonly ITEMS: Record<string, ItemStats> = {
    // Vũ khí
    weapon_go: { id: "weapon_go", name: "Gỗ Kiếm", type: "weapon", damage: 15 },
    weapon_long_tuyen: {
      id: "weapon_long_tuyen",
      name: "Long Tuyền Kiếm",
      type: "weapon",
      damage: 50,
      critRate: 0.1,
    },
    armor_vai: {
      id: "armor_vai",
      name: "Áo Bố",
      type: "armor",
      hp: 30,
      defense: 5,
    },
    armor_huyen_vu: {
      id: "armor_huyen_vu",
      name: "Huyền Vũ Bào",
      type: "armor",
      hp: 150,
      defense: 25,
    },
    amulet_linh_thach: {
      id: "amulet_linh_thach",
      name: "Linh Thạch Bội",
      type: "amulet",
      mp: 50,
    },
  };
  static getItem(itemId: string): ItemStats | undefined {
    return this.ITEMS[itemId];
  }
  static getWeaponStatsWithLevel(itemId: string, level: number = 1) {
    const baseItem = this.getItem(itemId);
    if (!baseItem) return null;
    const multiplier = 1 + (level - 1) * 0.1; // Level 1: x1.0, Level 5: x1.4
    return {
      ...baseItem,
      damage: Math.floor((baseItem.damage || 0) * multiplier),
      critRate: (baseItem.critRate || 0) + (level - 1) * 0.01, // Mỗi cấp +1% Crit
    };
  }
}
