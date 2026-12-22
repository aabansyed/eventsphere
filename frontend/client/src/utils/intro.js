// Portal ka opening animation har login ke baad ek baar chalta hai.
export const introKey = (variant) => `eventsphere_portal_intro_${variant}`;

export function resetPortalIntro() {
  try {
    ['admin', 'exhibitor'].forEach((v) => sessionStorage.removeItem(introKey(v)));
  } catch {
    // Ignore storage errors
  }
}