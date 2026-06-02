import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function ThreeCanvas() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const container = mountRef.current;
    
    // Initial size fallbacks
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // Create scene, camera, and WebGL renderer
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 24);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false); // Set buffer size without hardcoding styles
    
    // Ensure canvas sits perfectly and doesn't stretch or push layout
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.top = "0";
    renderer.domElement.style.left = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.pointerEvents = "none";
    
    // Make sure transparent background blends perfectly
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);

    // Create custom GLSL Shader Material with Simplex 3D Noise
    const shaderMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec3 vPosition;
        
        // GLSL 3D Simplex Noise by Ashima Arts & Stefan Gustavson
        vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
        vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}

        float snoise(vec3 v){
          const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
          const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);

          // First corner
          vec3 i  = floor(v + dot(v, C.yyy) );
          vec3 x0 =   v - i + dot(i, C.xxx) ;

          // Other corners
          vec3 g = step(x0.yzx, x0.xyz);
          vec3 l = 1.0 - g;
          vec3 i1 = min( g.xyz, l.zxy );
          vec3 i2 = max( g.xyz, l.zxy );

          //  x1 = x0 - i1 + C.xxx;
          //  x2 = x0 - i2 + C.yyy; // 2.0*C.xxx = C.yyy
          //  x3 = x0 - D.yyy;      // Factors
          vec3 x1 = x0 - i1 + C.xxx;
          vec3 x2 = x0 - i2 + C.yyy;
          vec3 x3 = x0 - D.yyy;

          // Permutations
          i = mod(i, 289.0 );
          vec4 p = permute( permute( permute(
                     i.z + vec4(0.0, i1.z, i2.z, 1.0) )
                   + i.y + vec4(0.0, i1.y, i2.y, 1.0) )
                   + i.x + vec4(0.0, i1.x, i2.x, 1.0) );

          // Gradients
          float n_ = 0.142857142857; // 1.0/7.0
          vec3  ns = n_ * D.wyz - D.xzx;

          vec4 j = p - 49.0 * floor(p * ns.z *ns.z);  //  mod(p,N*N)

          vec4 x_ = floor(j * ns.z);
          vec4 y_ = floor(j - 7.0 * x_ );    // mod(j,N)

          vec4 x = x_ *ns.x + ns.yyyy;
          vec4 y = y_ *ns.x + ns.yyyy;
          vec4 h = 1.0 - abs(x) - abs(y);

          vec4 b0 = vec4( x.xy, y.xy );
          vec4 b1 = vec4( x.zw, y.zw );

          vec4 s0 = floor(b0)*2.0 + 1.0;
          vec4 s1 = floor(b1)*2.0 + 1.0;
          vec4 sh = -step(h, vec4(0.0));

          vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
          vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;

          vec3 p0 = vec3(a0.xy,h.x);
          vec3 p1 = vec3(a0.zw,h.y);
          vec3 p2 = vec3(a1.xy,h.z);
          vec3 p3 = vec3(a1.zw,h.w);

          // Normalise gradients
          vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
          p0 *= norm.x;
          p1 *= norm.y;
          p2 *= norm.z;
          p3 *= norm.w;

          // Mix final noise value
          vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
          m = m * m;
          return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1),
                                        dot(p2,x2), dot(p3,x3) ) );
        }

        // Twist rotation around Y-axis (for liquid fluid vortex visual)
        vec3 twistY(vec3 p, float amt) {
          float angle = p.y * amt;
          float s = sin(angle);
          float c = cos(angle);
          return vec3(
            p.x * c - p.z * s,
            p.y,
            p.x * s + p.z * c
          );
        }

        // Morphing wave using multi-layered Simplex Noise
        float getDisplacement(vec3 p) {
          // Layer 1: Base fluid shape
          float n1 = snoise(p * 0.18 + vec3(uTime * 0.32));
          // Layer 2: Medium liquid ripple ripples
          float n2 = snoise(p * 0.48 - vec3(uTime * 0.65)) * 0.42;
          // Layer 3: High-frequency surface ripples
          float n3 = snoise(p * 1.15 + vec3(0.0, uTime * 0.85, 0.0)) * 0.14;
          return (n1 + n2 + n3) * 1.35;
        }

        void main() {
          // Twist dynamically over time
          float twistAmt = sin(uTime * 0.22) * 0.32 + 0.38;
          vec3 twistedPos = twistY(position, twistAmt);
          
          // Apply simplex noise displacement along normals
          float disp = getDisplacement(twistedPos);
          vec3 finalPos = twistedPos + normal * disp;
          
          vec4 worldPos = modelMatrix * vec4(finalPos, 1.0);
          
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          vPosition = finalPos;
          
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        varying vec3 vPosition;
        
        void main() {
          vec3 normal = normalize(vNormal);
          vec3 viewDir = normalize(vViewDir);
          
          float t = dot(normal, viewDir);
          
          // Fresnel effect for glossy rim glow
          float fresnel = pow(1.0 - max(t, 0.0), 2.8);
          
          // Swirling pattern based on space & time
          float swirl = sin(vPosition.x * 0.22 + uTime * 0.72) * cos(vPosition.y * 0.22 + uTime * 0.58) * 0.5 + 0.5;
          
          // Premium color palette (Deep royal violet, glowing electric purple, hot neon magenta pink, neon cyan blue)
          vec3 colDeepPurple = vec3(0.14, 0.01, 0.32);
          vec3 colVibrantViolet = vec3(0.52, 0.06, 0.92);
          vec3 colNeonPink = vec3(0.95, 0.01, 0.54);
          vec3 colElectricBlue = vec3(0.0, 0.52, 0.98);
          
          vec3 colorCore = mix(colDeepPurple, colVibrantViolet, swirl);
          vec3 colorEdge = mix(colNeonPink, colElectricBlue, sin(t * 3.14159 - uTime * 0.35) * 0.5 + 0.5);
          
          // Combine core & glowing edge based on Fresnel
          vec3 color = mix(colorCore, colorEdge, fresnel * 1.55);
          
          // Ultra-glossy specular highlights (reflecting dual lights)
          vec3 lightDir1 = normalize(vec3(6.0, 9.0, 5.0));
          vec3 halfDir1 = normalize(lightDir1 + viewDir);
          float spec1 = pow(max(dot(normal, halfDir1), 0.0), 128.0);
          
          vec3 lightDir2 = normalize(vec3(-6.0, 5.0, 4.0));
          vec3 halfDir2 = normalize(lightDir2 + viewDir);
          float spec2 = pow(max(dot(normal, halfDir2), 0.0), 64.0);
          
          vec3 specular = vec3(1.0, 0.94, 1.0) * (spec1 * 2.8 + spec2 * 0.9);
          color += specular;
          
          // Luminous edge rim highlights
          float rim = pow(1.0 - max(t, 0.0), 1.3);
          color += colElectricBlue * rim * 0.36;
          color += colNeonPink * rim * 0.18;
          
          // Slight translucent edge alpha for soft antialiased blending
          float alpha = clamp(0.72 + rim * 0.28, 0.0, 0.96);
          
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      depthWrite: true,
    });

    // Central fluid blob mesh
    const geometry = new THREE.IcosahedronGeometry(5.4, 96);
    const blob = new THREE.Mesh(geometry, shaderMaterial);
    scene.add(blob);

    // Orbiting liquid droplets (droplet particle system)
    const dropletsGroup = new THREE.Group();
    scene.add(dropletsGroup);

    interface Droplet {
      mesh: THREE.Mesh;
      angle: number;
      speed: number;
      radiusX: number;
      radiusY: number;
      radiusZ: number;
      yAmplitude: number;
      yFreq: number;
      yPhase: number;
      pulseSpeed: number;
    }

    const droplets: Droplet[] = [];
    const numDroplets = 65;

    for (let i = 0; i < numDroplets; i++) {
      const radius = 0.06 + Math.random() * 0.16;
      const dGeom = new THREE.IcosahedronGeometry(radius, 3);
      const dMesh = new THREE.Mesh(dGeom, shaderMaterial);

      // Random orbit distances and shapes
      const theta = Math.random() * Math.PI * 2;
      const dist = 6.4 + Math.random() * 5.8;

      dropletsGroup.add(dMesh);

      droplets.push({
        mesh: dMesh,
        angle: theta,
        speed: (0.16 + Math.random() * 0.28) * (Math.random() > 0.5 ? 1 : -1),
        radiusX: dist * (0.85 + Math.random() * 0.3),
        radiusY: dist * (0.8 + Math.random() * 0.4),
        radiusZ: dist * (0.85 + Math.random() * 0.3),
        yAmplitude: 0.8 + Math.random() * 1.8,
        yFreq: 0.15 + Math.random() * 0.4,
        yPhase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.6 + Math.random() * 1.2,
      });
    }

    // Base position coordinates for responsive alignments
    let baseGridX = 0;
    let baseGridY = 0;

    // Mouse and movement states
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let mouseSpeedFactor = 1.0;
    let lastMouseX = 0;
    let lastMouseY = 0;
    let lastTime = 0;

    const handleMouseMove = (event: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      
      // Track coordinates relative to full-bleed container
      const cx = event.clientX - rect.left;
      const cy = event.clientY - rect.top;
      
      mouse.targetX = (cx / rect.width - 0.5) * 4;
      mouse.targetY = (cy / rect.height - 0.5) * 4;

      // Dynamically accelerate morphing noise speed when mouse moves fast
      const now = performance.now();
      const dt = now - lastTime;
      if (dt > 10) {
        const dist = Math.sqrt(Math.pow(event.clientX - lastMouseX, 2) + Math.pow(event.clientY - lastMouseY, 2));
        const vel = dist / dt;
        mouseSpeedFactor = Math.min(1.0 + vel * 1.5, 3.5);
        lastMouseX = event.clientX;
        lastMouseY = event.clientY;
        lastTime = now;
      }
    };

    window.addEventListener("mousemove", handleMouseMove);

    // Animation loop setup
    let animationFrameId: number;
    const clock = new THREE.Clock();
    let accumulatedTime = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const delta = clock.getDelta();
      
      // Decelerate speed factor back to baseline smoothly
      mouseSpeedFactor += (1.0 - mouseSpeedFactor) * 0.08;
      
      // Accumulate time based on user interactivity speed
      accumulatedTime += delta * mouseSpeedFactor;

      // Update shader uniform uTime
      shaderMaterial.uniforms.uTime.value = accumulatedTime;

      // Smooth mouse parallax lerp
      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;

      // Slow rotation on the mesh itself
      blob.rotation.y = accumulatedTime * 0.12;
      blob.rotation.x = accumulatedTime * 0.06;

      // Position the main blob with base responsive coords + mouse offsets
      blob.position.x = baseGridX + mouse.x * 0.65;
      blob.position.y = baseGridY - mouse.y * 0.65;

      // Position the droplets group relative to the main blob
      dropletsGroup.position.x = baseGridX + mouse.x * 0.65;
      dropletsGroup.position.y = baseGridY - mouse.y * 0.65;

      // Update droplet particle orbital parameters
      droplets.forEach((d) => {
        d.angle += d.speed * 0.015 * mouseSpeedFactor;

        d.mesh.position.x = Math.sin(d.angle) * d.radiusX;
        d.mesh.position.y = Math.cos(d.angle * 0.72 + d.yPhase) * d.yAmplitude + Math.sin(accumulatedTime * d.yFreq + d.yPhase) * 1.2;
        d.mesh.position.z = Math.cos(d.angle) * d.radiusZ;

        // Soft orbital mesh spinning
        d.mesh.rotation.x += 0.008 * mouseSpeedFactor;
        d.mesh.rotation.y += 0.014 * mouseSpeedFactor;

        // Luminous pulsing scale
        const scaleVal = 1.0 + Math.sin(accumulatedTime * d.pulseSpeed + d.yPhase) * 0.22;
        d.mesh.scale.set(scaleVal, scaleVal, scaleVal);
      });

      renderer.render(scene, camera);
    };

    animate();

    // Robust Responsive Resize handling with ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: containerW, height: containerH } = entry.contentRect;
        const w = containerW || container.clientWidth || window.innerWidth;
        const h = containerH || container.clientHeight || window.innerHeight;

        camera.aspect = w / h;
        camera.updateProjectionMatrix();

        // Update WebGL viewport size without breaking container layout
        renderer.setSize(w, h, false);

        // Aspect-ratio adaptive X/Y placement
        const aspect = w / h;
        if (aspect > 1.2) {
          // Desktop screens: Offset blob perfectly to the right content grid
          baseGridX = aspect * 2.75;
          baseGridY = 0;
        } else {
          // Mobile & Tablet screens: Center blob and push below content block
          baseGridX = 0;
          baseGridY = -3.4;
        }
      }
    });

    resizeObserver.observe(container);

    // Cleanup logic
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("mousemove", handleMouseMove);
      resizeObserver.disconnect();
      if (container && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      geometry.dispose();
      shaderMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        zIndex: 2,
        overflow: "hidden",
      }}
    />
  );
}
