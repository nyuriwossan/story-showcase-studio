import Konva from "konva/lib/Core";
import { Rect } from "konva/lib/shapes/Rect";
import { Transformer } from "konva/lib/shapes/Transformer";
import {
  type Pair,
  type Adapter,
  type Sink,
  pick,
  boxes,
  color,
} from "./common";
export function mount(
  host: HTMLDivElement,
  initial: Pair,
  sink: Sink,
): Adapter {
  const oldRatio = Konva.pixelRatio;
  Konva.pixelRatio = 1;
  const stage = new Konva.Stage({ container: host, width: 360, height: 640 }),
    layer = new Konva.Layer();
  stage.add(layer);
  // Keep clientWidth in stage units so Konva can invert the CSS transform.
  const fit = () => {
    stage.content.style.transform =
      "scale(" + host.getBoundingClientRect().width / 360 + ")";
  };
  const observer = new ResizeObserver(fit);
  observer.observe(host);
  fit();
  const nodes = boxes.map(
    ([width, height]) =>
      new Rect({
        width,
        height,
        offsetX: width / 2,
        offsetY: height / 2,
        fill: "rgba(0,0,0,0)",
        draggable: true,
      }),
  );
  const tr = new Transformer({
    enabledAnchors: ["bottom-right"],
    centeredScaling: true,
    keepRatio: true,
    flipEnabled: false,
    rotateAnchorOffset: 33,
    anchorSize: 20,
    anchorStyleFunc: (handle) => handle.hitStrokeWidth(32),
    anchorCornerRadius: 10,
    anchorFill: color,
    anchorStroke: color,
    borderStroke: color,
    borderStrokeWidth: 2,
    boundBoxFunc: (old, b) => (b.width < 30 || b.height < 15 ? old : b),
  });
  layer.add(...nodes, tr);
  let ids: number[] = [];
  function sync(pair: Pair) {
    nodes.forEach((n, i) => {
      const { x, y, size, turn } = pair[i];
      n.setAttrs({ x, y, scaleX: size, scaleY: size, rotation: turn });
    });
    tr.nodes(ids.map((id) => nodes[id]));
    layer.draw();
  }
  function changed() {
    sink.change(
      nodes.map((n) => ({
        x: n.x(),
        y: n.y(),
        size: n.scaleX(),
        turn: n.rotation(),
      })) as Pair,
    );
  }
  stage.on("mousedown touchstart", (e) => {
    const i = nodes.findIndex((n) => n === e.target);
    if (i < 0 && e.target !== stage) return;
    ids = pick(ids, i, sink.multiple());
    tr.nodes(ids.map((id) => nodes[id]));
    sink.selected(ids);
  });
  // Konva moves the other selected nodes during drag. Sample after that step.
  layer.on("dragmove dragend", (e) => {
    if (nodes.some((n) => n === e.target)) changed();
  });
  tr.on("transform transformend", changed);
  sync(initial);
  return {
    sync,
    destroy() {
      observer.disconnect();
      tr.detach();
      stage.destroy();
      Konva.pixelRatio = oldRatio;
    },
    bytes() {
      return [
        layer.getCanvas(),
        layer.getHitCanvas(),
        stage.bufferHitCanvas,
      ].reduce((sum, c) => sum + c.width * c.height * 4, 0);
    },
  };
}
