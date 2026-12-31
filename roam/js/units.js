// Units of the park, without three.js, so plain data modules can use them. See core.js.
import { PARK } from '../../v2/js/parkmap.js';
export const MX = 9.7, MZ = 10.9, VY = 3;
export const toW = (gx, gz) => [(gx - PARK.center[0]) * MX, (gz - PARK.center[1]) * MZ];
