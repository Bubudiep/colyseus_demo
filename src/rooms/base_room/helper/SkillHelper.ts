import { EquipmentConfig } from "../config/EquipmentConfig.js";
import { Player } from "../schema/PlayerState.js";

export interface SkillData {
  skillId: string;
  cooldown: number; // Tính bằng ms
  mpCost: number; // MP tiêu hao
  damageMultiplier: number; // % Sát thương nhân lên
}

export class SkillHelper {
  // Lưu Cooldown dạng: `${sessionId}_${actionKey}` -> Timestamp (ms)
  private static cooldowns: Map<string, number> = new Map();

  // Bảng Cấu Hình Skill / Action
  static readonly SKILL_CONFIG: Record<string, SkillData> = {
    attack: {
      skillId: "attack",
      cooldown: 300,
      mpCost: 0,
      damageMultiplier: 1.0,
    },
    dash: { skillId: "dash", cooldown: 1000, mpCost: 10, damageMultiplier: 0 },
    skill1: {
      skillId: "skill1",
      cooldown: 3000,
      mpCost: 20,
      damageMultiplier: 1.8,
    },
    skill2: {
      skillId: "skill2",
      cooldown: 5000,
      mpCost: 35,
      damageMultiplier: 2.5,
    },
    skill3: {
      skillId: "skill3",
      cooldown: 10000,
      mpCost: 50,
      damageMultiplier: 4.0,
    },
  };

  /**
   * Kiểm tra xem Action/Skill có đang bị Cooldown không
   */
  static isCoolingDown(sessionId: string, actionKey: string): boolean {
    const key = `${sessionId}_${actionKey}`;
    const lastTime = this.cooldowns.get(key) || 0;
    const now = Date.now();
    const config = this.SKILL_CONFIG[actionKey];
    const cdTime = config ? config.cooldown : 500;

    return now - lastTime < cdTime;
  }

  /**
   * Đặt thời gian hồi chiêu
   */
  static setCooldown(sessionId: string, actionKey: string): void {
    const key = `${sessionId}_${actionKey}`;
    this.cooldowns.set(key, Date.now());
  }

  /**
   * Xử lý thi triển Skill (Execute)
   */
  static executeSkill(
    room: any,
    player: Player,
    skillId: string,
    extraData?: any,
  ): boolean {
    const config = this.SKILL_CONFIG[skillId];
    if (!config) return false;

    // 1. Kiểm tra Cooldown
    if (this.isCoolingDown(player.sessionId, skillId)) {
      console.log(`[${player.name}] xả ${skillId} thất bại: Đang Cooldown!`);
      return false;
    }

    // 2. Kiểm tra & Trừ MP
    if (player.stats.mp < config.mpCost) {
      console.log(
        `[${player.name}] xả ${skillId} thất bại: Không đủ MP! (${player.stats.mp}/${config.mpCost})`,
      );
      return false;
    }

    // 3. Trừ MP & Set Cooldown ngay lập tức
    player.stats.mp -= config.mpCost;
    this.setCooldown(player.sessionId, skillId);

    // 4. Tính toán Sát thương từ Vũ Khí hiện tại (Active Slot)
    const activeSlot = player.weaponDeck.weapons[player.weaponDeck.activeIndex];
    let baseDamage = player.stats.damage;
    if (activeSlot && activeSlot.id) {
      const weaponStats = EquipmentConfig.getWeaponStatsWithLevel(
        activeSlot.id,
        activeSlot.level,
      );
      if (weaponStats) baseDamage = weaponStats.damage;
    }

    const finalSkillDamage = Math.floor(baseDamage * config.damageMultiplier);

    // 5. Broadcast hiệu ứng / Hitbox tới toàn bộ phòng để Client spawn Effect Animation
    room.broadcast("skill_executed", {
      sessionId: player.sessionId,
      skillId: skillId,
      direction: player.transform.direction,
      x: player.transform.x,
      y: player.transform.y,
      damage: finalSkillDamage,
      angle: extraData?.angle || 0,
    });

    console.log(
      `[${player.name}] xả thành công ${skillId}! Sát thương: ${finalSkillDamage}`,
    );
    return true;
  }

  /**
   * Dọn dẹp RAM khi Player rời phòng
   */
  static clearPlayerCooldowns(sessionId: string): void {
    for (const key of this.cooldowns.keys()) {
      if (key.startsWith(sessionId)) {
        this.cooldowns.delete(key);
      }
    }
  }
}
