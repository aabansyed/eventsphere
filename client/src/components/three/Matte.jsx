import { useRef } from 'react';
import useLerpColor from './useLerpColor';

/** Matte (kapde/clay jaisa) material, rang badalne par smooth tween karta hai. */
export function Matte({ color, roughness = 0.92, ...rest }) {
  const ref = useRef(null);
  useLerpColor(ref, color);
  return <meshStandardMaterial ref={ref} color={color} roughness={roughness} metalness={0} {...rest} />;
}

/** Roshni jiska rang theme ke saath smooth badalta hai. kind = 'directionalLight' | 'ambientLight' | 'pointLight' */
export function TLight({ kind = 'directionalLight', color, ...rest }) {
  const ref = useRef(null);
  useLerpColor(ref, color);
  const El = kind;
  return <El ref={ref} color={color} {...rest} />;
}