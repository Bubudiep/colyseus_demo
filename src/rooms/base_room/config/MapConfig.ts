export interface SpawnPoint {
  x: number;
  y: number;
}
export interface PlatformData {
  id: number;
  x: number; // Tọa độ góc trái
  y: number; // Tọa độ đáy bệ
  width: number; // Chiều rộng
  height: number; // Chiều cao
  oneway: boolean;
}
export interface MapData {
  id: string;
  name: string;
  deadY: number;
  lobbySpawn: SpawnPoint;
  spawnPoints: SpawnPoint[];
  platforms: PlatformData[];
}

export class MapConfig {
  // Danh sách các Map trong game
  static readonly MAPS: Record<string, MapData> = {
    tu_tien_gioi: {
      lobbySpawn: { x: 0, y: 0 },
      id: "tu_tien_gioi",
      name: "Tụ Tiên Giới",
      deadY: -500,
      spawnPoints: [
        { x: 100, y: 200 },
        { x: 300, y: 200 },
        { x: 500, y: 200 },
        { x: 700, y: 200 },
      ],
      platforms: [
        { id: 1, x: -1000, y: 0, width: 4000, height: 50, oneway: false }, // Mặt đất chính
        { id: 2, x: 200, y: 150, width: 300, height: 25, oneway: true }, // Bệ tu luyện 1
        { id: 3, x: 600, y: 300, width: 250, height: 25, oneway: true }, // Bệ tu luyện 2
        { id: 4, x: -400, y: 100, width: 40, height: 200, oneway: true }, // Cục vách đá cản đường
      ],
    },
    hoang_co_dong: {
      lobbySpawn: { x: 0, y: 0 },
      id: "hoang_co_dong",
      name: "Hoang Cổ Động",
      deadY: -500,
      spawnPoints: [
        { x: 150, y: 500 },
        { x: 0, y: 500 },
        { x: -100, y: 500 },
      ],
      platforms: [
        { id: 1, x: -500, y: -170, width: 1000, height: 100, oneway: false }, // Đáy hang
        { id: 2, x: -300, y: -50, width: 600, height: 50, oneway: true },
        { id: 3, x: -700, y: 160, width: 350, height: 5, oneway: true }, // Mỏm đá ngầm 1
        { id: 4, x: 350, y: 160, width: 350, height: 5, oneway: true }, // Mỏm đá ngầm 2
        { id: 5, x: 500, y: 320, width: 300, height: 5, oneway: true }, // Mỏm đá ngầm 2
        { id: 6, x: -800, y: 320, width: 300, height: 5, oneway: true }, // Mỏm đá ngầm 2
        { id: 7, x: -100, y: 520, width: 200, height: 8, oneway: true },
        { id: 7, x: -350, y: 450, width: 80, height: 8, oneway: true },
        { id: 7, x: 270, y: 450, width: 80, height: 8, oneway: true },
      ],
    },
  };
  static getLobbySpawn(mapId: string = "tu_tien_gioi"): SpawnPoint {
    const map = this.MAPS[mapId] || this.MAPS["tu_tien_gioi"];
    return map.lobbySpawn;
  }
  static getRandomSpawnPoint(mapId: string = "tu_tien_gioi"): SpawnPoint {
    const map = this.MAPS[mapId] || this.MAPS["tu_tien_gioi"];
    const randomIndex = Math.floor(Math.random() * map.spawnPoints.length);
    return map.spawnPoints[randomIndex];
  }
  static getSpawnPointByIndex(
    mapId: string,
    teamId: number,
    index: number,
  ): SpawnPoint {
    const map = this.MAPS[mapId] || this.MAPS["tu_tien_gioi"];
    const spawns = map.spawnPoints;
    return spawns[index] || spawns[0];
  }
  static getPlatforms(mapId: string = "tu_tien_gioi"): PlatformData[] {
    const map = this.MAPS[mapId] || this.MAPS["tu_tien_gioi"];
    return map.platforms || [];
  }
}
