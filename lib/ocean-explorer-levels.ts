export interface OceanFish { id: string; row: number; col: number; }
export interface OceanPort { id: string; row: number; col: number; targetLength: number; }

export interface OceanLevelConfig {
  level: number;
  size: number;
  fishes: OceanFish[];
  ports: OceanPort[];
}

export const OCEAN_LEVELS: OceanLevelConfig[] = [
  {
    level: 1,
    size: 6,
    // Màn 1: Dạy cơ chế "Uốn lượn". Cá và Cửa ở cạnh nhau nhưng targetLength = 12
    fishes: [
      { id: 'f1', row: 0, col: 0 },
      { id: 'f2', row: 2, col: 0 },
      { id: 'f3', row: 4, col: 0 }
    ],
    ports: [
      { id: 'p1', row: 1, col: 0, targetLength: 12 },
      { id: 'p2', row: 3, col: 0, targetLength: 12 },
      { id: 'p3', row: 5, col: 0, targetLength: 12 }
    ]
  },
  {
    level: 2,
    size: 6,
    // Màn 2: Đảo chiều tư duy sang hàng dọc
    fishes: [
      { id: 'f1', row: 0, col: 0 },
      { id: 'f2', row: 0, col: 2 },
      { id: 'f3', row: 0, col: 4 }
    ],
    ports: [
      { id: 'p1', row: 0, col: 1, targetLength: 12 },
      { id: 'p2', row: 0, col: 3, targetLength: 12 },
      { id: 'p3', row: 0, col: 5, targetLength: 12 }
    ]
  },
  // Các màn từ 3 đến 10 tạm thời để rỗng, chúng ta sẽ lấp đầy sau khi engine chạy mượt
  { level: 3, size: 8, fishes: [], ports: [] },
  { level: 4, size: 8, fishes: [], ports: [] },
  { level: 5, size: 8, fishes: [], ports: [] },
  { level: 6, size: 8, fishes: [], ports: [] },
  { level: 7, size: 10, fishes: [], ports: [] },
  { level: 8, size: 10, fishes: [], ports: [] },
  { level: 9, size: 10, fishes: [], ports: [] },
  { level: 10, size: 12, fishes: [], ports: [] },
];
