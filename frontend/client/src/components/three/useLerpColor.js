import { useFrame } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';

/** `ref.current.color` ko dheere dheere `hex` ki taraf le jata hai (theme toggle par rang narmi se badalte hain). */
export default function useLerpColor(ref, hex, speed = 5) {
  const target = useMemo(() => new THREE.Color(hex), [hex]);
  useFrame((_, dt) => {
    if (ref.current) ref.current.color.lerp(target, 1 - Math.exp(-speed * dt));
  });
}