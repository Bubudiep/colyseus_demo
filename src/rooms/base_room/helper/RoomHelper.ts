import { Room, Delayed } from "colyseus";
import { BaseRoomState } from "../schema/RoomState.js";

export class RoomHelper {
  private static disposeTimers: Map<string, Delayed> = new Map();
  static checkEmptyRoomAndScheduleDispose(
    room: Room,
    timeoutMs: number = 5 * 60 * 1000,
  ): void {
    // Ép kiểu trực tiếp nếu cần đọc players từ state
    const state = room.state as BaseRoomState;
    const hasOnlinePlayer = Array.from(state.players.values()).some(
      (p) => p.isOnline,
    );
    if (!hasOnlinePlayer) {
      console.log(
        `Room [${room.roomId}] vắng bóng người. Hẹn giờ hủy sau ${timeoutMs / 1000}s...`,
      );
      this.cancelDisposeTimer(room.roomId);
      const timer = room.clock.setTimeout(() => {
        console.log(
          `Room [${room.roomId}] quá thời gian chờ, đóng phòng dọn RAM!`,
        );
        this.disposeTimers.delete(room.roomId);
        room.disconnect();
      }, timeoutMs);
      this.disposeTimers.set(room.roomId, timer);
    }
  }
  static cancelDisposeTimer(roomId: string): void {
    const timer = this.disposeTimers.get(roomId);
    if (timer) {
      timer.clear();
      this.disposeTimers.delete(roomId);
      console.log(`Room [${roomId}]: Đã hủy đếm ngược xóa phòng!`);
    }
  }
}
