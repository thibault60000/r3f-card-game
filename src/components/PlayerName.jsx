import { Billboard, Text } from "@react-three/drei";

export const PlayerName = ({
  name = "",
  fontSize = 0.4,
  color = "black",
  ...props
}) => {
  console.log("PlayerName", name, fontSize, props);
  return (
    <Billboard {...props}>
      <Text
        anchorY={"bottom"}
        outlineWidth={0.02}
        fontSize={fontSize}
        color={color}
        font="/fonts/RobotoSlab-Bold.ttf"
      >
        {name}
      </Text>
    </Billboard>
  );
};
