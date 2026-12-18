type Listener<T> = (payload: T) => void;

/**
 * Small typed synchronous event bus. Systems emit facts ("enemyKilled");
 * stats, drops and later missions/achievements subscribe without coupling.
 */
export class EventBus<Events extends object> {
  private readonly listeners: { [K in keyof Events]?: Array<Listener<Events[K]>> } = {};

  on<K extends keyof Events>(type: K, listener: Listener<Events[K]>): () => void {
    const list = (this.listeners[type] ??= []);
    list.push(listener);
    return () => {
      const i = list.indexOf(listener);
      if (i >= 0) list.splice(i, 1);
    };
  }

  emit<K extends keyof Events>(type: K, payload: Events[K]): void {
    const list = this.listeners[type];
    if (!list) return;
    for (let i = 0; i < list.length; i++) (list[i] as Listener<Events[K]>)(payload);
  }
}
