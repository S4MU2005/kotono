/**
 * Um áudio por vez na página inteira. Cada reprodução tem um dono (o hook que a começou), para que
 * desmontar um botão nunca corte o áudio de outro.
 */

/** ended: tocou até o fim · stopped: alguém parou ou começou outro áudio · failed: não deu para tocar. */
export type PlaybackEnd = "ended" | "stopped" | "failed";

export type Playback = {
  finish: (reason: PlaybackEnd) => void;
  /** Ainda é o áudio atual? Os eventos de um áudio já parado são ignorados. */
  active: () => boolean;
};

let current: { owner: object; finish: (reason: PlaybackEnd) => void } | null = null;

/** Para o que estiver tocando e passa a vez. `halt` interrompe este áudio; `onEnd` é chamado uma única vez. */
export function claimPlayback(owner: object, halt: () => void, onEnd?: (reason: PlaybackEnd) => void): Playback {
  current?.finish("stopped");
  const entry = {
    owner,
    finish(reason: PlaybackEnd) {
      if (current !== entry) return;
      current = null;
      if (reason !== "ended") halt();
      onEnd?.(reason);
    },
  };
  current = entry;
  return { finish: entry.finish, active: () => current === entry };
}

export function stopPlayback(owner: object) {
  if (current?.owner === owner) current.finish("stopped");
}
