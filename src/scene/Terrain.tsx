// Terrain placeholder (akan diganti terrain_paddy.glb dari Blender)
export default function Terrain() {
  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[400, 400, 1, 1]} />
      <meshStandardMaterial color="#8b6b4a" roughness={1} />
    </mesh>
  )
}
