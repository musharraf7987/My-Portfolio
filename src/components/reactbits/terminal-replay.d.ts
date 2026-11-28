// Loose prop types for the vendored JS component (see terminal-replay.jsx for the full prop list).
import type { ForwardRefExoticComponent, ReactNode, RefAttributes, CSSProperties } from "react";

declare const Component: ForwardRefExoticComponent<
  {
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
    [prop: string]: unknown;
  } & RefAttributes<HTMLDivElement>
>;
export default Component;
