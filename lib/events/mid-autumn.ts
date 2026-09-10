export interface EventLevel {
  levelNumber: number;
  grid: string[];
}

export const MID_AUTUMN_LEVELS: EventLevel[] = [
  {
    levelNumber: 1,
    grid: [
      "#######",
      "#     #",
      "# @ $ #",
      "#  $  #",
      "# ..  #",
      "#######"
    ]
  },
  {
    levelNumber: 2,
    grid: [
      "#######",
      "#     #",
      "# .$. #",
      "#  $  #",
      "#  @  #",
      "#######"
    ]
  },
  {
    levelNumber: 3,
    grid: [
      "########",
      "#   .  #",
      "# #$## #",
      "#  $ @ #",
      "#   .  #",
      "########"
    ]
  },
  {
    levelNumber: 4,
    grid: [
      "#######",
      "# . . #",
      "# $$$ #",
      "#  @  #",
      "#  .  #",
      "#######"
    ]
  },
  {
    levelNumber: 5,
    grid: [
      "########",
      "#  ..  #",
      "# #$$# #",
      "# $  $ #",
      "#  @   #",
      "#  ..  #",
      "########"
    ]
  }
];
