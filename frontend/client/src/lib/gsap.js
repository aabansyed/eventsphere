import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

// Ek hi baar register hota hai, poori app yahin se gsap uthati hai
gsap.registerPlugin(ScrollTrigger, SplitText);

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Kamzor device / phone par 3D halka rakhne ke liye */
export const isLowPower = () =>
  typeof navigator !== 'undefined' &&
  ((navigator.hardwareConcurrency || 8) <= 4 || window.matchMedia('(pointer: coarse)').matches);

let webglOk;
export function canUseWebGL() {
  if (webglOk !== undefined) return webglOk;
  try {
    const c = document.createElement('canvas');
    const gl = window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'));
    webglOk = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext(); // test context foran chhor do
  } catch {
    webglOk = false;
  }
  return webglOk;
}

export { gsap, ScrollTrigger, SplitText };