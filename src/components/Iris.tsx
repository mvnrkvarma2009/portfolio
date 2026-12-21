import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useState, useEffect, useMemo, useRef, type RefObject } from "react";
import { Group, MathUtils, Vector2 } from "three";
import vertexShader from "../shaders/iris.vert?raw";
import fragmentShader from "../shaders/iris.frag?raw";
import ring from "../shaders/ring.frag?raw";
export type Settings = { opening: number; spacing: number; turn: number };
type Props = {
  manual?: Settings;
  drive: RefObject<{ progress: number; pressed: boolean; paint?:()=>void }>;
  still: boolean;
  closing?: boolean;

};
const { smoothstep, damp } = MathUtils;
const face =
  "varying vec2 surface; void main(){surface=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
function Assembly({ drive, still, closing, manual }: Props) {
  const rig = useRef<Group>(null),
    core = useRef<Group>(null),
    front = useRef<Group>(null),
    rear = useRef<Group>(null),
    lens = useRef<Group>(null);
  const { gl, invalidate, setDpr } = useThree();
  const active = useRef(false),
    aim = useRef(new Vector2()),
    pointer = useRef(new Vector2());
  const params = useMemo(
    () => ({
      aperture: { value: 1 },
      sweep: { value: 1.6 },
      explode: { value: 0 },
    }),
    [],
  );
  useEffect(() => {
    const state=drive.current
    state.paint=()=>{if(active.current&&!still)invalidate()}
    const io = new IntersectionObserver(([entry]) => {
      active.current = entry.isIntersecting;
      invalidate();
    });
    io.observe(gl.domElement);
    function move(e: PointerEvent) {
      if(!active.current||still||manual||closing||e.pointerType==="touch")return
      invalidate()
      aim.current.set(
        e.clientX / innerWidth - 0.5,
        e.clientY / innerHeight - 0.5,
      );
    }
    window.addEventListener("pointermove", move);
    invalidate();
    return () => {
      delete state.paint;io.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, [gl, invalidate, still]);
  useEffect(() => {
    invalidate();
  }, [manual, invalidate]);
  const pose = useRef({
    spacing: manual?.spacing ?? 0,
    turn: manual?.turn ?? 0,
  });
  const age = useRef(0);
  const travel=useRef(drive.current.progress);
  const meter=useRef({seconds:0,frames:0,slow:0,fast:0})
  useFrame((_, dt) => {
    if (!active.current) return;
    const delta = dt > .09 ? 1/60 : Math.min(dt,.045);
    const m=meter.current
    if(dt<0.1){m.seconds+=dt;m.frames++}
    if(m.seconds>=0.65||still){
      const fps=m.frames/Math.max(.001,m.seconds)
      const dpr=gl.getPixelRatio()
      if(!still){
        m.slow=fps<36?m.slow+1:0
        m.fast=fps>56?m.fast+1:0
        if(m.slow>=2&&dpr>.76){setDpr(Math.max(.75,dpr-.25));m.slow=0}
        if(m.fast>=6&&dpr<Math.min(1.15,devicePixelRatio)){setDpr(Math.min(1.15,devicePixelRatio,dpr+.25));m.fast=0}
      }
      m.frames=m.seconds=0
    }
    age.current += delta;
    pointer.current.lerp(
      still ? aim.current.set(0, 0) : aim.current,
      1 - Math.exp(-10 * delta),
    );
    const { x, y } = pointer.current;
    const t = still ? 0 : age.current;
    // Ease mechanical motion only. Native page scrolling remains independent.
    const goal=still?0:drive.current.progress
    const remaining=goal-travel.current
    const p=travel.current=still||Math.abs(remaining)<.00035||Math.abs(remaining)>.42
      ?goal:damp(travel.current,goal,25,delta)
    const shut = smoothstep(p, 0.035, 0.28);
    const open = smoothstep(p, 0.38, 0.58);
    const lock = smoothstep(p, 0.695, 0.86);
    if (manual)
      for (const key of ["spacing", "turn"] as const)
        pose.current[key] = still
          ? manual[key]
          : damp(pose.current[key], manual[key], 12, delta);
    const split = manual
      ? pose.current.spacing / 100
      : still
        ? 0
        : closing
          ? 1 - p
          : smoothstep(p, 0.36, 0.565) * (1 - lock);
    const target = manual
      ? manual.opening / 100
      : still
        ? 1
        : drive.current.pressed
          ? 0
          : closing
            ? 0.16 + 0.72 * p
            : 1 - 0.965 * shut + 0.46 * open + 0.36 * lock;
    const aperture = (params.aperture.value = still
      ? target
      : damp(params.aperture.value, target, 32, delta));
    params.explode.value = split;
    params.sweep.value =
      1.7 + x*.43 + y*.22 + Math.sin(Math.min(t,1.25)*2.51)*.09 + p*2.2;
    const body = rig.current!;
    body.rotation.set(
      0.38 * split + y * 0.057,
      manual ? (-pose.current.turn * Math.PI) / 180 : -1.03 * split + x * 0.071,
      0.16 * split,
    );
    body.scale.setScalar(manual ? 0.91 - 0.29 * split : 1 - 0.305 * split);
    core.current!.rotation.z = aperture * 0.58 + p * 2.18;
    front.current!.rotation.z = -0.23 * aperture - p * .93;
    rear.current!.visible = split>.005 || !!manual;
    rear.current!.rotation.z = p * 1.58;
    front.current!.position.z = 0.074 + split * 0.86;
    rear.current!.position.z = -0.11 - split * 0.88;
    lens.current!.position.z = -0.075 - split * 0.48;
    lens.current!.visible = (!!manual) || (!closing && p > 0.175 && p < 0.81);
    lens.current!.scale.setScalar(
      manual
        ? 1
        : Math.min(smoothstep(p, 0.175, 0.276), 1 - smoothstep(p, 0.7, 0.81)),
    );
    const settling=manual&&Math.abs(pose.current.spacing-manual.spacing)+Math.abs(pose.current.turn-manual.turn)>.01
    if(!still&&(settling||Math.abs(p-goal)>.00001||Math.abs(aperture-target)>.001||pointer.current.distanceToSquared(aim.current)>.000003||t<1.25))invalidate()
  });
  function rim(ref: typeof front) {
    return (
      <group ref={ref}>
        <mesh>
          <ringGeometry args={[0.83, 1, 256]} />
          <shaderMaterial
            side={2}
            onUpdate={(m) => {
              m.uniforms = params;
            }}
            uniforms={params}
            vertexShader={face}
            fragmentShader={ring}
          />
        </mesh>
        {[0.834, 0.994].map((r, i) => (
          <mesh key={r} rotation-x={Math.PI / 2} position-z={-0.033}>
            <cylinderGeometry args={[r, r, 0.064, 128, 1, true]} />
            <meshBasicMaterial color={i ? "#28272a" : "#4c1210"} side={2} />
          </mesh>
        ))}
        {[0.838, 0.979, 0.998].map((r, i) => (
          <mesh key={r} position-z={-0.06}>
            <torusGeometry args={[r, 0.006, 4, 112]} />
            <meshBasicMaterial color={i === 1 ? "#ff2615" : "#878386"} />
          </mesh>
        ))}
      </group>
    );
  }
  return (
    <group ref={rig}>
      {rim(front)}
      <group ref={core}>
        <instancedMesh args={[undefined,undefined,12]} frustumCulled={false}>
          <planeGeometry args={[1,1,10,28]}/>
          <shaderMaterial uniforms={params} onUpdate={m=>{m.uniforms=params}} vertexShader={vertexShader} fragmentShader={fragmentShader} side={2}/>
        </instancedMesh>
        <mesh>
          <torusGeometry args={[0.861, 0.017, 5, 128]} />
          <meshBasicMaterial color="#ed3022" />
        </mesh>
      </group>
      <group ref={lens} visible={false}>
        <mesh>
          <circleGeometry args={[0.78, 128]} />
          <shaderMaterial
            vertexShader={face}
            fragmentShader={`varying vec2 surface;void main(){
 float d=length(surface);float a=atan(surface.y,surface.x);
 float glow=.075+.55*exp(-7.*d)+.49*exp(-abs(d-.68)*48.)+.24*exp(-abs(d-.36)*80.);
 glow+=.022*cos(d*108.)+.033*cos(a*48.);
 gl_FragColor=vec4(vec3(1.,.066,.025)*glow+vec3(.94,.52,.31)*exp(-24.*d),1.);
 }`}
          />
        </mesh>
      </group>
      {rim(rear)}
    </group>
  );
}
const hasGL = (() => {
  const gl = document.createElement("canvas").getContext("webgl2");
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return !!gl;
})();
// A lightweight shutter for browsers where hardware rendering is disabled.
function Shutter({drive,manual,closing,still}:Props){
  const ring=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const state=drive.current
    function paint(){
      if(!ring.current)return
      const t=still?0:state.progress
      const split=manual?manual.spacing/100:closing?0:smoothstep(t,.36,.56)*(1-smoothstep(t,.69,.86))
      const a=manual?manual.opening/100:closing?.76:still?1:state.pressed?0:1-.97*smoothstep(t,.035,.28)+.46*smoothstep(t,.38,.58)+.36*smoothstep(t,.695,.86)
      const style=ring.current.style
      style.setProperty("--hole",a*44+"%")
      style.setProperty("--spin",t*170+(1-a)*38+"deg")
      style.setProperty("--offset",split*42+"%")
      style.transform="perspective(950px) rotateY("+(-1*(manual?.turn??split*54))+"deg) scale("+(1-.29*split)+")"
    }
    state.paint=paint
    paint()
    return ()=>{delete state.paint}
  },[drive,manual,closing,still])
  return <div className="shutter" ref={ring} aria-hidden="true"><i/><b/><i/></div>
}
export default function Iris(props: Props) {
  const holder=useRef<HTMLDivElement>(null)
  const [mounted,mount]=useState(!props.closing)
  useEffect(()=>{
    if(!holder.current||mounted)return
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){mount(true);observer.disconnect()}
    },{rootMargin:"360px"})
    observer.observe(holder.current)
    return ()=>observer.disconnect()
  },[mounted])
  if (!hasGL)
    return <Shutter {...props}/>;
  return (
    <div ref={holder} className="mechanism" aria-hidden="true">
      {mounted&&<Canvas
        frameloop="demand"
        dpr={[1, 1.15]}
        gl={{ alpha: true, antialias: true }}
        camera={{ position: [0, 0, 3], fov: 40, near: 0.1, far: 12 }}
      >
        <Assembly {...props} />
      </Canvas>}
    </div>
  );
}
