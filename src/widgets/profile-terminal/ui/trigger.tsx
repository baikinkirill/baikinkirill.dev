import { Button, Tooltip } from "@heroui/react";
import { useLayoutEffect, useRef, useState, type Ref } from "react";
import { Keycap } from "./keycap";
import "./keycap.css";

type TriggerProps = {
  ref: Ref<HTMLButtonElement>;
  active: boolean;
  show: () => void;
};

export function Trigger({ ref, active, show }: TriggerProps) {
  const [hovering, setHovering] = useState(false);
  const hintDelay = useRef(0);

  function hideHint() {
    clearTimeout(hintDelay.current);
    setHovering(false);
  }

  useLayoutEffect(() => () => clearTimeout(hintDelay.current), []);

  return (
    <Tooltip isOpen={hovering && !active} closeDelay={0} onOpenChange={open => {
      if (!open) hideHint();
    }}>
      <Button ref={ref} type="button" className="terminal-key" variant="ghost"
        aria-label="Open terminal" aria-haspopup="dialog" aria-controls="profile-terminal"
        aria-expanded={active}
        onHoverStart={() => {
          clearTimeout(hintDelay.current);
          hintDelay.current = window.setTimeout(() => setHovering(true), 400);
        }}
        onHoverEnd={hideHint}
        onPress={() => {
          hideHint();
          show();
        }}>
        <Keycap />
      </Button>
      <Tooltip.Content placement="top" offset={4} className="hint">Open terminal</Tooltip.Content>
    </Tooltip>
  );
}
