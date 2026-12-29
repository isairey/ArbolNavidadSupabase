
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  ContactShadows,
} from "@react-three/drei";
import {
  useEffect,
  useMemo,
  useRef,
} from "react";
import type { CSSProperties } from "react";
import * as THREE from "three";

import type { PublicGift } from "../../../types/tree.types";
import type { TreeDecoration } from "./TreeDecorations";

interface TreeScene3DProps {
  name?: string;
  decorations?: TreeDecoration[];
  gifts?: PublicGift[];
  showName?: boolean;
  className?: string;
  backgroundColor?: string;
}

interface GiftModelProps {
  gift: PublicGift;
  position: [number, number, number];
}

interface PineBranchData {
  position: [number, number, number];
  rotation: [number, number, number];
  length: number;
  color: string;
  thickness: number;
}

interface PineNeedleData {
  matrix: THREE.Matrix4;
  color: THREE.Color;
}

const DEFAULT_GIFT_COLOR = "#B94B45";
const DEFAULT_RIBBON_COLOR = "#D6B875";

function isValidHex(value: string | null | undefined): boolean {
  return Boolean(value && /^#[0-9A-Fa-f]{6}$/.test(value));
}

// =====================================================
// GENERADOR ALEATORIO DETERMINISTA
// =====================================================

function createRandom(seedValue: number) {
  let seed = seedValue;

  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

// =====================================================
// FOLLAJE INSTANCIADO
// =====================================================

function PineFoliage({
  branches,
}: {
  branches: PineBranchData[];
}) {
  const foliageRef = useRef<THREE.InstancedMesh>(null);

  const needles = useMemo(() => {
    const items: PineNeedleData[] = [];

    const random = createRandom(4567);

    const greens = [
      "#153F2B",
      "#1B4A31",
      "#24543A",
      "#326B46",
      "#3B754C",
      "#477C50",
    ];

    const branchObject = new THREE.Object3D();
    const needleObject = new THREE.Object3D();

    const up = new THREE.Vector3(0, 1, 0);

    branches.forEach((branch) => {
      branchObject.position.set(...branch.position);
      branchObject.rotation.set(...branch.rotation);
      branchObject.scale.set(1, 1, 1);
      branchObject.updateMatrix();

      // Siete grupos de agujas por rama.
      for (let cluster = 0; cluster <= 6; cluster++) {
        const x = (cluster / 6 - 0.5) * branch.length;

        // Nueve agujas por grupo.
        for (let i = 0; i < 9; i++) {
          const angle = (i / 9) * Math.PI * 2;

          const spread = 0.035 + random() * 0.025;

          needleObject.position.set(
            x + (random() - 0.5) * 0.045,
            Math.cos(angle) * spread,
            Math.sin(angle) * spread,
          );

          const direction = new THREE.Vector3(
            0.12 + random() * 0.18,
            -Math.cos(angle) * 0.8 - 0.15,
            -Math.sin(angle) * 0.8,
          ).normalize();

          needleObject.quaternion.setFromUnitVectors(
            up,
            direction,
          );

          needleObject.rotateY(random() * Math.PI * 2);

          const scale = 0.7 + random() * 0.65;

          needleObject.scale.set(
            0.8,
            scale,
            0.8,
          );

          needleObject.updateMatrix();

          const finalMatrix = new THREE.Matrix4().multiplyMatrices(
            branchObject.matrix,
            needleObject.matrix,
          );

          items.push({
            matrix: finalMatrix,
            color: new THREE.Color(
              greens[Math.floor(random() * greens.length)],
            ),
          });
        }
      }
    });

    return items;
  }, [branches]);

  useEffect(() => {
    const mesh = foliageRef.current;

    if (!mesh) return;

    needles.forEach((needle, index) => {
      mesh.setMatrixAt(index, needle.matrix);
      mesh.setColorAt(index, needle.color);
    });

    mesh.instanceMatrix.needsUpdate = true;

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    mesh.computeBoundingSphere();
  }, [needles]);

  return (
    <instancedMesh
      ref={foliageRef}
      args={[
        new THREE.ConeGeometry(0.012, 0.3, 4),
        new THREE.MeshStandardMaterial({
          roughness: 0.95,
          metalness: 0,
          vertexColors: false,
        }),
        needles.length,
      ]}
      castShadow={false}
      receiveShadow={false}
      frustumCulled
    />
  );
}

// =====================================================
// RAMAS INSTANCIADAS POR GEOMETRÍA COMPARTIDA
// =====================================================

function PineBranches({
  branches,
}: {
  branches: PineBranchData[];
}) {
  const geometry = useMemo(
    () => new THREE.CylinderGeometry(0.025, 0.04, 1, 6),
    [],
  );

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#60432B",
        roughness: 1,
      }),
    [],
  );

  return (
    <group>
      {branches.map((branch, index) => (
        <mesh
          key={index}
          position={branch.position}
          rotation={[
            branch.rotation[0],
            branch.rotation[1],
            branch.rotation[2] + Math.PI / 2,
          ]}
          scale={[branch.thickness / 0.04, branch.length, branch.thickness / 0.04]}
          geometry={geometry}
          material={material}
          castShadow={false}
          receiveShadow={false}
        />
      ))}
    </group>
  );
}

// =====================================================
// LUCES INSTANCIADAS
// =====================================================

function TreeLights() {
  const lightsRef = useRef<THREE.InstancedMesh>(null);

  const lights = useMemo(() => {
    const random = createRandom(6543);

    return Array.from({ length: 72 }, (_, i) => {
      const y = 0.65 + (i / 72) * 3.2;
      const radius = 1.4 * (1 - (y - 0.65) / 4.25);
      const angle = i * 2.399;

      return {
        position: new THREE.Vector3(
          Math.cos(angle) * radius * (0.9 + random() * 0.1),
          y,
          Math.sin(angle) * radius * (0.9 + random() * 0.1),
        ),
        color: new THREE.Color(
          i % 4 === 0 ? "#FFE3A0" : "#FFF1C2",
        ),
        scale: 0.8 + random() * 0.4,
      };
    });
  }, []);

  useEffect(() => {
    const mesh = lightsRef.current;

    if (!mesh) return;

    const dummy = new THREE.Object3D();

    lights.forEach((light, index) => {
      dummy.position.copy(light.position);
      dummy.scale.setScalar(light.scale);
      dummy.updateMatrix();

      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(index, light.color);
    });

    mesh.instanceMatrix.needsUpdate = true;

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    mesh.computeBoundingSphere();
  }, [lights]);

  return (
    <instancedMesh
      ref={lightsRef}
      args={[
        new THREE.SphereGeometry(0.035, 8, 8),
        new THREE.MeshStandardMaterial({
          color: "#FFFFFF",
          emissive: "#FFFFFF",
          emissiveIntensity: 1.8,
          toneMapped: false,
        }),
        lights.length,
      ]}
      frustumCulled
    />
  );
}

// =====================================================
// ESFERAS NAVIDEÑAS
// =====================================================

function TreeOrnaments() {
  const ornamentsRef = useRef<THREE.InstancedMesh>(null);

  const ornaments = useMemo(() => {
    const colors = [
      "#B83232",
      "#C6A45B",
      "#E8E0CC",
      "#9B3030",
      "#D8B65F",
      "#24543A",
    ];

    const random = createRandom(321);

    return Array.from({ length: 30 }, (_, i) => {
      const y = 0.75 + (i / 30) * 3.05;
      const radius = 1.4 * (1 - (y - 0.65) / 4.25);
      const angle = i * 2.399;

      return {
        position: new THREE.Vector3(
          Math.cos(angle) * radius * (0.85 + random() * 0.2),
          y,
          Math.sin(angle) * radius * (0.85 + random() * 0.2),
        ),
        color: new THREE.Color(colors[i % colors.length]),
        size: i % 4 === 0 ? 0.12 : 0.085,
      };
    });
  }, []);

  useEffect(() => {
    const mesh = ornamentsRef.current;

    if (!mesh) return;

    const dummy = new THREE.Object3D();

    ornaments.forEach((ornament, index) => {
      dummy.position.copy(ornament.position);
      dummy.scale.setScalar(ornament.size / 0.1);
      dummy.updateMatrix();

      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(index, ornament.color);
    });

    mesh.instanceMatrix.needsUpdate = true;

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    mesh.computeBoundingSphere();
  }, [ornaments]);

  return (
    <instancedMesh
      ref={ornamentsRef}
      args={[
        new THREE.SphereGeometry(0.1, 12, 10),
        new THREE.MeshStandardMaterial({
          roughness: 0.2,
          metalness: 0.75,
        }),
        ornaments.length,
      ]}
      castShadow={false}
      frustumCulled
    />
  );
}

// =====================================================
// ÁRBOL NAVIDEÑO 3D
// =====================================================

function ChristmasTree3D() {
  const branches = useMemo(() => {
    const result: PineBranchData[] = [];

    const random = createRandom(9876);

    const layers = [
      { y: 0.65, radius: 1.45, count: 12 },
      { y: 1.2, radius: 1.35, count: 11 },
      { y: 1.75, radius: 1.17, count: 10 },
      { y: 2.3, radius: 0.96, count: 9 },
      { y: 2.85, radius: 0.73, count: 8 },
      { y: 3.35, radius: 0.5, count: 7 },
      { y: 3.75, radius: 0.3, count: 6 },
    ];

    const greens = [
      "#153F2B",
      "#1B4A31",
      "#24543A",
      "#2B6040",
      "#326B46",
      "#3B754C",
    ];

    layers.forEach((layer, layerIndex) => {
      for (let i = 0; i < layer.count; i++) {
        const angle =
          (i / layer.count) * Math.PI * 2 +
          layerIndex * 0.39 +
          random() * 0.12;

        const length = layer.radius * (0.82 + random() * 0.2);

        result.push({
          position: [
            Math.cos(angle) * 0.08,
            layer.y + (random() - 0.5) * 0.13,
            Math.sin(angle) * 0.08,
          ],
          rotation: [
            -0.12 - random() * 0.16,
            -angle,
            random() * 0.12 - 0.06,
          ],
          length,
          color: greens[Math.floor(random() * greens.length)],
          thickness: 0.035 - layerIndex * 0.003,
        });
      }
    });

    return result;
  }, []);

  return (
    <group>
      {/* Tronco central */}
      <mesh
        position={[0, 1.05, 0]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.15, 0.23, 2.1, 9]} />
        <meshStandardMaterial
          color="#60432B"
          roughness={1}
        />
      </mesh>

      {/* Corteza */}
      {[0, 1, 2, 3, 4].map((index) => {
        const angle = (index / 5) * Math.PI * 2;

        return (
          <mesh
            key={`bark-${index}`}
            position={[
              Math.cos(angle) * 0.13,
              1.05,
              Math.sin(angle) * 0.13,
            ]}
            rotation={[0, angle, 0.08]}
          >
            <cylinderGeometry args={[0.018, 0.025, 1.65, 4]} />
            <meshStandardMaterial
              color={index % 2 === 0 ? "#493322" : "#765039"}
              roughness={1}
            />
          </mesh>
        );
      })}

      {/* Raíces */}
      {Array.from({ length: 6 }, (_, index) => {
        const angle = (index / 6) * Math.PI * 2;

        return (
          <mesh
            key={`root-${index}`}
            position={[
              Math.cos(angle) * 0.18,
              0.08,
              Math.sin(angle) * 0.18,
            ]}
            rotation={[0, -angle, -0.35]}
          >
            <cylinderGeometry args={[0.035, 0.085, 0.48, 6]} />
            <meshStandardMaterial
              color="#60432B"
              roughness={1}
            />
          </mesh>
        );
      })}

      {/* Ramas de madera */}
      <PineBranches branches={branches} />

      {/* Hojas: una sola malla instanciada */}
      <PineFoliage branches={branches} />

      {/* Estrella */}
      <group position={[0, 4.35, 0]}>
        <mesh>
          <octahedronGeometry args={[0.23, 0]} />
          <meshStandardMaterial
            color="#E7BD61"
            metalness={0.8}
            roughness={0.2}
            emissive="#A87925"
            emissiveIntensity={0.35}
          />
        </mesh>

        <pointLight
          color="#FFD77D"
          intensity={0.8}
          distance={1.5}
        />
      </group>

      {/* Luces y esferas */}
      <TreeLights />
      <TreeOrnaments />
    </group>
  );
}

// =====================================================
// DECORACIONES PERSONALIZADAS
// =====================================================

function CustomDecorations({
  decorations,
}: {
  decorations: TreeDecoration[];
}) {
  return (
    <group>
      {decorations.map((decoration) => {
        const x = ((decoration.position.x - 50) / 50) * 0.9;
        const y = 0.55 + (1 - decoration.position.y / 100) * 3.5;

        return (
          <mesh
            key={decoration.id}
            position={[x, y, 0.72]}
          >
            <sphereGeometry
              args={[
                Math.max(0.055, (decoration.size ?? 12) / 180),
                10,
                8,
              ]}
            />
            <meshStandardMaterial
              color={decoration.color || "#C6A45B"}
              metalness={0.4}
              roughness={0.3}
            />
          </mesh>
        );
      })}
    </group>
  );
}

// =====================================================
// REGALOS 3D
// =====================================================

function GiftModel({ gift, position }: GiftModelProps) {
  const design = gift.gift_design;

  const color = isValidHex(design?.color)
    ? design!.color!
    : DEFAULT_GIFT_COLOR;

  const ribbonColor = isValidHex(design?.ribbon)
    ? design!.ribbon!
    : DEFAULT_RIBBON_COLOR;

  const shape = [
    "square",
    "rectangle",
    "bag",
    "cylinder",
  ].includes(design?.shape ?? "")
    ? design!.shape!
    : "square";

  const dimensions: [number, number, number] =
    shape === "rectangle"
      ? [0.58, 0.48, 0.42]
      : shape === "bag"
        ? [0.43, 0.62, 0.35]
        : [0.46, 0.46, 0.46];

  const isCylinder = shape === "cylinder";

  return (
    <group position={position}>
      {/* Cuerpo */}
      {isCylinder ? (
        <mesh
          position={[0, 0.25, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.27, 0.27, 0.5, 12]} />
          <meshStandardMaterial
            color={color}
            roughness={0.5}
          />
        </mesh>
      ) : (
        <mesh
          position={[0, dimensions[1] / 2, 0]}
          castShadow
        >
          <boxGeometry args={dimensions} />
          <meshStandardMaterial
            color={color}
            roughness={0.5}
          />
        </mesh>
      )}

      {/* Cinta vertical */}
      <mesh
        position={[
          0,
          isCylinder ? 0.25 : dimensions[1] / 2,
          0,
        ]}
      >
        <boxGeometry
          args={[
            isCylinder ? 0.09 : 0.105,
            isCylinder ? 0.51 : dimensions[1] + 0.015,
            isCylinder ? 0.56 : dimensions[2] + 0.015,
          ]}
        />
        <meshStandardMaterial
          color={ribbonColor}
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>

      {/* Cinta superior */}
      <mesh
        position={[
          0,
          isCylinder ? 0.505 : dimensions[1] + 0.008,
          0,
        ]}
      >
        <boxGeometry
          args={[dimensions[0] + 0.02, 0.075, 0.1]}
        />
        <meshStandardMaterial
          color={ribbonColor}
          metalness={0.35}
        />
      </mesh>

      {/* Moño */}
      <group
        position={[
          0,
          isCylinder ? 0.56 : dimensions[1] + 0.075,
          0,
        ]}
      >
        <mesh rotation={[0, 0, -0.45]}>
          <torusGeometry args={[0.105, 0.03, 6, 12, Math.PI * 1.7]} />
          <meshStandardMaterial color={ribbonColor} />
        </mesh>

        <mesh rotation={[0, 0, Math.PI + 0.45]}>
          <torusGeometry args={[0.105, 0.03, 6, 12, Math.PI * 1.7]} />
          <meshStandardMaterial color={ribbonColor} />
        </mesh>

        <mesh>
          <sphereGeometry args={[0.055, 8, 8]} />
          <meshStandardMaterial color={ribbonColor} />
        </mesh>
      </group>

      {/* Asa de bolsa */}
      {shape === "bag" && (
        <mesh
          position={[0, 0.68, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[0.13, 0.025, 6, 12, Math.PI]} />
          <meshStandardMaterial color={ribbonColor} />
        </mesh>
      )}
    </group>
  );
}

// =====================================================
// ESCENA COMPLETA
// =====================================================

export default function TreeScene3D({
  name,
  decorations = [],
  gifts = [],
  showName = true,
  className,
  backgroundColor = "#F8F6EF",
}: TreeScene3DProps) {
  const giftPositions = useMemo(() => {
    return gifts.map((_, index) => {
      const columns = 4;
      const row = Math.floor(index / columns);
      const column = index % columns;

      const x = (column - (columns - 1) / 2) * 0.78;
      const z = -0.95 - row * 0.65;

      return [x, 0, z] as [number, number, number];
    });
  }, [gifts]);

  const containerStyle: CSSProperties = {
    width: "100%",
    height: "min(720px, 85vh)",
    minHeight: "480px",
    position: "relative",
    overflow: "hidden",
    borderRadius: "24px",
    background: backgroundColor,
  };

  return (
    <section className={className} style={containerStyle}>
      <Canvas
        frameloop="demand"
        shadows
        dpr={[1, 1.25]}
        camera={{
          position: [5.5, 4.2, 8],
          fov: 42,
        }}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <color attach="background" args={[backgroundColor]} />

        <ambientLight intensity={1.1} />

        <directionalLight
          position={[5, 8, 5]}
          intensity={1.6}
          castShadow
          shadow-mapSize-width={512}
          shadow-mapSize-height={512}
        />

        <pointLight
          position={[-3, 3, -3]}
          intensity={0.8}
          color="#E8BD75"
        />

        <group>
          <ChristmasTree3D />

          <CustomDecorations decorations={decorations} />

          {/* Suelo */}
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.015, 0]}
            receiveShadow
          >
            <circleGeometry args={[4.2, 32]} />
            <meshStandardMaterial
              color="#E8E1D2"
              roughness={1}
            />
          </mesh>

          {/* Base */}
          <mesh
            position={[0, 0.03, 0]}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[0.72, 0.82, 0.12, 24]} />
            <meshStandardMaterial
              color="#76543A"
              roughness={0.9}
            />
          </mesh>

          {/* Regalos */}
          {gifts.map((gift, index) => (
            <GiftModel
              key={gift.id}
              gift={gift}
              position={giftPositions[index]}
            />
          ))}

          <ContactShadows
            position={[0, 0.015, 0]}
            opacity={0.32}
            scale={8}
            blur={2}
            far={3}
            resolution={128}
            frames={1}
          />
        </group>

        <OrbitControls
          makeDefault
          enablePan={false}
          enableRotate
          enableZoom
          enableDamping
          dampingFactor={0.08}
          minDistance={5}
          maxDistance={13}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2.05}
          target={[0, 2, 0]}
        />
      </Canvas>

      {showName && name && (
        <div
          style={{
            position: "absolute",
            top: 20,
            left: 0,
            right: 0,
            textAlign: "center",
            pointerEvents: "none",
            color: "#24543A",
            fontFamily: "Georgia, serif",
            fontSize: "clamp(20px, 4vw, 30px)",
            fontWeight: 600,
            textShadow: "0 1px 3px rgba(255,255,255,.7)",
          }}
        >
          {name}
        </div>
      )}

      <div
        style={{
          position: "absolute",
          bottom: 14,
          left: 0,
          right: 0,
          textAlign: "center",
          pointerEvents: "none",
          color: "#747B70",
          fontSize: 12,
        }}
      >
        Arrastra para girar · Pellizca o usa la rueda para acercar
      </div>
    </section>
  );
}
