import type { DistrictSound } from '../shared/walking-district.ts';
import type { ConductorSound } from '../shared/zero-hour-conductor.ts';
import type { SaltSound } from '../shared/salt-patriarch.ts';
export const bellSoundSpecs = {
  'page-call': { frequency: 388, duration: .24, ratios: [1, 1.13, 2.51], levels: [.039, .023, .009] },
  'page-stamp': { frequency: 153, duration: .14, ratios: [1, 2.7, 4.36], levels: [.047, .021, .01] },
  'page-fall': { frequency: 222, duration: .38, ratios: [1, 1.09, 2.87], levels: [.036, .016, .013] },
  'page-cut': { frequency: 530, duration: .19, ratios: [1, 1.61, 2.87], levels: [.027, .013, .005] },
  'page-pair': { frequency: 490, duration: .42, ratios: [1, 1.04, 2.37], levels: [.038, .016, .007] },
  'page-blot': { frequency: 701, duration: .17, ratios: [1, 1.28, 1.77], levels: [.024, .016, .004] },
  'page-cross': { frequency: 366, duration: .21, ratios: [1, 2.19, 3.87], levels: [.039, .022, .007] },
  'page-wave': { frequency: 228, duration: .69, ratios: [1, 2.67, 4.64], levels: [.05, .022, .013] },
  'page-return': { frequency: 544, duration: .51, ratios: [1, 1.05, 2.16], levels: [.03, .019, .006] },
  'page-copy': { frequency: 647, duration: .25, ratios: [1, 1.24, 2.91], levels: [.028, .016, .007] },
  'door-first': { frequency: 136, duration: .14, ratios: [1, 2.61, 4.82], levels: [.05, .017, .009] },
  'door-second': { frequency: 124, duration: .18, ratios: [1, 2.54, 4.77], levels: [.051, .022, .01] },
  'door-third': { frequency: 103, duration: .25, ratios: [1, 2.38, 4.51], levels: [.054, .028, .015] },
  'door-stop': { frequency: 480, duration: .11, ratios: [1, 1.14, 2.73], levels: [.032, .014, .007] },
  'door-enter': { frequency: 168, duration: .44, ratios: [1, 1.06, 2.42], levels: [.042, .025, .01] },
  'door-bolt': { frequency: 395, duration: .19, ratios: [1, 1.22, 3.72], levels: [.038, .014, .007] },
  'door-catch': { frequency: 550, duration: .24, ratios: [1, 1.45, 2.34], levels: [.026, .018, .008] },
  'door-slam': { frequency: 91, duration: .61, ratios: [1, 2.65, 4.19], levels: [.058, .028, .011] },
  'door-close': { frequency: 229, duration: .42, ratios: [1, 1.07, 3.18], levels: [.033, .021, .012] },
  'door-open': { frequency: 257, duration: .33, ratios: [1, 1.5, 2.43], levels: [.032, .016, .008] },
  'door-chain': { frequency: 650, duration: .45, ratios: [1, 1.12, 2.38], levels: [.032, .018, .005] },
  'door-brace': { frequency: 190, duration: .37, ratios: [1, 1.92, 3.47], levels: [.045, .022, .009] },
  'saint-inhale': { frequency: 169, duration: .74, ratios: [1, 1.04, 2.28], levels: [.038, .019, .012] },
  'saint-pull': { frequency: 119, duration: .68, ratios: [1, 2.12, 3.94], levels: [.042, .021, .01] },
  'saint-wave': { frequency: 209, duration: .31, ratios: [1, 1.12, 2.13], levels: [.039, .017, .009] },
  'saint-rig': { frequency: 489, duration: .13, ratios: [1, 2.21, 3.7], levels: [.032, .011, .007] },
  'saint-catch': { frequency: 727, duration: .15, ratios: [1, 1.54, 2.3], levels: [.027, .011, .005] },
  'saint-send': { frequency: 365, duration: .35, ratios: [1, 2.01, 3.14], levels: [.035, .016, .009] },
  'saint-open': { frequency: 565, duration: .58, ratios: [1, 1.5, 2.5], levels: [.032, .019, .012] },
  'saint-turn': { frequency: 275, duration: .29, ratios: [1, 1.08, 3.56], levels: [.037, .016, .009] },
  'saint-gasp': { frequency: 109, duration: .56, ratios: [1, 1.23, 4.2], levels: [.046, .025, .014] },
  'saint-air': { frequency: 418, duration: .29, ratios: [1, 1.51, 2.22], levels: [.035, .015, .011] },
  'saint-vent': { frequency: 322, duration: .54, ratios: [1, 2.52, 3.01], levels: [.042, .024, .012] },
  'city-draw': { frequency: 134, duration: .62, ratios: [1, 2.15, 3.58], levels: [.046, .024, .011] },
  'city-door': { frequency: 606, duration: .21, ratios: [1, 1.5, 2.25], levels: [.031, .019, .009] },
  'city-bite': { frequency: 89, duration: .34, ratios: [1, 1.73, 4.68], levels: [.057, .035, .014] },
  'city-taste': { frequency: 303, duration: .37, ratios: [1, 1.08, 2.72], levels: [.032, .023, .012] },
  'city-lock': { frequency: 571, duration: .19, ratios: [1, 1.36, 2.11], levels: [.041, .023, .015] },
  'city-snap': { frequency: 167, duration: .16, ratios: [1, 1.82, 3.81], levels: [.046, .024, .016] },
  'city-crack': { frequency: 728, duration: .47, ratios: [1, 1.25, 1.5], levels: [.039, .017, .013] },
  'city-grind': { frequency: 113, duration: .55, ratios: [1, 1.12, 2.89], levels: [.042, .027, .016] },
  "bell-toll": {
    frequency: 196,
    duration: 0.75,
    ratios: [1, 2.37, 4.13],
    levels: [0.1, 0.055, 0.025],
  },
  "bell-answer": {
    frequency: 293.66,
    duration: 0.65,
    ratios: [1, 2.37, 4.13],
    levels: [0.085, 0.05, 0.022],
  },
  "bell-clapper": {
    frequency: 98,
    duration: 0.45,
    ratios: [1, 3.17, 5.43],
    levels: [0.11, 0.055, 0.02],
  },
  'triplet-call': {
    frequency: 174.61, duration: .48, ratios:[1,2.11,3.73], levels:[.081,.040,.017],
  },
  'triplet-answer': {
    frequency: 261.63, duration: .42, ratios:[1,2.11,3.73], levels:[.081,.036,.016],
  },
  'triplet-third': {
    frequency: 349.23, duration: .38, ratios:[1,2.11,3.73], levels:[.079,.034,.014],
  },
  'hourglass-first': {
    frequency:246.94, duration:.27, ratios:[1,2.61,4.12], levels:[.060,.029,.015],
  },
  'hourglass-return': {
    frequency:185, duration:.34, ratios:[1,2.61,4.12], levels:[.059,.027,.014],
  },
  'hourglass-cross': {
    frequency:311.13, duration:.32, ratios:[1,2.61,4.12], levels:[.063,.031,.014],
  },
  'colossus-pull': {
    frequency:138.59, duration:.42, ratios:[1,2.19,3.21], levels:[.073,.039,.015],
  },
  'colossus-snap': {
    frequency:220, duration:.19, ratios:[1,2.64,4.16], levels:[.083,.029,.017],
  },
  'colossus-break': {
    frequency:116.54, duration:.32, ratios:[1,2.48,4.11], levels:[.084,.034,.019],
  },
  'caliper-mark': {
    frequency: 286, duration: .24, ratios: [1, 2.38, 4.02], levels: [.057, .037, .014],
  },
  'caliper-ruled': {
    frequency: 392, duration: .19, ratios: [1, 2.02, 3.28], levels: [.068, .036, .012],
  },
  'caliper-exposed': {
    frequency: 165, duration: .33, ratios: [1, 1.50, 2.99], levels: [.074, .033, .016],
  },
  'garden-growth': {
    frequency: 211, duration: .31, ratios: [1, 1.47, 2.21], levels: [.058, .032, .016],
  },
  'garden-prune': {
    frequency: 326, duration: .20, ratios: [1, 2.82, 4.09], levels: [.064, .027, .015],
  },
  'garden-pod': {
    frequency: 154, duration: .28, ratios: [1, 1.36, 3.52], levels: [.062, .040, .016],
  },
  'fold-mark': {
    frequency: 284, duration: .22, ratios: [1, 1.41, 2.53], levels: [.061, .041, .014],
  },
  'fold-return': {
    frequency: 364, duration: .28, ratios: [1, 1.60, 2.70], levels: [.063, .041, .016],
  },
  'fold-open': {
    frequency: 146, duration: .37, ratios: [1, 2.02, 3.12], levels: [.064, .037, .016],
  },
  'choir-move': {
    frequency: 166, duration: .19, ratios: [1, 1.51, 2.02], levels: [.056, .031, .012],
  },
  'choir-cast': {
    frequency: 265, duration: .27, ratios: [1, 1.34, 1.79], levels: [.065, .040, .021],
  },
  'choir-silence': {
    frequency: 131, duration: .39, ratios: [1, 1.50, 2.24], levels: [.068, .042, .017],
  },
  'abbess-gather': {
    frequency: 174, duration: .24, ratios: [1, 1.48, 2.15], levels: [.054, .034, .012],
  },
  'abbess-wave': {
    frequency: 122, duration: .32, ratios: [1, 1.85, 2.47], levels: [.063, .042, .015],
  },
  'abbess-vigil': {
    frequency: 218, duration: .42, ratios: [1, 1.51, 2.26], levels: [.061, .041, .019],
  },
  'judge-warning': {
    frequency: 144, duration: .23, ratios: [1, 1.58, 2.24], levels: [.061, .037, .014],
  },
  'judge-strike': {
    frequency: 106, duration: .29, ratios: [1, 1.44, 2.88], levels: [.071, .043, .021],
  },
  'judge-reprieve': {
    frequency: 231, duration: .43, ratios: [1, 1.62, 2.12], levels: [.065, .037, .015],
  },
  'pallbearer-call': {
    frequency: 138, duration: .24, ratios: [1, 1.45, 2.67], levels: [.062, .034, .016],
  },
  'pallbearer-charge': {
    frequency: 90, duration: .29, ratios: [1, 1.78, 2.51], levels: [.073, .039, .017],
  },
  'pallbearer-fan': {
    frequency: 177, duration: .17, ratios: [1, 2.26, 3.27], levels: [.046, .033, .016],
  },
  'pallbearer-cover': {
    frequency: 121, duration: .13, ratios: [1, 2.35, 4.05], levels: [.051, .031, .017],
  },
  'pallbearer-open': {
    frequency: 225, duration: .36, ratios: [1, 1.62, 2.30], levels: [.060, .037, .015],
  },
  'foreman-shift': {
    frequency: 187, duration: .27, ratios: [1, 1.36, 2.07], levels: [.058, .033, .016],
  },
  'foreman-vent': {
    frequency: 112, duration: .24, ratios: [1, 2.71, 5.33], levels: [.056, .029, .020],
  },
  'foreman-valve': {
    frequency: 217, duration: .17, ratios: [1, 1.82, 2.31], levels: [.059, .032, .012],
  },
  'foreman-open': {
    frequency: 259, duration: .39, ratios: [1, 1.51, 2.62], levels: [.056, .033, .015],
  },
  'canal-dive': {
    frequency: 114, duration: .26, ratios: [1, 1.61, 3.02], levels: [.057, .037, .017],
  },
  'canal-warning': {
    frequency: 158, duration: .29, ratios: [1, 1.44, 2.39], levels: [.056, .034, .015],
  },
  'canal-surface': {
    frequency: 99, duration: .34, ratios: [1, 2.29, 4.18], levels: [.067, .037, .017],
  },
  'canal-cut': {
    frequency: 194, duration: .23, ratios: [1, 1.57, 2.62], levels: [.055, .037, .018],
  },
  'clockmender-wind': {
    frequency: 175, duration: .29, ratios: [1, 1.39, 3.05], levels: [.055, .035, .018],
  },
  'clockmender-hold': {
    frequency: 147, duration: .23, ratios: [1, 2.19, 4.15], levels: [.051, .032, .016],
  },
  'clockmender-tick': {
    frequency: 288, duration: .072, ratios: [1, 2.25, 4.91], levels: [.041, .022, .014],
  },
  'clockmender-restart': {
    frequency: 123, duration: .31, ratios: [1, 1.61, 3.50], levels: [.064, .034, .015],
  },
  'clockmender-open': {
    frequency: 252, duration: .39, ratios: [1, 1.57, 2.28], levels: [.059, .034, .017],
  },
  'seamstress-cast': {
    frequency: 181, duration: .23, ratios: [1, 2.71, 6.05], levels: [.052, .034, .014],
  },
  'seamstress-drawn': {
    frequency: 335, duration: .19, ratios: [1, 1.31, 2.96], levels: [.044, .026, .016],
  },
  'seamstress-needle': {
    frequency: 376, duration: .1, ratios: [1, 1.63, 4.46], levels: [.042, .023, .014],
  },
  'seamstress-cut': {
    frequency: 319, duration: .12, ratios: [1, 2.21, 4.82], levels: [.04, .027, .02],
  },
  'seamstress-open': {
    frequency: 247, duration: .34, ratios: [1, 1.57, 3.22], levels: [.052, .029, .014],
  },
  'digger-raise': {
    frequency: 101, duration: .34, ratios: [1, 1.46, 2.88], levels: [.067, .032, .013],
  },
  'digger-dust': {
    frequency: 201, duration: .2, ratios: [1, 2.23, 4.35], levels: [.048, .03, .016],
  },
  'digger-cover': {
    frequency: 132, duration: .13, ratios: [1, 1.68, 3.12], levels: [.048, .026, .017],
  },
  'digger-crumble': {
    frequency: 151, duration: .21, ratios: [1, 2.44, 4.35], levels: [.055, .033, .012],
  },
  'digger-fall': {
    frequency: 87, duration: .37, ratios: [1, 1.38, 3.17], levels: [.067, .03, .015],
  },
  'digger-open': {
    frequency: 276, duration: .33, ratios: [1, 1.56, 2.95], levels: [.05, .028, .014],
  },
  'notary-draw': {
    frequency: 149, duration: .26, ratios: [1, 2.23, 5.08], levels: [.046, .032, .021],
  },
  'notary-set': {
    frequency: 215, duration: .23, ratios: [1, 1.33, 3.09], levels: [.05, .027, .016],
  },
  'notary-carry': {
    frequency: 368, duration: .23, ratios: [1, 1.5, 2.69], levels: [.039, .023, .014],
  },
  'notary-blot': {
    frequency: 108, duration: .3, ratios: [1, 1.61, 3.15], levels: [.052, .03, .014],
  },
  'notary-open': {
    frequency: 277, duration: .36, ratios: [1, 1.57, 2.78], levels: [.051, .026, .015],
  },
  'hive-send': {
    frequency: 135, duration: .25, ratios: [1, 1.45, 2.53], levels: [.06, .03, .015],
  },
  'hive-settle': {
    frequency: 171, duration: .18, ratios: [1, 1.56, 2.07], levels: [.045, .03, .014],
  },
  'hive-swarm': {
    frequency: 221, duration: .14, ratios: [1, 1.91, 3.03], levels: [.04, .025, .014],
  },
  'hive-sever': {
    frequency: 342, duration: .18, ratios: [1, 1.43, 3.2], levels: [.047, .027, .014],
  },
  'hive-open': {
    frequency: 271, duration: .32, ratios: [1, 1.62, 2.81], levels: [.049, .031, .015],
  },
  'ice-mark': {
    frequency: 183, duration: .27, ratios: [1, 1.62, 3.78], levels: [.051, .024, .014],
  },
  'ice-freeze': {
    frequency: 208, duration: .28, ratios: [1, 1.33, 4.09], levels: [.049, .027, .015],
  },
  'ice-spray': {
    frequency: 304, duration: .15, ratios: [1, 2.11, 4.83], levels: [.04, .023, .009],
  },
  'ice-brake': {
    frequency: 157, duration: .3, ratios: [1, 1.54, 2.92], levels: [.061, .027, .014],
  },
  'ice-open': {
    frequency: 279, duration: .37, ratios: [1, 1.42, 2.68], levels: [.054, .028, .013],
  },
  'ferry-mark': {
    frequency: 162, duration: .26, ratios: [1, 1.43, 2.24], levels: [.052, .027, .016],
  },
  'ferry-lower': {
    frequency: 126, duration: .21, ratios: [1, 1.8, 2.89], levels: [.057, .028, .012],
  },
  'ferry-wake': {
    frequency: 227, duration: .19, ratios: [1, 1.27, 1.66], levels: [.047, .025, .013],
  },
  'ferry-cleat': {
    frequency: 191, duration: .29, ratios: [1, 1.55, 3.27], levels: [.048, .027, .013],
  },
  'ferry-open': {
    frequency: 287, duration: .34, ratios: [1, 1.47, 2.56], levels: [.055, .029, .015],
  },
  'porcelain-set': {
    frequency: 214, duration: .25, ratios: [1, 1.46, 2.79], levels: [.045, .023, .012],
  },
  'porcelain-burst': {
    frequency: 296, duration: .18, ratios: [1, 1.92, 3.11], levels: [.05, .028, .012],
  },
  'porcelain-cover': {
    frequency: 193, duration: .16, ratios: [1, 1.54, 2.28], levels: [.055, .022, .011],
  },
  'porcelain-crack': {
    frequency: 268, duration: .27, ratios: [1, 1.36, 3.54], levels: [.055, .028, .015],
  },
  'porcelain-open': {
    frequency: 301, duration: .34, ratios: [1, 1.51, 2.67], levels: [.055, .029, .016],
  },
  'boiler-charge': {
    frequency: 141, duration: .29, ratios: [1, 1.26, 2.63], levels: [.055, .024, .013],
  },
  'boiler-vent': {
    frequency: 237, duration: .26, ratios: [1, 1.72, 3.28], levels: [.053, .026, .013],
  },
  'boiler-steam': {
    frequency: 188, duration: .17, ratios: [1, 2.11, 3.83], levels: [.048, .024, .011],
  },
  'boiler-open': {
    frequency: 281, duration: .35, ratios: [1, 1.52, 2.61], levels: [.054, .031, .015],
  },
  'mirror-tell': {
    frequency: 213, duration: .32, ratios: [1, 1.49, 2.04], levels: [.046, .022, .013],
  },
  'mirror-landing': {
    frequency: 159, duration: .29, ratios: [1, 1.77, 2.49], levels: [.056, .027, .013],
  },
  'mirror-throw': {
    frequency: 282, duration: .17, ratios: [1, 1.43, 2.67], levels: [.038, .026, .014],
  },
  'mirror-open': {
    frequency: 308, duration: .36, ratios: [1, 1.56, 2.48], levels: [.047, .025, .019],
  },
  'chalk-draw': {
    frequency: 148, duration: .25, ratios: [1, 1.31, 3.08], levels: [.041, .029, .014],
  },
  'chalk-erase': {
    frequency: 197, duration: .22, ratios: [1, 1.37, 2.63], levels: [.039, .025, .016],
  },
  'chalk-ruling': {
    frequency: 178, duration: .14, ratios: [1, 2.01, 2.96], levels: [.058, .026, .011],
  },
  'chalk-appeal': {
    frequency: 274, duration: .24, ratios: [1, 1.52, 2.33], levels: [.048, .029, .014],
  },
  'chalk-open': {
    frequency: 332, duration: .30, ratios: [1, 1.49, 2.25], levels: [.045, .026, .018],
  },
  'harp-score': {
    frequency: 156, duration: .29, ratios: [1, 1.53, 2.1], levels: [.037, .019, .013],
  },
  'harp-low': {
    frequency: 192, duration: .21, ratios: [1, 2.02, 3.04], levels: [.054, .025, .012],
  },
  'harp-middle': {
    frequency: 233, duration: .21, ratios: [1, 2.02, 3.04], levels: [.052, .024, .012],
  },
  'harp-high': {
    frequency: 294, duration: .21, ratios: [1, 2.02, 3.04], levels: [.050, .022, .011],
  },
  'harp-muted': {
    frequency: 243, duration: .14, ratios: [1, 1.21, 2.22], levels: [.045, .029, .014],
  },
  'harp-open': {
    frequency: 349, duration: .32, ratios: [1, 1.5, 1.98], levels: [.044, .023, .015],
  },
  'crow-warn': {
    frequency: 173, duration: .22, ratios: [1, 1.22, 1.91], levels: [.037, .023, .012],
  },
  'crow-flight': {
    frequency: 139, duration: .16, ratios: [1, 1.34, 2.47], levels: [.044, .021, .011],
  },
  'crow-perch-down': {
    frequency: 216, duration: .25, ratios: [1, 1.69, 2.21], levels: [.047, .018, .013],
  },
  'crow-reserve': {
    frequency: 128, duration: .21, ratios: [1, 1.34, 2.09], levels: [.043, .025, .012],
  },
  'comet-route': {
    frequency: 205, duration: .33, ratios: [1, 1.48, 2.21], levels: [.042, .026, .013],
  },
  'comet-dash': {
    frequency: 150, duration: .14, ratios: [1, 1.63, 2.46], levels: [.047, .021, .013],
  },
  'comet-cool': {
    frequency: 226, duration: .24, ratios: [1, 1.33, 1.88], levels: [.040, .024, .010],
  },
  'comet-open': {
    frequency: 256, duration: .32, ratios: [1, 1.51, 2.03], levels: [.043, .026, .012],
  },
  'comet-return': {
    frequency: 118, duration: .32, ratios: [1, 1.94, 2.67], levels: [.049, .025, .012],
  },
  'leviathan-lift': {
    frequency: 199, duration: .34, ratios: [1, 1.47, 2.22], levels: [.038, .022, .014],
  },
  'leviathan-stroke': {
    frequency: 105, duration: .19, ratios: [1, 1.72, 2.94], levels: [.053, .024, .014],
  },
  'leviathan-split': {
    frequency: 264, duration: .14, ratios: [1, 1.87, 2.48], levels: [.046, .033, .011],
  },
  'leviathan-casket': {
    frequency: 137, duration: .51, ratios: [1, 1.5, 2], levels: [.038, .033, .016],
  },
  'leviathan-tail': {
    frequency: 88, duration: .55, ratios: [1, 1.48, 3.04], levels: [.047, .026, .017],
  },
  'taxer-register': {
    frequency: 163, duration: .29, ratios: [1, 1.43, 2.68], levels: [.038, .023, .015],
  },
  'taxer-request': {
    frequency: 273, duration: .23, ratios: [1, 1.61, 2.17], levels: [.041, .023, .011],
  },
  'taxer-press': {
    frequency: 111, duration: .20, ratios: [1, 1.68, 3.24], levels: [.049, .027, .012],
  },
  'taxer-opening': {
    frequency: 306, duration: .31, ratios: [1, 1.5, 2.04], levels: [.042, .024, .013],
  },
  'taxer-blank': {
    frequency: 96, duration: .48, ratios: [1, 1.55, 2.76], levels: [.048, .026, .015],
  },
  'moths-inhale': {
    frequency: 337, duration: .29, ratios: [1, 1.43, 2.68], levels: [.038, .023, .015],
  },
  'moths-flight': {
    frequency: 246, duration: .23, ratios: [1, 1.61, 2.17], levels: [.041, .023, .011],
  },
  'moths-part': {
    frequency: 391, duration: .20, ratios: [1, 1.68, 3.24], levels: [.049, .027, .012],
  },
  'moths-chorus': {
    frequency: 494, duration: .31, ratios: [1, 1.5, 2.04], levels: [.042, .024, .013],
  },
  'moths-seal': {
    frequency: 125, duration: .48, ratios: [1, 1.55, 2.76], levels: [.048, .026, .015],
  },
  'heart-fill': {
    frequency: 164, duration: .34, ratios: [1, 1.51, 3.03], levels: [.043, .022, .012],
  },
  'heart-stream': {
    frequency: 102, duration: .22, ratios: [1, 1.18, 2.68], levels: [.047, .026, .014],
  },
  'heart-turn': {
    frequency: 415, duration: .31, ratios: [1, 1.5, 2.02], levels: [.044, .022, .011],
  },
  'heart-wash': {
    frequency: 238, duration: .28, ratios: [1, 1.39, 3.17], levels: [.04, .025, .012],
  },
  'heart-return': {
    frequency: 186, duration: .4, ratios: [1, 1.76, 2.21], levels: [.041, .019, .016],
  },
  'heart-break': {
    frequency: 82, duration: .55, ratios: [1, 2.23, 4.15], levels: [.049, .027, .013],
  },
  'stars-sight': { frequency: 311, duration: .32, ratios: [1, 1.51, 2.01], levels: [.043, .024, .015] },
  'stars-travel': { frequency: 440, duration: .19, ratios: [1, 1.34, 2.34], levels: [.038, .021, .012] },
  'stars-return': { frequency: 207, duration: .4, ratios: [1, 1.48, 2.55], levels: [.046, .022, .016] },
  'stars-align': { frequency: 523, duration: .39, ratios: [1, 1.25, 1.5], levels: [.041, .026, .018] },
  'stars-double': { frequency: 659, duration: .48, ratios: [1, 1.19, 1.5], levels: [.041, .022, .015] },
  'stars-eclipse': { frequency: 176, duration: .58, ratios: [1, 1.14, 2.3], levels: [.047, .024, .014] },
  'stars-close': { frequency: 115, duration: .28, ratios: [1, 1.52, 3.04], levels: [.054, .031, .012] },
  'ledger-paper': { frequency: 331, duration: .28, ratios: [1, 2.03, 3.42], levels: [.039, .025, .016] },
  'ledger-wax': { frequency: 223, duration: .31, ratios: [1, 1.19, 2.01], levels: [.045, .026, .016] },
  'ledger-shield': { frequency: 554, duration: .36, ratios: [1, 1.5, 2], levels: [.039, .023, .014] },
  'ledger-return': { frequency: 740, duration: .47, ratios: [1, 1.25, 1.88], levels: [.039, .022, .015] },
  'ledger-row': { frequency: 381, duration: .41, ratios: [1, 1.12, 2.22], levels: [.046, .022, .016] },
  'ledger-press': { frequency: 195, duration: .17, ratios: [1, 1.53, 2.87], levels: [.052, .029, .018] },
  'crown-lift': { frequency: 249, duration: .38, ratios: [1, 1.51, 2.04], levels: [.044, .025, .015] },
  'crown-order': { frequency: 467, duration: .26, ratios: [1, 2.13, 3.82], levels: [.044, .021, .013] },
  'crown-stamp': { frequency: 206, duration: .18, ratios: [1, 1.31, 2.58], levels: [.054, .026, .015] },
  'crown-lower': { frequency: 293, duration: .46, ratios: [1, 1.25, 1.5], levels: [.041, .027, .019] },
  'crown-reply': { frequency: 696, duration: .34, ratios: [1, 1.03, 2.05], levels: [.036, .022, .016] },
  'crown-last': { frequency: 784, duration: .51, ratios: [1, 1.48, 1.99], levels: [.042, .024, .018] },
  'engine-ratchet': { frequency: 161, duration: .44, ratios: [1, 2.03, 4.31], levels: [.042, .026, .018] },
  'engine-slide': { frequency: 327, duration: .34, ratios: [1, 1.09, 2.18], levels: [.042, .023, .013] },
  'engine-strike': { frequency: 107, duration: .2, ratios: [1, 1.82, 3.23], levels: [.051, .03, .02] },
  'engine-wheel': { frequency: 525, duration: .48, ratios: [1, 1.47, 2.15], levels: [.038, .021, .013] },
  'engine-vent': { frequency: 254, duration: .54, ratios: [1, 1.04, 2.72], levels: [.039, .024, .014] },
  'engine-jam': { frequency: 723, duration: .51, ratios: [1, 1.26, 1.5], levels: [.038, .021, .015] },
  'regent-call': { frequency: 172, duration: .63, ratios: [1, 1.5, 2.97], levels: [.045, .024, .013] },
  'regent-land': { frequency: 334, duration: .32, ratios: [1, 1.03, 2.03], levels: [.032, .016, .009] },
  'regent-lock': { frequency: 435, duration: .4, ratios: [1, 1.43, 2.14], levels: [.042, .021, .016] },
  'regent-crack': { frequency: 528, duration: .42, ratios: [1, 1.25, 1.5], levels: [.043, .025, .015] },
  'regent-rise': { frequency: 298, duration: .54, ratios: [1, 1.07, 2.09], levels: [.038, .024, .016] },
  'regent-splash': { frequency: 127, duration: .25, ratios: [1, 2.17, 3.83], levels: [.05, .024, .018] },
  'regent-drain': { frequency: 658, duration: .58, ratios: [1, 1.26, 1.51], levels: [.036, .02, .012] },
} as const;
// Keep the existing effect bank. The six signals are distinct within this encounter.
export const saltSignals = {
  'salt-step': 'ice-mark',
  'salt-seal': 'chalk-ruling',
  'salt-break': 'regent-drain',
  'salt-rise': 'mirror-landing',
  'salt-chime': 'regent-lock',
  'salt-burst': 'porcelain-crack',
} as const satisfies Record<SaltSound, keyof typeof bellSoundSpecs>;
export const conductorSignals = {
  'conductor-lift': 'regent-rise',
  'conductor-stamp': 'regent-crack',
  'conductor-miss': 'regent-land',
  'conductor-rest': 'regent-drain',
  'conductor-point': 'regent-lock',
  'conductor-drop': 'regent-splash',
} as const satisfies Record<ConductorSound, keyof typeof bellSoundSpecs>;
export const districtSignals = {
  'district-lift': 'regent-call',
  'district-rise': 'regent-land',
  'district-crack': 'engine-jam',
  'district-mark': 'regent-lock',
  'district-fall': 'regent-splash',
  'district-bell': 'regent-drain',
} as const satisfies Record<DistrictSound, keyof typeof bellSoundSpecs>;
const aliases = { ...saltSignals, ...conductorSignals, ...districtSignals };
type Bell = keyof typeof bellSoundSpecs | keyof typeof aliases;
export function isBellSound(id: string): id is Bell {
  return Object.hasOwn(bellSoundSpecs, id) || Object.hasOwn(aliases, id);
}
/** Bounded three-partial metallic cues. Uses the existing effects volume and audio gate. */
export function playBellSound(
  context: AudioContext,
  id: Bell,
  volume: number,
  ended: () => void,
) {
  const key = Object.hasOwn(aliases, id) ? aliases[id as keyof typeof aliases] : id as keyof typeof bellSoundSpecs;
  const spec = bellSoundSpecs[key],
    now = context.currentTime;
  let remaining = spec.ratios.length;
  spec.ratios.forEach((ratio, i) => {
    const tone = context.createOscillator(),
      gain = context.createGain();
    tone.type = "sine";
    tone.frequency.setValueAtTime(spec.frequency * ratio, now);
    tone.frequency.exponentialRampToValueAtTime(
      spec.frequency * ratio * 0.985,
      now + spec.duration,
    );
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, volume * spec.levels[i]),
      now + 0.005,
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, now + spec.duration);
    tone.connect(gain).connect(context.destination);
    tone.onended = () => {
      tone.disconnect();
      gain.disconnect();
      if (--remaining === 0) ended();
    };
    tone.start(now);
    tone.stop(now + spec.duration + 0.01);
  });
}
