import { boundsOf, boxPoints, type GraphBox, type GraphPoint } from "./graphGeometry";
import { viewportBox, type Camera, type Viewport } from "./graphCamera";
import styles from "./Knowledge.module.css";

export function GraphMinimap({ camera, onJump, positions, viewport, world }: {
  camera: Camera; onJump: (point: GraphPoint) => void;
  positions: ReadonlyMap<string, GraphPoint>; viewport: Viewport; world: GraphBox;
}) {
  const view = viewportBox(camera, viewport);
  const bounds = boundsOf([...boxPoints(world), ...boxPoints(view)], 20);
  const width = 148, height = 96, scale = Math.min(width / bounds.width, height / bounds.height);
  const x = (width - bounds.width * scale) / 2 - bounds.x * scale;
  const y = (height - bounds.height * scale) / 2 - bounds.y * scale;
  return <button aria-label="Map overview" className={styles.graphMinimap} type="button" onClick={(event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const point = event.detail === 0 ? { x: world.x + world.width / 2, y: world.y + world.height / 2 }
      : { x: ((event.clientX - rect.left) * width / rect.width - x) / scale, y: ((event.clientY - rect.top) * height / rect.height - y) / scale };
    onJump(point);
  }}>
    <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`} width={width} height={height}>
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <rect className={styles.minimapView} {...view} vectorEffect="non-scaling-stroke" />
        {[...positions].map(([id, point]) => <circle className={styles.minimapMark} key={id} cx={point.x} cy={point.y} r={1.8 / scale} />)}
      </g>
    </svg>
  </button>;
}
