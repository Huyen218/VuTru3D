import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor, Preload } from "@react-three/drei";
import { MathUtils, Vector3 } from "three";

import Earth from "./Earth";
import StarField from "./Stars";
import SolarSystem3D from "./SolarSystem3D";
import ScaleCompare3D, { SCALE_POSES, SCALE_LIGHT_POSITION } from "./ScaleCompare3D";
import DeepSpace3D, { DEEP_POSES, DEEP_SIDE } from "./DeepSpace3D";
import SpaceDust from "./SpaceDust";
import { particleFactor, useQuality } from "../lib/quality";
import { planets } from "../data/planets";
import { story, pageFloat, smoothstep, clamp } from "../store";
import { QualityContext } from "../lib/quality";

const N = planets.length;
const FOV = 45;
const TAN = Math.tan(MathUtils.degToRad(FOV / 2));
const UP = new Vector3(0, 1, 0);

// Khoảng cách camera so với hành tinh (theo đơn vị bán kính)
const viewDistance = (p) => p.size * (p.ring ? 7.6 : p.moon ? 7 : 5.4);
// Hành tinh lần lượt nằm bên phải / bên trái màn hình như hai trang sách
const sideOf = (i) => (i % 2 === 0 ? 1 : -1);

// Nội suy giữa các "trang" camera. Trả về t và ghi chỉ số vào out.
function blendPose(poses, u, outCam, outTgt, out, k = 1) {
  const i0 = Math.min(Math.floor(u), poses.length - 1);
  const i1 = Math.min(i0 + 1, poses.length - 1);
  const t = u - i0;
  outCam.lerpVectors(poses[i0].cam, poses[i1].cam, t);
  outTgt.lerpVectors(poses[i0].tgt, poses[i1].tgt, t);
  if (k !== 1) outCam.sub(outTgt).multiplyScalar(k).add(outTgt); // màn hình dọc hẹp: lùi camera để vật thể không bị cắt
  out.i0 = i0;
  out.i1 = i1;
  out.t = t;
}

function SceneContent({ onSelectPlanet }) {
  const earthRef = useRef(null);
  const systemRef = useRef(null);
  const systemContentRef = useRef(null);
  const sunLightRef = useRef(null);
  const starsRef = useRef(null);
  const scaleRef = useRef(null);
  const deepRef = useRef(null);
  const dirLightRef = useRef(null);
  const blueLightRef = useRef(null);
  const scaleLightRef = useRef(null);
  const planetRefs = useMemo(() => planets.map(() => ({ current: null })), []);
  const smooth = useRef({
    intro: 0, enter: 0, sEnter: 0, exit: 0, ending: 0, total: 0,
    u: 0, us: 0, ud: 0,
  });
  const idx = useMemo(() => ({ i0: 0, i1: 0, t: 0 }), []);
  const v = useMemo(
    () => ({
      p0: new Vector3(),
      p1: new Vector3(),
      p: new Vector3(),
      dir: new Vector3(),
      cam: new Vector3(),
      tgt: new Vector3(),
      ov: new Vector3(),
      pc: new Vector3(),
      pt: new Vector3(),
      axis: new Vector3(),
      vel: new Vector3(),
    }),
    []
  );
  const motion = useRef({ pos: new Vector3(), smoothVel: new Vector3(), ready: false });
  const gl = useThree((s) => s.gl);
  const tier = useQuality();

  // Kéo chuột (chỉ chuột, không chặn cuộn trên màn hình cảm ứng) để xoay góc nhìn quanh hành tinh
  useEffect(() => {
    const el = gl.domElement;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const down = (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const move = (e) => {
      if (!dragging) return;
      story.dragging = true;
      story.lookYaw += (e.clientX - lastX) * 0.005;
      story.lookPitch = clamp(story.lookPitch + (e.clientY - lastY) * 0.004, -1, 1);
      lastX = e.clientX;
      lastY = e.clientY;
      window.getSelection?.()?.removeAllRanges();
    };
    const up = () => {
      dragging = false;
      story.dragging = false;
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("blur", up);
    // Chỉ để kiểm thử: mở trang với ?debug thì xem được trạng thái cuộn tại window.__story
    if (new URLSearchParams(window.location.search).has("debug")) window.__story = story;
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("blur", up);
    };
  }, [gl]);

  useFrame((state, delta) => {
    const system = systemRef.current;
    if (!system) return;

    const { camera, size } = state;
    const dt = Math.min(delta, 0.1);
    const aspect = size.width / size.height;
    const wide = aspect >= 1.05;
    const sm = smooth.current;

    // Làm mượt giá trị cuộn để chuyển động có quán tính
    sm.intro = MathUtils.damp(sm.intro, story.intro, 6, dt);
    sm.enter = MathUtils.damp(sm.enter, story.enter, 5, dt);
    sm.sEnter = MathUtils.damp(sm.sEnter, story.sEnter, 5, dt);
    sm.exit = MathUtils.damp(sm.exit, story.exit, 5, dt);
    sm.ending = MathUtils.damp(sm.ending, story.ending, 5, dt);
    sm.total = MathUtils.damp(sm.total, story.total, 4, dt);
    sm.u = MathUtils.damp(sm.u, pageFloat(story.journey, N), 4.5, dt);
    sm.us = MathUtils.damp(sm.us, pageFloat(story.scale, SCALE_POSES.length), 4.5, dt);
    sm.ud = MathUtils.damp(sm.ud, pageFloat(story.deep, DEEP_POSES.length), 4.5, dt);

    const e = smoothstep(0, 1, sm.intro);   // Trái Đất -> Hệ Mặt Trời
    const w = smoothstep(0, 1, sm.enter);   // toàn cảnh -> bám hành tinh
    const y = smoothstep(0, 1, sm.sEnter);  // hệ Mặt Trời -> cảnh so sánh kích thước
    const x = smoothstep(0, 1, sm.exit);    // so sánh kích thước -> Deep Space
    const eB = smoothstep(0, 1, sm.ending); // Deep Space -> kết thúc

    story.timeScale = MathUtils.lerp(1, 0.14, w);
    story.ringOpacity = MathUtils.lerp(0.35, 0.06, w);
    if (!story.dragging) {
      story.lookYaw = MathUtils.damp(story.lookYaw, 0, 1.2, dt);
      story.lookPitch = MathUtils.damp(story.lookPitch, 0, 1.2, dt);
    }

    // ---- Trái Đất ở trang đầu ----
    const earth = earthRef.current;
    if (earth) {
      const sc = (wide ? 0.8 : 0.62) * (1 - e);
      earth.visible = sc > 0.01;
      earth.scale.setScalar(Math.max(sc, 0.0001));
      earth.position.set(wide ? 2.5 : 0, wide ? 0 : -2.2, 0);
    }

    // ---- Hệ Mặt Trời (thu về gần 0 rồi ẩn khi sang cảnh so sánh) ----
    const overviewScale = wide ? 0.65 : 0.42;
    let sc = MathUtils.lerp(0.001, overviewScale, e);
    sc = MathUtils.lerp(sc, 1, w);
    sc = MathUtils.lerp(sc, 0.001, smoothstep(0, 0.6, y));
    system.scale.setScalar(Math.max(sc, 0.001));
    system.position.set(wide ? -5 : 0, wide ? 0 : 3.4, 0);
    // Đã thu về gần 0 thì ẩn hẳn Mặt Trời + 8 hành tinh để GPU không phải vẽ nữa
    if (systemContentRef.current) systemContentRef.current.visible = y < 0.62;
    if (sunLightRef.current) sunLightRef.current.intensity = 5.5 * (1 - smoothstep(0.3, 0.6, y));

    // ---- Cảnh so sánh kích thước & Deep Space (chỉ hiện khi cần) ----
    const g = smoothstep(0.55, 1, y) * (1 - smoothstep(0, 0.3, x));
    if (scaleRef.current) {
      scaleRef.current.visible = g > 0.01;
      scaleRef.current.scale.setScalar(Math.max(g, 0.0001));
    }
    if (scaleLightRef.current) scaleLightRef.current.intensity = 3.5 * g;
    if (deepRef.current) deepRef.current.visible = x > 0.02;

    // ---- Camera: toàn cảnh -> hành tinh -> so sánh kích thước -> Deep Space ----
    // Toàn cảnh nhìn chếch từ trên xuống nên quỹ đạo hiện ra là các vòng elip, không bị dẹt thành một đường
    v.ov.set(0, MathUtils.lerp(0, wide ? 5.5 : 6.5, e), MathUtils.lerp(8, wide ? 24 : 30, e));
    v.tgt.set(0, 0, 0);
    let side = 1;

    if (w > 0.0005) {
      const i0 = Math.floor(sm.u);
      const i1 = Math.min(i0 + 1, N - 1);
      const t = sm.u - i0;
      const g0 = planetRefs[i0].current;
      const g1 = planetRefs[i1].current;

      if (g0 && g1) {
        g0.getWorldPosition(v.p0);
        g1.getWorldPosition(v.p1);
        v.p.lerpVectors(v.p0, v.p1, t);

        const dist = MathUtils.lerp(viewDistance(planets[i0]), viewDistance(planets[i1]), t) * sc * (wide ? 1 : 1.5);

        // Trên màn hình rộng: Mặt Trời nằm cùng phía với hành tinh (phía đối diện khối chữ)
        const sideNow = MathUtils.lerp(sideOf(i0), sideOf(i1), t);
        const angle = wide ? -0.8 * sideNow : 0.8;
        v.dir.copy(system.position).sub(v.p).setY(0).normalize().applyAxisAngle(UP, angle);
        v.dir.y = MathUtils.lerp(planets[i0].viewElevation ?? 0.3, planets[i1].viewElevation ?? 0.3, t);
        v.dir.normalize();

        // Người xem kéo chuột để nhìn quanh; thả ra thì góc nhìn từ từ trở về
        const lookW = w * (1 - y);
        if (lookW > 0.01 && (story.lookYaw || story.lookPitch)) {
          v.dir.applyAxisAngle(UP, story.lookYaw * lookW);
          v.axis.crossVectors(v.dir, UP);
          if (v.axis.lengthSq() > 1e-6) v.dir.applyAxisAngle(v.axis.normalize(), story.lookPitch * lookW);
        }

        v.cam.copy(v.p).addScaledVector(v.dir, dist);
        v.ov.lerp(v.cam, w);
        v.tgt.lerp(v.p, w);
        side = sideNow;
      }
    }

    if (y > 0.0005) {
      blendPose(SCALE_POSES, sm.us, v.pc, v.pt, idx, wide ? 1 : 1.4);
      v.ov.lerp(v.pc, y);
      v.tgt.lerp(v.pt, y);
    }

    let dSide = 1;
    if (x > 0.0005) {
      blendPose(DEEP_POSES, sm.ud, v.pc, v.pt, idx, wide ? 1 : 1.3);
      if (eB > 0.001) {
        // Màn kết thúc: lùi ra xa để lỗ đen nhỏ lại phía sau dòng chữ
        v.pc.sub(v.pt).multiplyScalar(1 + eB * 1.2).add(v.pt);
      }
      v.ov.lerp(v.pc, x);
      v.tgt.lerp(v.pt, x);
      dSide = MathUtils.lerp(DEEP_SIDE[idx.i0], DEEP_SIDE[idx.i1], idx.t);
    }

    camera.position.copy(v.ov);
    camera.lookAt(v.tgt);

    // Dịch camera để vật thể nằm lệch sang một bên / lên cao, chừa chỗ cho "trang chữ"
    const shiftP = w * (1 - y);
    const shiftD = x * (1 - eB);
    const horizontal = shiftP * side + shiftD * dSide;
    const magnitude = shiftP + shiftD;
    const lift = 0.38 * y * (1 - x) + 0.26 * eB;
    if (magnitude > 0.001 || lift > 0.001) {
      const halfH = camera.position.distanceTo(v.tgt) * TAN;
      if (wide) camera.translateX(-0.42 * horizontal * halfH * aspect);
      else camera.translateY(-0.36 * magnitude * halfH);
      camera.translateY(-lift * halfH);
    }

    // ---- Camera "thở": lắc rất nhẹ để cảnh không bao giờ đứng hình khi người xem đang đọc ----
    const focusDist = camera.position.distanceTo(v.tgt);
    const sway = 0.0035 * focusDist;
    const clock = state.clock.elapsedTime;
    camera.translateX(Math.sin(clock * 0.31) * sway);
    camera.translateY(Math.cos(clock * 0.23) * sway * 0.7);

    // ---- Vận tốc camera (đơn vị/giây) cho hiệu ứng bụi sao ----
    const mo = motion.current;
    if (mo.ready && delta < 0.25) {
      v.vel.copy(camera.position).sub(mo.pos).multiplyScalar(1 / Math.max(delta, 0.001));
      mo.smoothVel.lerp(v.vel, 1 - Math.exp(-Math.max(delta, 0.001) * 10));
    } else {
      mo.smoothVel.set(0, 0, 0);
    }
    mo.pos.copy(camera.position);
    mo.ready = true;
    story.vel.x = mo.smoothVel.x;
    story.vel.y = mo.smoothVel.y;
    story.vel.z = mo.smoothVel.z;
    story.focusDist = focusDist;

    // ---- Ánh sáng & sao ----
    if (dirLightRef.current) dirLightRef.current.intensity = MathUtils.lerp(3, 0.25, w);
    if (blueLightRef.current) blueLightRef.current.intensity = MathUtils.lerp(2, 0, w);
    if (starsRef.current) {
      starsRef.current.rotation.y = sm.total * 1.4;
      starsRef.current.rotation.x = sm.total * 0.35;
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <directionalLight ref={dirLightRef} position={[-5, 3, 5]} intensity={2} />
      <pointLight ref={blueLightRef} position={[5, 0, -5]} intensity={2} color="#347cff" />
      <pointLight ref={scaleLightRef} position={SCALE_LIGHT_POSITION} intensity={0} decay={0} color="#fff1dc" />
      <group ref={starsRef}>
        <StarField />
      </group>
      <SpaceDust factor={particleFactor(tier)} />
      <Earth earthRef={earthRef} />
      <SolarSystem3D
        systemRef={systemRef}
        contentRef={systemContentRef}
        lightRef={sunLightRef}
        planetRefs={planetRefs}
        onSelectPlanet={onSelectPlanet}
      />
      <ScaleCompare3D groupRef={scaleRef} />
      <DeepSpace3D groupRef={deepRef} />
    </>
  );
}

export default function SpaceScene({ onSelectPlanet, tier = "high", onTierChange, ready = true }) {
  const device = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  const maxDpr = Math.min(device, tier === "low" ? 1 : 1.5);
  const [dpr, setDpr] = useState(maxDpr);
  const declines = useRef(0);
  const antialias = useRef(tier !== "low"); // chỉ chọn được lúc tạo canvas

  useEffect(() => {
    setDpr((d) => Math.min(d, maxDpr));
  }, [maxDpr]);

  // Nếu FPS tụt: hạ độ phân giải; tụt lần thứ hai thì chuyển sang chế độ "low"
  const handleDecline = useCallback(() => {
    declines.current += 1;
    setDpr((d) => Math.max(0.75, d - 0.25));
    if (declines.current >= 2) onTierChange?.("low");
  }, [onTierChange]);

  return (
    <div className="space-scene" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 8], fov: FOV, far: 2000 }}
        dpr={dpr}
        gl={{ antialias: antialias.current, alpha: true, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <QualityContext.Provider value={tier}>
            <SceneContent onSelectPlanet={onSelectPlanet} />
          </QualityContext.Provider>
          {/* Biên dịch shader + đưa texture lên GPU từ đầu để lúc cuộn không bị khựng */}
          <Preload all />
        </Suspense>
        {ready && <PerformanceMonitor onDecline={handleDecline} flipflops={2} />}
      </Canvas>
    </div>
  );
}
