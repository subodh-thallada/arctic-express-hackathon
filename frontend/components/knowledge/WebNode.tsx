import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { Route } from "lucide-react";
import { Bolt } from "@/components/shell/Sidebar";
import { WEB_LABEL, WEB_ROW, type WebNode as WebNodeData } from "./knowledgeWeb";
import styles from "./WebNode.module.css";

type WebNodeProps = Omit<HTMLAttributes<HTMLDivElement>, "style" | "className" | "children"> & {
  node: WebNodeData;
  /** From `webNodeName`, written under the circle. */
  name: string;
  /** From `webNodeDetail`: a smaller line under the name, where there is one. */
  detail?: string | null;
  /** A small mark before the detail: the model's, before its name under the minions. */
  detailMark?: string | null;
  /** A tool's logo (`markIn`), drawn inside its circle. */
  mark?: string | null;
  /** A group's or an object's symbol, its kind's icon or the one chosen in the key, drawn inside its circle. */
  symbol?: ReactNode;
  /** The colour of the tool this node is in (vendorBrand.ts), for its border when lit or chosen. */
  brand?: string;
  lit: boolean;
  dim: boolean;
  selected: boolean;
  /** Being pulled by the pointer (useWebMotion.ts). */
  held?: boolean;
};

/**
 * One round node, with its name under it.
 *
 * Positioning contract: the component places itself. Its wrapper is a 0×0 box at `left: node.x`,
 * `top: node.y`, so its origin is the circle's centre in the Map's own coordinates; the parent only
 * renders it inside a `position: relative` layer in those coordinates (the camera's transform goes on
 * that layer). The circle is drawn around the origin (radius `node.r`) and the name sits
 * `WEB_LABEL.gap` under it, centred, at most `WEB_LABEL.width` wide and two lines tall; a thing
 * listed in an open group has its name on one line beside it instead (`WEB_ROW`). Pointer
 * handlers passed in go on the wrapper, and events from the circle and name bubble to it.
 *
 * The minions show the product mark, a tool its logo, a group and a thing their kind's icon, and a
 * route the route icon, so a node says what it is before its name is read.
 */
export function WebNode({ node, name, detail = null, detailMark = null, mark = null, symbol, brand, lit, dim, selected, held = false, ...rest }: WebNodeProps) {
  const position = { left: node.x, top: node.y, ...(brand ? { "--node-brand": brand } : {}) } as CSSProperties;
  const circle: CSSProperties = { width: node.r * 2, height: node.r * 2, left: -node.r, top: -node.r };
  const label: CSSProperties = node.label === "below" ? { top: node.r + WEB_LABEL.gap, left: -WEB_LABEL.width / 2, width: WEB_LABEL.width }
    : node.label === "right" ? { top: -WEB_ROW.height / 2, left: node.r + WEB_ROW.gap, width: WEB_ROW.width, height: WEB_ROW.height }
    : { top: -WEB_ROW.height / 2, right: node.r + WEB_ROW.gap, width: WEB_ROW.width, height: WEB_ROW.height };
  const inner = Math.round(node.r * 1.1);
  const icon = Math.round(node.kind === "group" ? node.r * 0.8 : node.r * 0.95);
  return (
    <div {...rest} className={styles.node} style={position} data-kind={node.kind} data-label={node.label} data-lit={lit} data-dim={dim} data-selected={selected} data-held={held}
      data-brand={brand ? "" : undefined}
      data-expanded={node.kind === "group" ? node.expanded : undefined} data-learning={node.kind === "route" ? node.learning : undefined}>
      <span className={styles.circle} style={circle} aria-hidden>
        {node.kind === "hub" && <span className={styles.symbol} style={{ width: inner, height: inner }}><Bolt /></span>}
        {node.kind === "tool" && mark && (
          // eslint-disable-next-line @next/next/no-img-element -- the vendor mark route serves a small SVG, which the image optimiser does not take
          <img className={styles.logo} src={mark} alt="" width={inner} height={inner} draggable={false} />
        )}
        {(node.kind === "object" || node.kind === "group") && symbol && <span className={styles.symbol} style={{ width: icon, height: icon }}>{symbol}</span>}
        {node.kind === "route" && <Route className={styles.icon} size={icon} strokeWidth={1.75} />}
      </span>
      <span className={styles.name} style={label}>
        <span className={styles.chip}>{name}</span>
        {detail ? <span className={styles.detail}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a 12px public mark, too small for the image optimiser to help */}
          {detailMark ? <img className={styles.detailMark} src={detailMark} alt="" width={12} height={12} draggable={false} /> : null}
          {detail}
        </span> : null}
      </span>
    </div>
  );
}
