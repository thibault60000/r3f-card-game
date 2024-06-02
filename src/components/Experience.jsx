import {
  Environment,
  GizmoHelper,
  GizmoViewport,
  OrbitControls,
} from "@react-three/drei";
import { MobileController } from "./MobileController";
import { isStreamScreen } from "playroomkit";
import { Gameboard } from "./Gameboard";

export const Experience = () => {
  return (
    <>
      <OrbitControls />
      <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
        <GizmoViewport
          axisColors={["red", "green", "blue"]}
          labelColor="black"
        />
      </GizmoHelper>
      {isStreamScreen() ? <Gameboard /> : <MobileController />}
      <Environment preset="city" background blur={2} />
    </>
  );
};
