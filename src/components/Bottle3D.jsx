import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoundedBox, Environment, Lightformer, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'

function useLabel() {
  const [tex, setTex] = useState(null)
  useEffect(() => {
    let live = true
    Promise.all([document.fonts.load('500 100px "Cormorant Garamond"'), document.fonts.load('400 40px "Cormorant Garamond"')]).finally(() => {
      if (!live) return
      const c = document.createElement('canvas'); c.width = 860; c.height = 668
      const g = c.getContext('2d'); g.strokeStyle = '#d6a64c'; g.lineWidth = 7; g.strokeRect(6, 6, 848, 656)
      g.fillStyle = '#e8d3a0'; g.textAlign = 'center'; g.letterSpacing = '12px'
      g.font = '500 138px "Cormorant Garamond"'; g.fillText('ÉCLIPSE', 436, 290)
      g.font = '500 58px "Cormorant Garamond"'; g.fillText('ECLIPSE NOIR', 436, 420)
      g.font = '500 40px "Cormorant Garamond"'; g.fillText('EAU DE PARFUM', 436, 525)
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; setTex(t)
    })
    return () => { live = false }
  }, [])
  return tex
}

/* Golden liquid whose surface sloshes with the bottle's rotation. */
function Liquid({ tilt }) {
  const mat = useRef()
  const uniforms = useMemo(() => ({ t: { value: 0 }, slope: { value: 0 } }), [])
  useFrame(({ clock }) => { uniforms.t.value = clock.elapsedTime; uniforms.slope.value = THREE.MathUtils.lerp(uniforms.slope.value, tilt.current, 0.05) })
  return (
    <mesh position={[0, -0.02, 0]}>
      <boxGeometry args={[1.16, 1.4, 0.48, 40, 40, 8]} />
      <shaderMaterial ref={mat} uniforms={uniforms} transparent depthWrite={false}
        vertexShader={`varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`}
        fragmentShader={`uniform float t; uniform float slope; varying vec3 p;
          void main(){
            float level = .3 + sin(p.x*5.+t*1.7)*.025 + sin(p.x*9.-t*2.3+p.z*6.)*.012 + p.x*slope;
            if (p.y > level) discard;
            float depth = smoothstep(-.7, level, p.y);
            vec3 c = mix(vec3(.22,.07,.01), vec3(.86,.52,.13), depth);
            c += .12*sin(p.x*7.+p.y*9.+t)*sin(p.y*5.-t*.8);
            c += vec3(1.,.82,.45)*smoothstep(.03,.0,level-p.y);
            gl_FragColor = vec4(c, .82);
          }`} />
    </mesh>
  )
}

const gold = { color: '#d6a64c', metalness: 1, roughness: 0.22 }

function Bottle({ progress }) {
  const g = useRef(), tilt = useRef(0), drag = useRef({ on: false, x: 0, extra: 0 })
  const label = useLabel()
  const el = useThree((s) => s.gl.domElement)
  const pointer = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const move = (e) => {
      pointer.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 }
      if (drag.current.on) { drag.current.extra += (e.clientX - drag.current.x) * 0.01; drag.current.x = e.clientX }
    }
    const down = (e) => { drag.current.on = true; drag.current.x = e.clientX }
    const up = () => { drag.current.on = false }
    addEventListener('pointermove', move); el.addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up)
    return () => { removeEventListener('pointermove', move); el.removeEventListener('pointerdown', down); removeEventListener('pointerup', up); removeEventListener('pointercancel', up) }
  }, [el])
  useFrame(({ clock }) => {
    const base = progress ? progress.current * Math.PI * 2 : Math.sin(clock.elapsedTime * 0.35) * 0.28
    const target = base + pointer.current.x * 0.45 + drag.current.extra
    const before = g.current.rotation.y
    g.current.rotation.y = THREE.MathUtils.lerp(before, target, 0.07)
    g.current.rotation.x = THREE.MathUtils.lerp(g.current.rotation.x, pointer.current.y * 0.09, 0.05)
    tilt.current = THREE.MathUtils.clamp((g.current.rotation.y - before) * 4, -0.18, 0.18)
  })
  return (
    <group ref={g}>
      <group position={[0, -0.28, 0]}>
        <Liquid tilt={tilt} />
        <RoundedBox args={[1.3, 1.6, 0.62]} radius={0.09} smoothness={6} renderOrder={2}>
          <meshPhysicalMaterial color="#2a2012" transparent opacity={0.3} roughness={0.03} clearcoat={1} envMapIntensity={2.4} depthWrite={false} />
        </RoundedBox>
        <RoundedBox args={[1.24, 0.12, 0.56]} radius={0.05} position={[0, -0.73, 0]}>
          <meshPhysicalMaterial color="#0b0906" roughness={0.05} clearcoat={1} />
        </RoundedBox>
        {label && [0, Math.PI].map((r) => (
          <group key={r} rotation={[0, r, 0]}>
            <mesh position={[0, 0.06, 0.315]} renderOrder={3}><planeGeometry args={[0.86, 0.668]} /><meshBasicMaterial map={label} transparent toneMapped={false} /></mesh>
          </group>
        ))}
        <mesh position={[0, 0.85, 0]}><cylinderGeometry args={[0.27, 0.27, 0.1, 64]} /><meshStandardMaterial {...gold} /></mesh>
        <mesh position={[0, 0.99, 0]}><cylinderGeometry args={[0.23, 0.23, 0.18, 72]} /><meshStandardMaterial {...gold} roughness={0.35} flatShading /></mesh>
        <mesh position={[0, 1.11, 0]}><cylinderGeometry args={[0.19, 0.19, 0.08, 48]} /><meshStandardMaterial {...gold} /></mesh>
        <RoundedBox args={[0.73, 0.03, 0.47]} radius={0.01} position={[0, 1.165, 0]}><meshStandardMaterial {...gold} /></RoundedBox>
        <RoundedBox args={[0.72, 0.34, 0.46]} radius={0.07} smoothness={1} position={[0, 1.35, 0]}>
          <meshPhysicalMaterial color="#17130d" metalness={0.8} roughness={0.08} clearcoat={1} flatShading envMapIntensity={2} />
        </RoundedBox>
      </group>
    </group>
  )
}

function Dust({ count = 260 }) {
  const ref = useRef()
  const pos = useMemo(() => new Float32Array(Array.from({ length: count * 3 }, (_, i) => (Math.random() - 0.5) * [9, 5, 4][i % 3])), [count])
  useFrame(({ clock }) => { ref.current.rotation.y = clock.elapsedTime * 0.04; ref.current.position.y = Math.sin(clock.elapsedTime * 0.3) * 0.12 })
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry>
      <pointsMaterial size={0.022} color="#f0c778" transparent opacity={0.85} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}

export default function Bottle3D({ progress }) {
  const wrap = useRef()
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(wrap.current); return () => io.disconnect()
  }, [])
  return (
    <div ref={wrap} className="h-full w-full cursor-grab active:cursor-grabbing" role="img" aria-label="Rotating ÉCLIPSE perfume bottle with golden liquid. Drag to turn it.">
      <Canvas frameloop={visible ? 'always' : 'never'} dpr={[1, 1.75]} camera={{ position: [0, 0.2, 6.5], fov: 32 }} gl={{ alpha: true }}>
        <ambientLight intensity={0.2} />
        <directionalLight position={[2, 3, 3]} intensity={1.2} color="#ffe2b0" />
        <pointLight position={[0, 0.5, -1.6]} intensity={14} color="#d6a64c" />
        <Environment resolution={256}>
          <Lightformer position={[-3, 1, 1]} rotation={[0, Math.PI / 2, 0]} scale={[0.6, 5, 1]} intensity={5} color="#ffe2b0" />
          <Lightformer position={[3, 0.5, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[0.5, 5, 1]} intensity={4} color="#e8b055" />
          <Lightformer position={[0, 3, 1]} rotation={[Math.PI / 2, 0, 0]} scale={[4, 2, 1]} intensity={2} color="#fff4e0" />
          <Lightformer position={[-1.3, 0, 4]} scale={[0.12, 4, 1]} intensity={1.5} color="#ffe8c0" />
          <Lightformer position={[0, 1, -4]} scale={[5, 1, 1]} intensity={3} color="#d6a64c" />
        </Environment>
        <Bottle progress={progress} />
        <Dust />
        <ContactShadows position={[0, -1.38, 0]} opacity={0.8} scale={6} blur={2.6} far={2} color="#000000" />
      </Canvas>
    </div>
  )
}

export function hasWebGL() {
  try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false }
}
