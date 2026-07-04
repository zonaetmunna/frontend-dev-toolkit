import type { ComponentType } from "react";

/** Props every tool component receives. `initialInput` is set when a tool is
 * opened from a context-menu selection (docs §5 routing). Tools that don't take
 * text simply ignore it. */
export interface ToolProps {
  initialInput?: string;
}

export type ToolComponent = ComponentType<ToolProps>;
