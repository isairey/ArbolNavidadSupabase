import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Float } from "@react-three/drei";
import { useMemo } from "react";
import type { CSSProperties } from "react";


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

const DEFAULT_GIFT_COLOR = "#B94B45";
const DEFAULT_RIBBON_COLOR = "#D6B875";

function isValidHex(value: string | null | undefined): boolean {
  return Boolean(value && /^#[0-9A-Fa-f]{6}$/.test(value));
}

// =====================================================
// ÁRBOL 3D
// =====================================================

function ChristmasTree3D() {
  const branches = [
    { y: 0.85, radius: 1.35, height: 1.55 },
    { y: 1.65, radius: 1.13, height: 1.55 },
    { y: 2.4, radius: 0.9, height: 1.45 },
    { y: 3.05, radius: 0.65, height: 1.3 },
    { y: 3.6, radius: 0.4, height: 1.1 },
  ];

  const lights = useMemo(() => {
    return Array.from({ length: 75 }, (_, i) => {
      const y = 0.45 + (i % 15) * 0.245;
      const angle = i * 2.399;
      const radius = (1.38 - (y / 4.4) * 1.2) * 0.88;

      return {
        position: [
          Math.cos(angle) * radius,
          y,
          Math.sin(angle) * radius,
        ] as [number, number, number],
        color: ["#FFE6A3", "#FFF2C2", "#E8B95B"][i % 3],
      };
    });
  }, []);

  const ornaments = useMemo(() => {
    return Array.from({ length: 22 }, (_, i) => {
      const y = 0.7 + (i % 6) * 0.58;
      const angle = i * 2.4;
      const radius = (1.35 - (y / 4.4) * 1.2) * 0.92;

      return {
        position: [
          Math.cos(angle) * radius,
          y,
          Math.sin(angle) * radius,
        ] as [number, number, number],
        color: ["#B83232", "#C6A45B", "#E8E0CC", "#24543A"][i % 4],
        size: i % 3 === 0 ? 0.105 : 0.075,
      };
    });
  }, []);

  return (
    <group>
      {/* Tronco */}
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.19, 0.25, 0.75, 12]} />
        <meshStandardMaterial color="#68442D" roughness={0.9} />
      </mesh>

      {/* Capas de ramas */}
      {branches.map((branch, index) => (
        <mesh
          key={index}
          position={[0, branch.y, 0]}
          castShadow
          receiveShadow
        >
          <coneGeometry args={[branch.radius, branch.height, 10, 2]} />
          <meshStandardMaterial
            color={index % 2 === 0 ? "#24543A" : "#1D4932"}
            roughness={0.92}
          />
        </mesh>
      ))}

      {/* Estrella */}
      <Float speed={1.5} rotationIntensity={0.12} floatIntensity={0.08}>
        <mesh position={[0, 4.38, 0]} castShadow>
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial
            color="#E7BD61"
            metalness={0.65}
            roughness={0.25}
            emissive="#A87925"
            emissiveIntensity={0.3}
          />
        </mesh>
      </Float>

      {/* Luces */}
      {lights.map((light, index) => (
        <mesh key={`light-${index}`} position={light.position}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshStandardMaterial
            color={light.color}
            emissive={light.color}
            emissiveIntensity={1.8}
          />
        </mesh>
      ))}

      {/* Esferas */}
      {ornaments.map((ornament, index) => (
        <mesh
          key={`ornament-${index}`}
          position={ornament.position}
          castShadow
        >
          <sphereGeometry args={[ornament.size, 16, 16]} />
          <meshStandardMaterial
            color={ornament.color}
            metalness={0.45}
            roughness={0.24}
          />
        </mesh>
      ))}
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
            castShadow
          >
            <sphereGeometry
              args={[
                Math.max(0.055, (decoration.size ?? 12) / 180),
                16,
                16,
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

  const shape = ["square", "rectangle", "bag", "cylinder"].includes(
    design?.shape ?? "",
  )
    ? design!.shape!
    : "square";

  const dimensions: [number, number, number] =
    shape === "rectangle"
      ? [0.58, 0.48, 0.42]
      : shape === "bag"
        ? [0.43, 0.62, 0.35]
        : [0.46, 0.46, 0.46];

  return (
    <group position={position}>
      {/* Cuerpo */}
      {shape === "cylinder" ? (
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.27, 0.27, 0.5, 24]} />
          <meshStandardMaterial color={color} roughness={0.42} />
        </mesh>
      ) : (
        <mesh position={[0, dimensions[1] / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={dimensions} />
          <meshStandardMaterial color={color} roughness={0.48} />
        </mesh>
      )}

      {/* Cinta vertical */}
      <mesh
        position={[0, shape === "cylinder" ? 0.25 : dimensions[1] / 2, 0]}
        castShadow
      >
        <boxGeometry
          args={[
            shape === "cylinder" ? 0.09 : 0.105,
            shape === "cylinder" ? 0.51 : dimensions[1] + 0.015,
            shape === "cylinder" ? 0.56 : dimensions[2] + 0.015,
          ]}
        />
        <meshStandardMaterial
          color={ribbonColor}
          metalness={0.35}
          roughness={0.32}
        />
      </mesh>

      {/* Cinta horizontal superior */}
      <mesh
        position={[0, shape === "cylinder" ? 0.505 : dimensions[1] + 0.008, 0]}
      >
        <boxGeometry args={[dimensions[0] + 0.02, 0.075, 0.1]} />
        <meshStandardMaterial color={ribbonColor} metalness={0.4} />
      </mesh>

      {/* Moño */}
      <group position={[0, shape === "cylinder" ? 0.56 : dimensions[1] + 0.075, 0]}>
        <mesh rotation={[0, 0, -0.45]} castShadow>
          <torusGeometry args={[0.105, 0.035, 8, 20, Math.PI * 1.7]} />
          <meshStandardMaterial color={ribbonColor} metalness={0.45} />
        </mesh>

        <mesh rotation={[0, 0, Math.PI + 0.45]} castShadow>
          <torusGeometry args={[0.105, 0.035, 8, 20, Math.PI * 1.7]} />
          <meshStandardMaterial color={ribbonColor} metalness={0.45} />
        </mesh>

        <mesh>
          <sphereGeometry args={[0.065, 12, 12]} />
          <meshStandardMaterial color={ribbonColor} metalness={0.5} />
        </mesh>
      </group>

      {/* Asa de bolsa */}
      {shape === "bag" && (
        <mesh position={[0, 0.68, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.13, 0.025, 8, 20, Math.PI]} />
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
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [5.5, 4.2, 8], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
      >
        <color attach="background" args={[backgroundColor]} />

        <ambientLight intensity={1.1} />
        <directionalLight
          position={[5, 8, 5]}
          intensity={2}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight position={[-3, 3, -3]} intensity={1.2} color="#E8BD75" />

        <group position={[0, 0, 0]}>
          <ChristmasTree3D />

          <CustomDecorations decorations={decorations} />

          {/* Suelo */}
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.015, 0]}
            receiveShadow
          >
            <circleGeometry args={[4.2, 64]} />
            <meshStandardMaterial color="#E8E1D2" roughness={0.95} />
          </mesh>

          {/* Base del árbol */}
          <mesh position={[0, 0.03, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[0.72, 0.82, 0.12, 48]} />
            <meshStandardMaterial color="#76543A" roughness={0.85} />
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
            opacity={0.4}
            scale={9}
            blur={2.5}
            far={4}
          />
        </group>

        <OrbitControls
          makeDefault
          enablePan={false}
          enableRotate
          enableZoom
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