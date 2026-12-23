import * as THREE from 'three';
import type { WeaponAssembly } from './weaponModels';
import type { WeaponSlotState } from './types';

export const ROCKET_REFRESH = {
  deploy: .12,
  extended: .30,
  pickup: .34,
  approach: .51,
  seat: .60,
  restore: .65,
  lock: .84,
  release: .87,
  recover: .92,
} as const;

const { deploy, extended, pickup, approach, seat, restore, lock, release, recover } = ROCKET_REFRESH;
const ease = THREE.MathUtils.smoothstep;
const pickupRotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(.24, -.28, .38));
const PICKUP = [-.224, -.232, .059] as const;
const CLEARANCE = [-.178, -.115, -.151] as const;
export const ROCKET_PROP_GRIP = [-.052, -.013, .026] as const;

export function rocketReloadProgress(state?: WeaponSlotState | null): number {
  const duration = state?.totalReloadT ?? 0;
  return state?.reloading && state.reloadSequence?.kind === 'tube' && duration > 0
    ? THREE.MathUtils.clamp(1 - (state.reloadT ?? 0) / duration, 0, 1) : 0;
}

export function createRocketAnimator(assembly: WeaponAssembly, firstPerson: boolean, indicator: THREE.MeshStandardMaterial) {
  const { rocketUndercarriage: carrier, rocketPropSeat, reloadRound: prop } = assembly.parts;
  const home = carrier.position.clone();
  const homeRotation = carrier.rotation.z;
  const propHome = prop.position.clone();
  const propRotation = prop.quaternion.clone();
  const pickupPoint = new THREE.Vector3(...PICKUP);
  const outsidePoint = new THREE.Vector3(-.191, -.121, -.065);
  const seatPoint = new THREE.Vector3();
  const readyColor = new THREE.Color(0x42bfff);
  const emptyColor = new THREE.Color(0xe8a13a);

  return (state?: WeaponSlotState) => {
    const p = rocketReloadProgress(state);
    const extension = ease(p, deploy, extended) * (1 - ease(p, restore, lock));
    carrier.position.copy(home);
    carrier.position.x -= .057 * extension;
    carrier.position.y -= .081 * extension;
    carrier.position.z -= .018 * extension;
    carrier.rotation.z = homeRotation + .50 * extension;
    carrier.updateMatrix();

    prop.visible = p >= pickup && p < .78;
    if (prop.visible) {
      seatPoint.copy(rocketPropSeat.position).applyMatrix4(carrier.matrix);
      prop.position.lerpVectors(pickupPoint, outsidePoint, ease(p, pickup, approach));
      prop.position.lerp(seatPoint, ease(p, approach, seat));
      prop.quaternion.slerpQuaternions(pickupRotation, carrier.quaternion, ease(p, approach, seat));
      // The sealed prop recedes into the cosmetic cover before it is hidden.
      prop.position.y += .018 * ease(p, .69, .78);
    } else {
      prop.position.copy(propHome);
      prop.quaternion.copy(propRotation);
    }

    const confirming = p >= lock && (state?.ammo ?? 0) > 0;
    const inRefresh = state?.reloading && state.reloadSequence?.kind === 'tube';
    const ready = !inRefresh && (state?.ammo ?? 1) > 0;
    const pulse = inRefresh ? .5 + .5 * Math.cos(p * Math.PI * 5) : 0;
    indicator.color.copy(ready || confirming ? readyColor : emptyColor);
    indicator.emissive.copy(indicator.color);
    indicator.emissiveIntensity = confirming
      ? .78 + 1.15 * (1 - ease(p, lock, .99))
      : ready ? .78 : inRefresh ? .34 + .31 * pulse : .54;

    // The viewmodel manager has already restored the normal carry pose for this frame.
    if (firstPerson && p > 0) {
      const lower = ease(p, 0, .075) * (1 - ease(p, .09, .21));
      const present = ease(p, .08, extended) * (1 - ease(p, lock, 1));
      const latch = ease(p, .81, lock) * (1 - ease(p, lock, recover));
      assembly.root.position.x -= .021 * present;
      assembly.root.position.y += .139 * present - .028 * lower - .006 * latch;
      assembly.root.position.z -= .065 * present;
      assembly.root.rotation.x -= .13 * present;
      assembly.root.rotation.y += .24 * present;
      assembly.root.rotation.z += .11 * present - .037 * latch;
    }
  };
}

export function createRocketHandAnimator() {
  const pull = new THREE.Vector3();
  const clearance = new THREE.Vector3(...CLEARANCE);
  const pickupPoint = new THREE.Vector3(...PICKUP);
  const pickupGrip = new THREE.Vector3();
  const propGrip = new THREE.Vector3();
  const gripOffset = new THREE.Vector3(...ROCKET_PROP_GRIP);
  const reach = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, -Math.PI / 2, .30));
  return (assembly: WeaponAssembly, state: WeaponSlotState | null | undefined,
          support: THREE.Vector3, target: THREE.Vector3, orientation: THREE.Quaternion) => {
    const p = rocketReloadProgress(state);
    if (p === 0) return .95;
    const { rocketUndercarriage: carrier, rocketPull, reloadRound: prop } = assembly.parts;
    pull.copy(rocketPull.position).applyMatrix4(carrier.matrix);
    propGrip.copy(gripOffset).applyQuaternion(prop.quaternion).add(prop.position);
    pickupGrip.copy(gripOffset).applyQuaternion(pickupRotation).add(pickupPoint);

    if (p < extended) {
      target.lerpVectors(support, clearance, ease(p, 0, .06));
      target.lerp(pull, ease(p, .06, deploy));
    } else if (p < pickup) {
      target.lerpVectors(pull, pickupGrip, ease(p, extended, pickup));
    } else if (p < restore) {
      target.copy(propGrip);
      target.lerp(pull, ease(p, seat, restore));
    } else {
      target.lerpVectors(pull, clearance, ease(p, lock, recover));
      target.lerp(support, ease(p, release, 1));
    }
    orientation.slerp(reach, ease(p, 0, deploy) * (1 - ease(p, lock, 1)));
    return .95;
  };
}
