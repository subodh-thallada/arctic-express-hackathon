import React from "react";
import { Composition } from "remotion";
import { Pitch } from "./Pitch";
import { FPS, TOTAL } from "./timeline";

export function Root() {
  return <Composition id="Pitch" component={Pitch} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />;
}
