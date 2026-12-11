import { AdditiveBlending } from "three";

const vertexShader = /* glsl */ `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Vầng sáng mềm chỉ ở rìa hành tinh (mạnh ở mép, mờ dần vào trong)
const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  varying vec3 vNormal;
  void main() {
    float rim = pow(max(0.0, 0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.6);
    gl_FragColor = vec4(uColor, 1.0) * rim * uStrength;
  }
`;

const uniforms = (color, strength) => ({
  uColor: { value: color },
  uStrength: { value: strength },
});

// Đặt bên trong nhóm của hành tinh; `radius` là bán kính hành tinh
export default function Atmosphere({ radius, color = [0.3, 0.6, 1.0], strength = 0.85 }) {
  return (
    <mesh scale={1.1}>
      <sphereGeometry args={[radius, 64, 64]} />
      <shaderMaterial
        uniforms={uniforms(color, strength)}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        side={1}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}
