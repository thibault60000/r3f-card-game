import { Canvas } from "@react-three/fiber";
import { Experience } from "./components/Experience";
import { Leva } from "leva";
import { isHost, isStreamScreen } from "playroomkit";
import { Interface } from "./components/Interface";
import { MotionConfig } from "framer-motion";

const DEBUG = false;

function App() {
  return (
    <>
      <Leva hidden={!DEBUG || !isHost()} />
      <Canvas
        shadows
        camera={{
          position: isStreamScreen() ? [10, 9, 10] : [0, 4, 12],
          fov: 30,
        }}
      >
        <color attach="background" args={["#ececec"]} />
        <MotionConfig
          transition={{
            type: "spring",
            mass: 5,
            stiffness: 500,
            damping: 100,
            restDelt: 0.0001,
          }}
        />
        <Experience />
      </Canvas>
      <Interface />
    </>
  );
}

export default App;
