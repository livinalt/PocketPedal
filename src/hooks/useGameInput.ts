"use client";

import { useCallback, useEffect, useRef } from "react";
import type { GameInput } from "@/types/game";

const EMPTY: GameInput = {
  accelerate: false,
  brake: false,
  left: false,
  right: false,
  jump: false
};

type Action = keyof GameInput;

export function useGameInput() {
  const input = useRef<GameInput>({ ...EMPTY });

  const setAction = useCallback((action: Action, pressed: boolean) => {
    input.current[action] = pressed;
  }, []);

  const clear = useCallback(() => {
    input.current = { ...EMPTY };
  }, []);

  useEffect(() => {
    const keyMap: Record<string, Action> = {
      w: "accelerate", arrowup: "accelerate",
      s: "brake", arrowdown: "brake",
      a: "left", arrowleft: "left",
      d: "right", arrowright: "right",
      " ": "jump"
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const action = keyMap[event.key.toLowerCase()];
      if (action) {
        event.preventDefault();
        input.current[action] = true;
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      const action = keyMap[event.key.toLowerCase()];
      if (action) {
        event.preventDefault();
        input.current[action] = false;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clear);
    };
  }, [clear]);

  return { input, setAction, clear };
}
