/** Base player values for the MVP. Survivors will override these via stat modifiers later. */
export const PLAYER_BASE = {
  /** Collision radius in world units. */
  radius: 18,
  /** World units per second at full joystick deflection. */
  moveSpeed: 150,
  /** How fast velocity reaches the target (1/s). High = snappy, still smooth. */
  acceleration: 18,
  maxHp: 100,
  /** Seconds of invulnerability after taking a hit. */
  invulnerableTime: 0.5,
  /** XP crystals inside this radius fly to the player. */
  pickupRadius: 85,
  /** HP regenerated per second. */
  regen: 0,
} as const;

export const CAMERA_TUNING = {
  /** Follow rate (1/s). The camera trails the player by roughly speed / followRate units. */
  followRate: 10,
} as const;
