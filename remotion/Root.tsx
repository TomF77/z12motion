import { Composition } from "remotion";
import { DynamicComposition } from "./DynamicComposition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="DynamicComposition"
        component={DynamicComposition}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          tracks: [],
          assets: [],
          width: 1080,
          height: 1920,
          fps: 30,
        }}
      />
    </>
  );
};
