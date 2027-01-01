import catalog from "../../content/catalog.json";
import { CONTENT_REVISION, PROTOCOL, type BossId } from "./protocol.ts";
import { classifiedContract } from "./boss-threat.ts";

/** Bounded local migrations preserve old Practice saves. Online signatures stay strict. */
function migrateKnownPracticeBoundary(value: unknown): unknown {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  const issued = value as Record<string, unknown>;
  const oldPlayer=issued.player as Record<string,unknown>|undefined;
  if ((issued.protocolVersion === 152 && issued.contentRevision === '14cb5ba6553bc0199a145eedde113aba76e459e81b9093de43a4f7492c362d34') ||
      (issued.protocolVersion === 151 && issued.contentRevision === 'd70d807bf555bc8a45cd9cb7f6b78d9b96791a429a38a660e03b04cb5109d9e5') ||
      (issued.protocolVersion === 150 && issued.contentRevision === 'cf3bf870cb39c84753ce6f62da1063148c1519f24e347410aa7cd7f4413688a5') ||
      (issued.protocolVersion === 149 && issued.contentRevision === 'cbe33e84c32ad4cb70846fc86aabbee6b3966d8274f37577f075dc4ad3066f18') ||
      (issued.protocolVersion === 148 && issued.contentRevision === '0a362ea673d9e22f8ca053cd13c2fee3b59a8f476cd7a6ba386ae59a7b6a8a60') ||
      (issued.protocolVersion === 147 && issued.contentRevision === '00a1cd602eceecd16a7b58f48c66f7b3a60158ac7c65cea9ef13c9f6e0029582') ||
      (issued.protocolVersion === 146 && issued.contentRevision === '3859b0405f5ddbe8449daa9c43750613212eb7f5cf205a89a82fac62439352fa') ||
      (issued.protocolVersion === 145 && issued.contentRevision === 'b032dca8571a7e8d72955525c36fbd0c4b4f29553c1131fad604c34b56b01995') ||
      (issued.protocolVersion === 144 && issued.contentRevision === '84bdef1868fdb0ef1a777f3a9c92c60b3ad4ba3e13317beeb9e3fae6f0af8fdc') ||
      (issued.protocolVersion === 143 && issued.contentRevision === '5d84b8188ab6dbfbe4a6e6d11ff7007039582ebccab29dcfd3b7ee37f97fd60d') ||
      (issued.protocolVersion === 142 && issued.contentRevision === 'f8efdf963f569e008093995d18ebbed0f2085470c42fc25c2d61595cb59a146b') ||
      (issued.protocolVersion === 141 && issued.contentRevision === 'eea1988cfa831f1c6875b52ff9423af8c700de3e9fb7f1807cb87ee94e43d2ad') ||
      (issued.protocolVersion === 140 && issued.contentRevision === 'fb029872b588fe9e33505ec2c590cee921398eaeeae485294e6092096390cee8') ||
      (issued.protocolVersion === 139 && issued.contentRevision === 'c7f6df90e7588a3f1e3944e13e957b61332c3bce2a9e8a2bc189e3b29c344f19') ||
      (issued.protocolVersion === 138 && issued.contentRevision === '071d274f07b6ed2800c6b11119d6182aa027126ef61fc440fa390d9dd53b96a4') ||
      (issued.protocolVersion === 137 && issued.contentRevision === 'b25d8c8a946199aa3dba32be9401688305280101477b1e7af9b83169fccc14b7') ||
      (issued.protocolVersion === 136 && issued.contentRevision === '2df3c079fa8dfc08a4ef814f38e71b9679f067ba34bfb4c01f09217bb143b270') ||
      (issued.protocolVersion === 135 && issued.contentRevision === 'e7d5ec54260655599ad2bbfdcea275dd8ab57e437bd178c921ccbb6acf718731') ||
      (issued.protocolVersion === 134 && issued.contentRevision === '8dea95df0327f1c8c5053bbd28714ac50f421ae26787b52cbdf2c9023b671524') ||
      (issued.protocolVersion === 133 && issued.contentRevision === '374734849c7139c40836e2e1fc5fef64f6ee83759c794c7ec4a6c920d21ef27d') ||
      (issued.protocolVersion === 132 && issued.contentRevision === '005c6e0f9c8969099b0def9dd6152557248edd7a45474d2bd67415a4c17a4bfe') ||
      (issued.protocolVersion === 131 && issued.contentRevision === '6205636b87a2e9e33590a69bc45719be0d6f555a9fb9df7898555d73728c1b13') ||
      (issued.protocolVersion === 130 && issued.contentRevision === '1f887c46a55b65b8ce3c3ab6ff9ec627b70d2ac96ce8c563f0d64bd6291db5e8') ||
      (issued.protocolVersion === 129 && issued.contentRevision === '8d71ebe42ed06299bfd969d353484e2690cee3adb65b02f14d6fe633be0b810d') ||
      (issued.protocolVersion === 128 && issued.contentRevision === '59adebf702ed90dfc418f8cf3d282b60a6a67aaf2fc12e7cdb5cff13db987849') ||
      (issued.protocolVersion === 127 && issued.contentRevision === '1db531c171eac77b806b1259f052b92be5905e837203a43891586d3ae376aa67') ||
      (issued.protocolVersion === 126 && issued.contentRevision === 'bef150c35f58555576b50bdde3bc599a42baf01a909da030b9d2702f5d0960ef') ||
      (issued.protocolVersion === 125 && issued.contentRevision === '9d1c30adeb8a49ee5589c0b1cd5510ec49830a7231a13fdb886ed6ad3ed45cbe') ||
      (issued.protocolVersion === 124 && issued.contentRevision === '062a81731b0e0ca68e8879f4c09e6e5086e6b0d0de34eca4ba5cdfa1188ee9ad') ||
      (issued.protocolVersion === 123 && issued.contentRevision === 'e6e0607a935792087f74dc06c3dd0db14185cec3545ea233b5a0c985d584f8fc') ||
      (issued.protocolVersion === 122 && issued.contentRevision === '3f56a55f8c1b2d700812c26f8c84c2e2c26ad8bd48cd8f61b05d35c697407403') ||
      (issued.protocolVersion === 121 && issued.contentRevision === '13f0d33301d77baea845c3cbf93ae1965651cae0c924afffdc3a8361118b985a') ||
      (issued.protocolVersion === 120 && issued.contentRevision === 'c3aa0a63250f9dfb20482d1464af3f785947b5b1355cfcc7c094685886ead00f') ||
      (issued.protocolVersion === 119 && issued.contentRevision === '9f82c5dd27ba1f3488fa4b9fcf57c424fe5825d4a853e747e67a7a2529b8aa99') ||
      (issued.protocolVersion === 118 && issued.contentRevision === 'f0669d1f3d2296b59223010f9149046cae8c9035ef0666532dad3f4cc0e04492') ||
      (issued.protocolVersion === 117 && issued.contentRevision === '7da1d4c9df1c0cdbb7ee4e9b2a53667f5cded8345719f2f04d591db90db73e85') ||
      (issued.protocolVersion === 116 && issued.contentRevision === '092b131df3ecf1236eafdef683479cde635a84329715e8ba15acbe5122c21eec') ||
      (issued.protocolVersion === 115 && issued.contentRevision === 'd1b3e19314cd895ee67c328aac8d3f37e12447edff5b4ad0ef7e7b86efbddde2') ||
      (issued.protocolVersion === 114 && issued.contentRevision === '7be1070bdde2e5e7d48d706cb7e8747716b7af5ab887e8428dcbc85a60bea0c4') ||
      (issued.protocolVersion === 113 && issued.contentRevision === '5726b3bfecc0c8470ab794e062e1854ed1e7d6ecd6b0ff71e80f8c6ed36eb459') ||
      (issued.protocolVersion === 112 && issued.contentRevision === 'ca0424b791ef3363fb5f8b12a000389c6b3a6ba4b44a21bdab402028c3774748') ||
      (issued.protocolVersion === 111 && issued.contentRevision === '21d4da5bbf9f3f7ccd94f7961e1013d70d6d067e83355b19b6449f2d6e395519') ||
      (issued.protocolVersion === 110 && issued.contentRevision === '059702f831d9889b03f5fccd3a15556a25f401aa44216f28ad6d7635fd30b818') ||
      (issued.protocolVersion === 109 && issued.contentRevision === '7f31b74a3575f9cada3e54cbe9184506a30358eff61c6db94fb68890bf81cd63') ||
      (issued.protocolVersion === 108 && issued.contentRevision === '9d0e2d3fe667af2dcae7c8d360acccf66ada55d537b8581af8b350275cd22b43') ||
      (issued.protocolVersion === 107 && issued.contentRevision === 'abe6a906779df2f3302a4d34acd23a8a650ddbf2b5d24ff211d3b55a562efa40')) {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1","assassin-crossing-writ-1","assassin-mark-hunter-canted-cutoff-1","assassin-mark-hunter-transfer-writ-1","bard-call-and-response-1","bard-conductor-side-stage-1","bard-conductor-reprise-1","bard-mourning-measure-1","bard-lament-cross-verse-1","bard-lament-closing-chord-1","bard-false-entrance-1","bard-misdirection-wrong-door-1","bard-misdirection-second-entrance-1","swordsman-held-edge-1","swordsman-measured-turn-edge-1","swordsman-measured-second-line-1","swordsman-drawn-reply-1","swordsman-counterstroke-needle-return-1","swordsman-counterstroke-back-answer-1","swordsman-passing-cut-1","swordsman-pursuit-through-step-1","swordsman-pursuit-crossing-step-1","summoner-cohort-drive-1","summoner-cohort-cross-orders-1","summoner-cohort-relay-orders-1","summoner-mending-bond-1","summoner-bond-close-stitch-1","summoner-bond-homeward-thread-1","summoner-set-the-line-1","summoner-walking-rank-1","summoner-quarter-turn-1","ranger-sight-draw-1","ranger-rolling-nock-1","ranger-change-bearing-1","ranger-read-the-sign-1","ranger-trail-stakes-1","ranger-backtrack-1","ranger-re-stake-1","ranger-pivot-stake-1","ranger-short-lash-1","alchemist-flash-reaction-1","alchemist-short-wick-1","alchemist-vent-cap-1","alchemist-stow-flask-1","alchemist-brew-latch-1","alchemist-throw-latch-1","alchemist-set-dressing-1","alchemist-shared-roll-1","alchemist-quick-knot-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 106 && issued.contentRevision === '2b250e6990008a4eb6050f389037ea022b42c12417d0f2bfef5157c205f763b7') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1","assassin-crossing-writ-1","assassin-mark-hunter-canted-cutoff-1","assassin-mark-hunter-transfer-writ-1","bard-call-and-response-1","bard-conductor-side-stage-1","bard-conductor-reprise-1","bard-mourning-measure-1","bard-lament-cross-verse-1","bard-lament-closing-chord-1","bard-false-entrance-1","bard-misdirection-wrong-door-1","bard-misdirection-second-entrance-1","swordsman-held-edge-1","swordsman-measured-turn-edge-1","swordsman-measured-second-line-1","swordsman-drawn-reply-1","swordsman-counterstroke-needle-return-1","swordsman-counterstroke-back-answer-1","swordsman-passing-cut-1","swordsman-pursuit-through-step-1","swordsman-pursuit-crossing-step-1","summoner-cohort-drive-1","summoner-cohort-cross-orders-1","summoner-cohort-relay-orders-1","summoner-mending-bond-1","summoner-bond-close-stitch-1","summoner-bond-homeward-thread-1","summoner-set-the-line-1","summoner-walking-rank-1","summoner-quarter-turn-1","ranger-sight-draw-1","ranger-rolling-nock-1","ranger-change-bearing-1","ranger-read-the-sign-1","ranger-trail-stakes-1","ranger-backtrack-1","ranger-re-stake-1","ranger-pivot-stake-1","ranger-short-lash-1","alchemist-flash-reaction-1","alchemist-short-wick-1","alchemist-vent-cap-1","alchemist-stow-flask-1","alchemist-brew-latch-1","alchemist-throw-latch-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 105 && issued.contentRevision === '56a4fa7f894f7c68a82495dfb2a8e55c07f1ed72d5bb1f5090a0c1c4dfc1f3c2') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1","assassin-crossing-writ-1","assassin-mark-hunter-canted-cutoff-1","assassin-mark-hunter-transfer-writ-1","bard-call-and-response-1","bard-conductor-side-stage-1","bard-conductor-reprise-1","bard-mourning-measure-1","bard-lament-cross-verse-1","bard-lament-closing-chord-1","bard-false-entrance-1","bard-misdirection-wrong-door-1","bard-misdirection-second-entrance-1","swordsman-held-edge-1","swordsman-measured-turn-edge-1","swordsman-measured-second-line-1","swordsman-drawn-reply-1","swordsman-counterstroke-needle-return-1","swordsman-counterstroke-back-answer-1","swordsman-passing-cut-1","swordsman-pursuit-through-step-1","swordsman-pursuit-crossing-step-1","summoner-cohort-drive-1","summoner-cohort-cross-orders-1","summoner-cohort-relay-orders-1","summoner-mending-bond-1","summoner-bond-close-stitch-1","summoner-bond-homeward-thread-1","summoner-set-the-line-1","summoner-walking-rank-1","summoner-quarter-turn-1","ranger-sight-draw-1","ranger-rolling-nock-1","ranger-change-bearing-1","ranger-read-the-sign-1","ranger-trail-stakes-1","ranger-backtrack-1","ranger-re-stake-1","ranger-pivot-stake-1","ranger-short-lash-1","alchemist-flash-reaction-1","alchemist-short-wick-1","alchemist-vent-cap-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 104 && issued.contentRevision === '0bb3f810e7267ddf040b14d3a3a9ccffada6fc9947f529cf706fa7350df1865a') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1","assassin-crossing-writ-1","assassin-mark-hunter-canted-cutoff-1","assassin-mark-hunter-transfer-writ-1","bard-call-and-response-1","bard-conductor-side-stage-1","bard-conductor-reprise-1","bard-mourning-measure-1","bard-lament-cross-verse-1","bard-lament-closing-chord-1","bard-false-entrance-1","bard-misdirection-wrong-door-1","bard-misdirection-second-entrance-1","swordsman-held-edge-1","swordsman-measured-turn-edge-1","swordsman-measured-second-line-1","swordsman-drawn-reply-1","swordsman-counterstroke-needle-return-1","swordsman-counterstroke-back-answer-1","swordsman-passing-cut-1","swordsman-pursuit-through-step-1","swordsman-pursuit-crossing-step-1","summoner-cohort-drive-1","summoner-cohort-cross-orders-1","summoner-cohort-relay-orders-1","summoner-mending-bond-1","summoner-bond-close-stitch-1","summoner-bond-homeward-thread-1","summoner-set-the-line-1","summoner-walking-rank-1","summoner-quarter-turn-1","ranger-sight-draw-1","ranger-rolling-nock-1","ranger-change-bearing-1","ranger-read-the-sign-1","ranger-trail-stakes-1","ranger-backtrack-1","ranger-re-stake-1","ranger-pivot-stake-1","ranger-short-lash-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 103 && issued.contentRevision === 'e900f18d02d10fc88a6fb62e0d90a454e1c0d6dc91070cba58b14ad957839c0b') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1","assassin-crossing-writ-1","assassin-mark-hunter-canted-cutoff-1","assassin-mark-hunter-transfer-writ-1","bard-call-and-response-1","bard-conductor-side-stage-1","bard-conductor-reprise-1","bard-mourning-measure-1","bard-lament-cross-verse-1","bard-lament-closing-chord-1","bard-false-entrance-1","bard-misdirection-wrong-door-1","bard-misdirection-second-entrance-1","swordsman-held-edge-1","swordsman-measured-turn-edge-1","swordsman-measured-second-line-1","swordsman-drawn-reply-1","swordsman-counterstroke-needle-return-1","swordsman-counterstroke-back-answer-1","swordsman-passing-cut-1","swordsman-pursuit-through-step-1","swordsman-pursuit-crossing-step-1","summoner-cohort-drive-1","summoner-cohort-cross-orders-1","summoner-cohort-relay-orders-1","summoner-mending-bond-1","summoner-bond-close-stitch-1","summoner-bond-homeward-thread-1","summoner-set-the-line-1","summoner-walking-rank-1","summoner-quarter-turn-1","ranger-sight-draw-1","ranger-rolling-nock-1","ranger-change-bearing-1","ranger-read-the-sign-1","ranger-trail-stakes-1","ranger-backtrack-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 102 && issued.contentRevision === '65e43802ff67ab7816f169ba931e1b57bccdc10506ad1557543be9f5d00c4b2b') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1","assassin-crossing-writ-1","assassin-mark-hunter-canted-cutoff-1","assassin-mark-hunter-transfer-writ-1","bard-call-and-response-1","bard-conductor-side-stage-1","bard-conductor-reprise-1","bard-mourning-measure-1","bard-lament-cross-verse-1","bard-lament-closing-chord-1","bard-false-entrance-1","bard-misdirection-wrong-door-1","bard-misdirection-second-entrance-1","swordsman-held-edge-1","swordsman-measured-turn-edge-1","swordsman-measured-second-line-1","swordsman-drawn-reply-1","swordsman-counterstroke-needle-return-1","swordsman-counterstroke-back-answer-1","swordsman-passing-cut-1","swordsman-pursuit-through-step-1","swordsman-pursuit-crossing-step-1","summoner-cohort-drive-1","summoner-cohort-cross-orders-1","summoner-cohort-relay-orders-1","summoner-mending-bond-1","summoner-bond-close-stitch-1","summoner-bond-homeward-thread-1","summoner-set-the-line-1","summoner-walking-rank-1","summoner-quarter-turn-1","ranger-sight-draw-1","ranger-rolling-nock-1","ranger-change-bearing-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 101 && issued.contentRevision === '07f4c1d5e236abd5b0af1dbfadc81f8ff06e120cdb9b4ca499b0dc72c6fbc976') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1","assassin-crossing-writ-1","assassin-mark-hunter-canted-cutoff-1","assassin-mark-hunter-transfer-writ-1","bard-call-and-response-1","bard-conductor-side-stage-1","bard-conductor-reprise-1","bard-mourning-measure-1","bard-lament-cross-verse-1","bard-lament-closing-chord-1","bard-false-entrance-1","bard-misdirection-wrong-door-1","bard-misdirection-second-entrance-1","swordsman-held-edge-1","swordsman-measured-turn-edge-1","swordsman-measured-second-line-1","swordsman-drawn-reply-1","swordsman-counterstroke-needle-return-1","swordsman-counterstroke-back-answer-1","swordsman-passing-cut-1","swordsman-pursuit-through-step-1","swordsman-pursuit-crossing-step-1","summoner-cohort-drive-1","summoner-cohort-cross-orders-1","summoner-cohort-relay-orders-1","summoner-mending-bond-1","summoner-bond-close-stitch-1","summoner-bond-homeward-thread-1","summoner-set-the-line-1","summoner-walking-rank-1","summoner-quarter-turn-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 100 && issued.contentRevision === 'e64b2e29a8b8c9eeadd62dd2771369d9c2c9c1167f376de27a58b0d9d50f743e') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1","assassin-crossing-writ-1","assassin-mark-hunter-canted-cutoff-1","assassin-mark-hunter-transfer-writ-1","bard-call-and-response-1","bard-conductor-side-stage-1","bard-conductor-reprise-1","bard-mourning-measure-1","bard-lament-cross-verse-1","bard-lament-closing-chord-1","bard-false-entrance-1","bard-misdirection-wrong-door-1","bard-misdirection-second-entrance-1","swordsman-held-edge-1","swordsman-measured-turn-edge-1","swordsman-measured-second-line-1","swordsman-drawn-reply-1","swordsman-counterstroke-needle-return-1","swordsman-counterstroke-back-answer-1","swordsman-passing-cut-1","swordsman-pursuit-through-step-1","swordsman-pursuit-crossing-step-1","summoner-cohort-drive-1","summoner-cohort-cross-orders-1","summoner-cohort-relay-orders-1","summoner-mending-bond-1","summoner-bond-close-stitch-1","summoner-bond-homeward-thread-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 99 && issued.contentRevision === '5c7f09dd80f8c185f27002701284aea7411382831815b26c444e9f500a54547f') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1","assassin-crossing-writ-1","assassin-mark-hunter-canted-cutoff-1","assassin-mark-hunter-transfer-writ-1","bard-call-and-response-1","bard-conductor-side-stage-1","bard-conductor-reprise-1","bard-mourning-measure-1","bard-lament-cross-verse-1","bard-lament-closing-chord-1","bard-false-entrance-1","bard-misdirection-wrong-door-1","bard-misdirection-second-entrance-1","swordsman-held-edge-1","swordsman-measured-turn-edge-1","swordsman-measured-second-line-1","swordsman-drawn-reply-1","swordsman-counterstroke-needle-return-1","swordsman-counterstroke-back-answer-1","swordsman-passing-cut-1","swordsman-pursuit-through-step-1","swordsman-pursuit-crossing-step-1","summoner-cohort-drive-1","summoner-cohort-cross-orders-1","summoner-cohort-relay-orders-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 98 && issued.contentRevision === '8306dd0494bdd90b32123b6b9f2d74265e0c091f2187f94b059eb2689a30dc7b') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1","assassin-crossing-writ-1","assassin-mark-hunter-canted-cutoff-1","assassin-mark-hunter-transfer-writ-1","bard-call-and-response-1","bard-conductor-side-stage-1","bard-conductor-reprise-1","bard-mourning-measure-1","bard-lament-cross-verse-1","bard-lament-closing-chord-1","bard-false-entrance-1","bard-misdirection-wrong-door-1","bard-misdirection-second-entrance-1","swordsman-held-edge-1","swordsman-measured-turn-edge-1","swordsman-measured-second-line-1","swordsman-drawn-reply-1","swordsman-counterstroke-needle-return-1","swordsman-counterstroke-back-answer-1","swordsman-passing-cut-1","swordsman-pursuit-through-step-1","swordsman-pursuit-crossing-step-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 97 && issued.contentRevision === '0b33900c06c1a5462d849727489830438664c5bb408e2e03b90c38aaa33d6c14') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1","assassin-crossing-writ-1","assassin-mark-hunter-canted-cutoff-1","assassin-mark-hunter-transfer-writ-1","bard-call-and-response-1","bard-conductor-side-stage-1","bard-conductor-reprise-1","bard-mourning-measure-1","bard-lament-cross-verse-1","bard-lament-closing-chord-1","bard-false-entrance-1","bard-misdirection-wrong-door-1","bard-misdirection-second-entrance-1","swordsman-held-edge-1","swordsman-measured-turn-edge-1","swordsman-measured-second-line-1","swordsman-drawn-reply-1","swordsman-counterstroke-needle-return-1","swordsman-counterstroke-back-answer-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 96 && issued.contentRevision === '96fe83f44e28b32fdfdb0dd8dfdf5d4e826ed9506c1f28cb7750cc0ed1ed17a3') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1","assassin-crossing-writ-1","assassin-mark-hunter-canted-cutoff-1","assassin-mark-hunter-transfer-writ-1","bard-call-and-response-1","bard-conductor-side-stage-1","bard-conductor-reprise-1","bard-mourning-measure-1","bard-lament-cross-verse-1","bard-lament-closing-chord-1","bard-false-entrance-1","bard-misdirection-wrong-door-1","bard-misdirection-second-entrance-1","swordsman-held-edge-1","swordsman-measured-turn-edge-1","swordsman-measured-second-line-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 95 && issued.contentRevision === '63da17e09a7e43e127cdc97059f0f81c20cc74dccea92e4decd22509d8a01c08') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1","assassin-crossing-writ-1","assassin-mark-hunter-canted-cutoff-1","assassin-mark-hunter-transfer-writ-1","bard-call-and-response-1","bard-conductor-side-stage-1","bard-conductor-reprise-1","bard-mourning-measure-1","bard-lament-cross-verse-1","bard-lament-closing-chord-1","bard-false-entrance-1","bard-misdirection-wrong-door-1","bard-misdirection-second-entrance-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 94 && issued.contentRevision === '8940e02bbe09ee2d1e2cf8e7859a578fb92b73837e9cfdcbb89f30105bf1331a') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1","assassin-crossing-writ-1","assassin-mark-hunter-canted-cutoff-1","assassin-mark-hunter-transfer-writ-1","bard-call-and-response-1","bard-conductor-side-stage-1","bard-conductor-reprise-1","bard-mourning-measure-1","bard-lament-cross-verse-1","bard-lament-closing-chord-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 93 && issued.contentRevision === 'dd7833eb6cab7b2d1d233e8d05be5ea4e049c2fdff80dcd33d84fa56a5ed32a4') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1","assassin-crossing-writ-1","assassin-mark-hunter-canted-cutoff-1","assassin-mark-hunter-transfer-writ-1","bard-call-and-response-1","bard-conductor-side-stage-1","bard-conductor-reprise-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 92 && issued.contentRevision === '2f0f32426186c4cabb75d229b01a8dcbcc18ddcdcec0f1436a6a26e92bad0d8b') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1","assassin-crossing-writ-1","assassin-mark-hunter-canted-cutoff-1","assassin-mark-hunter-transfer-writ-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 91 && issued.contentRevision === '448522105b115dd46ff6f8c80d25c980f988c7bade981dc66abd4326832ce461') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1","assassin-slip-route-1","assassin-infiltrator-footstep-relay-1","assassin-infiltrator-threshold-echo-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 90 && issued.contentRevision === '2ab4ebd473cba67322891a4996de0596c9e04ffc6eeffb0600f4a648c3230a7d') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1","assassin-called-opening-1","assassin-duelist-passing-cut-1","assassin-duelist-counterturn-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 89 && issued.contentRevision === '868983b908277d7fd5025837c1f9c9b40fb7aeb213cb0c77279941237f43a259') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1","mage-fuse-seal-1","mage-volatile-shunt-fuse-1","mage-volatile-twin-vent-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 88 && issued.contentRevision === 'c5ceaa2e26561436fec7c715bbe32d4031ff3ee6195cb758a1b8bd464d2fa022') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1","mage-waymark-return-1","mage-spatial-hold-trace-1","mage-spatial-side-landing-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 87 && issued.contentRevision === '3a77cf3d6bb196bbff0743e988a18928e39bf4acf899dfc4a3c1b24103b7c3b1') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1","mage-pivot-sigil-1","mage-binding-fixed-angle-1","mage-binding-reverse-face-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 86 && issued.contentRevision === '6804a534edddc489675628e35eaf6745c42c296bb8a2a167141547c6bbce324d') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1","medic-precaution-wrap-1","medic-preventive-doorstep-kit-1","medic-preventive-layered-wrap-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 85 && issued.contentRevision === '5c38a80c4d8992fc97b7d81f86b9e236c1d1f2f61d4a7282616b2f7289763ed6') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1","medic-rescue-run-1","medic-response-switchback-1","medic-response-moving-handoff-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 84 && issued.contentRevision === '5efdcb282f139fc46d075048751a8e9a2825ac487adff68c6fe2408a3443c1fc') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1","medic-surgery-tie-off-1","medic-surgery-wrapped-dressing-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 83 && issued.contentRevision === '1719985fd93fc79e682a2196cecd551e63e4485cb91fd6c77f3b4e7ec1dd810e') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1","medic-field-dressing-1","medic-surgery-steady-step-1","medic-surgery-set-aside-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 82 && issued.contentRevision === '663f1d96303acfc83cfa9f8964526357319bf947c9d27a6d76ade871a1fc9b49') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1","tank-interceptor-return-crossing-1","tank-interceptor-offset-brace-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 81 && issued.contentRevision === '9aeb7546f78fb0e13b9072bff0aab7510a89b7c0845c15038fa088646273f08f') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1","tank-bulwark-folded-setdown-1","tank-bulwark-side-port-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 80 && issued.contentRevision === '563e4fba3657c0847b0211980c6b9aedf1c471c9876b65cd547c07d296d7e258') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1","tank-gate-signal-relief-1","tank-gate-signal-countermarch-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 79 && issued.contentRevision === 'd784e4ab3aab24a08c50ca8d1bb8b63cb18c2bfea3337ae5818beb6bd144ece0') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1","tank-gate-signal-1","tank-gate-signal-split-1","tank-gate-signal-corner-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 78 && issued.contentRevision === '6472614e137114fdb043bdbdff2952997932aba352e449a70508adfe3f5b4647') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1","tank-interceptor-1","tank-interceptor-crossing-1","tank-interceptor-standfast-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 77 && issued.contentRevision === '44b615d4bdf78e469135ba5c30b84a0af5c07b0681c46856227daf633e9347be') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1","tank-bulwark-carry-1","tank-bulwark-pivot-1","tank-bulwark-port-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 76 && issued.contentRevision === '345593d5c0275ad0d5c4a794e08cc1e7d7646e8ae8c597644d47f40540376848') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1","heavy-linework-guide-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 75 && issued.contentRevision === '912c760975a4e284f19941e658c3724a62a050012453f6b7f3905f539df45d3e') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1","heavy-linework-reserve-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 74 && issued.contentRevision === 'a7874267d15e45143a83ac286f78a3a2c79c0964bea0b033fff3f86915c9f0d1') {
    const editionSkills = ["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1","heavy-linework-1","heavy-linework-yoke-1","heavy-linework-sheave-1"];
    const generalSkills = ["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    const ownsLaterSkill = Array.isArray(oldPlayer?.skills) && oldPlayer.skills.some(id =>
      (catalog.specializationSkills.some(s => s.id === id) && !editionSkills.includes(String(id))) ||
      (catalog.generalSkills.some(s => s.id === id) && !generalSkills.includes(String(id))),
    );
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true ||
      issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 ||
      !oldPlayer || ownsLaterSkill) throw Error('versionMismatch');
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion: PROTOCOL };
  }
  if(issued.protocolVersion===73&&issued.contentRevision==='9dc09a2d8243caf47ed6f3c9b1f4140814e24a7b482040d34538d0056c0cbce2'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1","heavy-traverse-lanyard-1"],generalSkills=["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>(catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))||(catalog.generalSkills.some(s=>s.id===id)&&!generalSkills.includes(String(id))))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===72&&issued.contentRevision==='cc0f92021ec2a1bb9d0b82a4a85bc6bc6f026655a90d77ae3362f36da929fba4'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1","heavy-traverse-keyed-1","heavy-traverse-open-1"],generalSkills=["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>(catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))||(catalog.generalSkills.some(s=>s.id===id)&&!generalSkills.includes(String(id))))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===71&&issued.contentRevision==='76410d1cca4ce1874da61acf3fefa6c359720b62452411c172b2b4f86f788de2'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1","heavy-traverse-clutch-1"],generalSkills=["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>(catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))||(catalog.generalSkills.some(s=>s.id===id)&&!generalSkills.includes(String(id))))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===70&&issued.contentRevision==='f28e23fd7430e62d25e262869eadc77f945e62f821c473c638a9b8faefcef589'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1","heavy-traverse-1","heavy-traverse-spade-1","heavy-traverse-floating-1"],generalSkills=["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>(catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))||(catalog.generalSkills.some(s=>s.id===id)&&!generalSkills.includes(String(id))))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===69&&issued.contentRevision==='df1b63cc4adf21486fe0e142275b7b7634798f274f6e11de6f737ea0340feb28'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1","heavy-flak-seam-1"],generalSkills=["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>(catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))||(catalog.generalSkills.some(s=>s.id===id)&&!generalSkills.includes(String(id))))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===68&&issued.contentRevision==='172934435baf5582387756d83e3bfc10872847bbd3e74087497b1206656bcf2c'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1","heavy-flak-running-1","heavy-flak-hanging-1"],generalSkills=["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>(catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))||(catalog.generalSkills.some(s=>s.id===id)&&!generalSkills.includes(String(id))))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===67&&issued.contentRevision==='b3945ea273e982b3eb64d95fb278fd4fb2806ce74406fbcb6bb5148f5a683a38'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1","heavy-flak-1","heavy-flak-compact-1","heavy-flak-frontal-1","heavy-flak-command-1"],generalSkills=["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>(catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))||(catalog.generalSkills.some(s=>s.id===id)&&!generalSkills.includes(String(id))))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===66&&issued.contentRevision==='1733aa5ad71626b1c2d08231f4fa1c3ebc87ec72cbd4e5eff60c3ddc96e86c9a'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1","soldier-sniper-withdrawal-1"],generalSkills=["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>(catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))||(catalog.generalSkills.some(s=>s.id===id)&&!generalSkills.includes(String(id))))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===65&&issued.contentRevision==='b63c012f16073da48f623c3bee255bbb42126545f831e6c9e5ce4053fabee052'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1","soldier-sniper-rest-1"],generalSkills=["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>(catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))||(catalog.generalSkills.some(s=>s.id===id)&&!generalSkills.includes(String(id))))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===64&&issued.contentRevision==='dc74b9f4d60656db95f0ccaac4b73cda247cc9834370ddbc21df222fcd76e8b9'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1","soldier-sniper-bore-1"],generalSkills=["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>(catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))||(catalog.generalSkills.some(s=>s.id===id)&&!generalSkills.includes(String(id))))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===63&&issued.contentRevision==='ab9c05008157f8aa069f47c7f23cb022622f0d0ef6be51424ae5ce2b91cc6230'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1","soldier-sniper-carry-1","soldier-sniper-clear-1"],generalSkills=["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>(catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))||(catalog.generalSkills.some(s=>s.id===id)&&!generalSkills.includes(String(id))))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===62&&issued.contentRevision==='dbed606e76c6a9eca213580505238a0b82ee041ec1590264b062e614928ae14c'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1","soldier-sniper-1"],generalSkills=["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>(catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))||(catalog.generalSkills.some(s=>s.id===id)&&!generalSkills.includes(String(id))))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===61&&issued.contentRevision==='8cc259ca145f72fd2492e1e1f7576e567fb41a903fc1a8e7fb5fda042379e37f'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1","soldier-grenadier-1","soldier-grenadier-skim-1","soldier-grenadier-contact-1","soldier-grenadier-pitch-1","soldier-grenadier-pin-1","soldier-grenadier-sling-1","soldier-grenadier-kick-1","soldier-grenadier-return-1"],generalSkills=["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>(catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))||(catalog.generalSkills.some(s=>s.id===id)&&!generalSkills.includes(String(id))))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===60&&issued.contentRevision==='4ab2898a2eb9f7f6b6041753cac7a7d6a2ebc7581e6256e79e9858c95567d232'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1","soldier-marksman-reserve-1","soldier-marksman-relay-1","soldier-marksman-twin-1"],generalSkills=["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>(catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))||(catalog.generalSkills.some(s=>s.id===id)&&!generalSkills.includes(String(id))))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===59&&issued.contentRevision==='87a0e537a0bb27015572bd340c9761b1a05298d8c6250817a25d5011433b144f'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1","soldier-marksman-carom-1","soldier-marksman-line-1","soldier-marksman-pair-1"],generalSkills=["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>(catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))||(catalog.generalSkills.some(s=>s.id===id)&&!generalSkills.includes(String(id))))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===58&&issued.contentRevision==='78d78be91de271588e2c3a35baac583f5f2f93412a89160bff3b58832c4c13f7'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1","soldier-marksman-1"];
    const generalSkills=["general-sprint","general-double-dash","general-brake-step","general-course-correction"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>(catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))||(catalog.generalSkills.some(s=>s.id===id)&&!generalSkills.includes(String(id))))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===57&&issued.contentRevision==='d86d223b830a1bd0a75ad54e5fa4ee1b69075313e05d32502c12672559ffb4cd'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1","soldier-skirmisher-ready-1","soldier-skirmisher-volley-1"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>catalog.specializationSkills.some(skill=>skill.id===id)&&!editionSkills.includes(String(id)))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===56&&issued.contentRevision==='833b5a88a27000579adf2b9d5c12f113805d83184eb99dae71f9fba8cbf6a2fd'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1","soldier-skirmisher-drill-1","soldier-skirmisher-roving-1"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===55&&issued.contentRevision==='da03a1304940cf65d0a3298fba1c5e4d84c53a199203f0e3f4c42081c9ec3de6'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1","soldier-skirmisher-1","soldier-skirmisher-advance-1","soldier-skirmisher-rear-1"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===54&&issued.contentRevision==='d7aea7cb50f954a88d02ff12291808900bbd00d1e4445c4e0af2655168132510'){
    const editionSkills=["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1","engineer-builder-1","engineer-builder-longspan-1","engineer-builder-wings-1","engineer-builder-hinge-1","engineer-builder-repair-1","engineer-builder-linked-1","engineer-builder-survey-1","engineer-builder-redoubt-1"];
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>catalog.specializationSkills.some(s=>s.id===id)&&!editionSkills.includes(String(id)))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.contentRevision!==CONTENT_REVISION&&Array.isArray(oldPlayer?.skills)&&oldPlayer.skills.some(id=>String(id).startsWith('engineer-builder-')))throw Error('versionMismatch');
  if(issued.protocolVersion===53&&issued.contentRevision==='2bcf8d4f883afe0a674ea23066435376c1cc97631de03dff74dadb4cfe373fea'){
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>catalog.specializationSkills.some(s=>s.id===id)&&!["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1","engineer-traps-wire-1","engineer-traps-switch-1","engineer-traps-key-1","engineer-traps-casings-1","engineer-traps-haul-1","engineer-traps-corridor-1"].includes(String(id)))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===52&&issued.contentRevision==='1d1292a7442e6eeab687739ce510eba46fd061ae087abd3d8ff51d2f0b7e0186'){
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>catalog.specializationSkills.some(s=>s.id===id)&&!["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1"].includes(String(id)))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.contentRevision!==CONTENT_REVISION&&Array.isArray(oldPlayer?.skills)&&oldPlayer.skills.some(id=>['general-brake-step','general-course-correction'].includes(String(id))))throw Error('versionMismatch');
  if(issued.protocolVersion===51&&issued.contentRevision==='9b4db7927068a0b75ba0d915094354eb66102090eeed913b8d013e3c9459233f'){
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>catalog.specializationSkills.some(s=>s.id===id)&&!["engineer-machinery-1","engineer-traps-1","engineer-machinery-anchor-1","engineer-machinery-survey-1","engineer-machinery-coil-1","engineer-machinery-prism-1","engineer-machinery-salvage-1","engineer-machinery-convergence-1"].includes(String(id)))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  // The issued two-pathway edition already owns its skills and chapter proofs.
  // A local safe boundary carries no live constructs; preserve that ownership.
  if([49,50].includes(issued.protocolVersion as number)&&issued.contentRevision==='a6a17f1935ebd8e91d8d5916a7c8ee920190e13bc42a07e09dec98723e94390f'){
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!oldPlayer||(Array.isArray(oldPlayer.skills)&&oldPlayer.skills.some(id=>catalog.specializationSkills.some(s=>s.id===id)&&!['engineer-machinery-1','engineer-traps-1'].includes(String(id)))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.contentRevision!==CONTENT_REVISION&&Array.isArray(oldPlayer?.skills)&&oldPlayer.skills.some(id=>catalog.specializationSkills.some(node=>node.id===id)))throw Error('versionMismatch');
  if(issued.protocolVersion===48&&issued.contentRevision==='1dd8789a6050eac2ca2f677bc15a8cdbfafaf78d73226d5be7cfbfc3ed70ba04'){
    const p=issued.player as Record<string,unknown>|undefined;
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!p||(Array.isArray(p.skills)&&p.skills.some(s=>typeof s==='string'&&['engineer-machinery-1','engineer-traps-1'].includes(s))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===48&&issued.contentRevision==='8bda5e247f3df132a9c80f244fd8a7c2b3eaf468e2c6a8927f87a35937fbe110'){
    const p=issued.player as Record<string,unknown>|undefined;
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!p||!['soldier','medic','heavy','tank','mage','engineer','assassin','bard','swordsman','summoner','ranger'].includes(String(p.classId))||(Array.isArray(p.skills)&&p.skills.some(s=>typeof s==='string'&&s.startsWith('alchemist-'))))throw Error('versionMismatch');
    // This issued chapter already has identity and proofs. Preserve them unchanged.
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===48&&issued.contentRevision==='f099f438f83d4f79da2fd18bc8cd680e3e8616e5febb50d7b78609b47d09bb32'){
    const p=issued.player as Record<string,unknown>|undefined;
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!p||!['soldier','medic','heavy','tank','mage','engineer','assassin','bard','swordsman','summoner'].includes(String(p.classId))||(Array.isArray(p.skills)&&p.skills.some(s=>typeof s==='string'&&s.startsWith('ranger-'))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if(issued.protocolVersion===47&&issued.contentRevision==='e74efafe14d4694ef9afd8ea6df038c3fd0e697e4b6d5039f9a6d70173c8b6bd'){
    const p=issued.player as Record<string,unknown>|undefined;
    if(issued.schemaVersion!==1||issued.practiceOnly!==true||issued.serverOnly===true||issued.players!==undefined||issued.transactions!==undefined||JSON.stringify(issued).length>32768||!p||!['soldier','medic','heavy','tank','mage','engineer','assassin','bard','swordsman'].includes(String(p.classId))||(Array.isArray(p.skills)&&p.skills.some(s=>typeof s==='string'&&s.startsWith('summoner-'))))throw Error('versionMismatch');
    return {...issued,contentRevision:CONTENT_REVISION,protocolVersion:PROTOCOL};
  }
  if (issued.protocolVersion === 47 && issued.contentRevision === '85c266d3bbb2457910b5237bbab3769bd1ada06014d39ded5eefe5854e5392cb') {
    const p = issued.player as Record<string, unknown> | undefined;
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true || issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 || !p || !['soldier','medic','heavy','tank','mage','engineer','assassin','bard'].includes(String(p.classId)) || (Array.isArray(p.skills) && p.skills.some((s) => typeof s === 'string' && s.startsWith('swordsman-')))) throw Error('versionMismatch');
    // Preserve the issued eight-class chapter state; do not create a new proof.
    return {...issued, contentRevision: CONTENT_REVISION, protocolVersion:PROTOCOL};
  }
  if (issued.protocolVersion === 47 && issued.contentRevision === '5b8c858463c86d7e5d2fb70a547dd95ddcb5c38e20be547c39c4f1707e31e779') {
    const p = issued.player as Record<string, unknown> | undefined;
    if (issued.schemaVersion !== 1 || issued.practiceOnly !== true || issued.serverOnly === true || issued.players !== undefined || issued.transactions !== undefined || JSON.stringify(issued).length > 32768 || !p || !['soldier','medic','heavy','tank','mage','engineer','assassin'].includes(String(p.classId)) || (Array.isArray(p.skills) && p.skills.some((s) => typeof s === 'string' && s.startsWith('bard-'))))
      throw Error('versionMismatch');
    // This issued version already had chapter proofs. Preserve them; mint nothing.
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion:PROTOCOL };
  }
  if(issued.contentRevision!==CONTENT_REVISION && (issued.chapter!==undefined ||
    (issued.settings && typeof issued.settings==='object' && Object.hasOwn(issued.settings,'storyChapterId'))))throw Error('versionMismatch');
  if (
    issued.protocolVersion === 47 &&
    (issued.contentRevision === "fd913548f72bfaea33f52a16821f786491d647c10677d8c8957b248c2da799db" || issued.contentRevision === "1707fd9bd432dfb24107300944b99e70bcbe8a5e05077ddebaf0c2907013a1b1" || issued.contentRevision ===
      "e80e0f1d1bd444b1c5d16fae4c7aae322b31bcac70ac180b74964f6ba0326b48" ||
      issued.contentRevision ===
        "77b0d920d24b5f96e422f6697e8346e04cc88159920954261508b30d878d0264")
  ) {
    if (
      issued.schemaVersion !== 1 ||
      issued.practiceOnly !== true ||
      issued.serverOnly === true ||
      issued.players !== undefined ||
      issued.transactions !== undefined ||
      JSON.stringify(issued).length > 32768
    )
      throw Error("versionMismatch");
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion:PROTOCOL };
  }
  if (
    issued.protocolVersion === 47 &&
    issued.contentRevision ===
      "f464a132bbc18083c5780239f18f24ff447a5be87de3e64db22d6881e7793290"
  ) {
    if (
      issued.schemaVersion !== 1 ||
      issued.practiceOnly !== true ||
      issued.serverOnly === true ||
      issued.players !== undefined ||
      issued.transactions !== undefined ||
      JSON.stringify(issued).length > 32768
    )
      throw Error("versionMismatch");
    return { ...issued, contentRevision: CONTENT_REVISION, protocolVersion:PROTOCOL };
  }
  if (
    Number(issued.protocolVersion) <= 46 &&
    issued.settings &&
    typeof issued.settings === "object" &&
    Object.hasOwn(issued.settings, "freePlay")
  )
    throw Error("versionMismatch");
  if (
    Number(issued.protocolVersion) <= 45 &&
    issued.settings &&
    typeof issued.settings === "object" &&
    (issued.settings as Record<string, unknown>).mode === "story"
  )
    throw Error("versionMismatch");
  if (
    issued.protocolVersion === 46 &&
    issued.contentRevision ===
      "31bcd58adcfd8d9d1d76fc23b484237e68c266a513f2dedb2571f8a09067e131"
  ) {
    if (
      issued.schemaVersion !== 1 ||
      issued.practiceOnly !== true ||
      issued.serverOnly === true ||
      issued.players !== undefined ||
      issued.transactions !== undefined ||
      JSON.stringify(issued).length > 32768
    )
      throw Error("versionMismatch");
    return {
      ...issued,
      protocolVersion: PROTOCOL,
      contentRevision: CONTENT_REVISION,
    };
  }
  if (
    issued.protocolVersion === 46 &&
    issued.contentRevision ===
      "22f660b0d378316283eb081b458adcc4cd827f7465d9089ed9146ab2ac242c9c"
  ) {
    if (
      issued.schemaVersion !== 1 ||
      issued.practiceOnly !== true ||
      issued.serverOnly === true ||
      issued.players !== undefined ||
      issued.transactions !== undefined ||
      JSON.stringify(issued).length > 32768
    )
      throw Error("versionMismatch");
    return {
      ...issued,
      protocolVersion: PROTOCOL,
      contentRevision: CONTENT_REVISION,
    };
  }
  if (
    issued.protocolVersion === 45 &&
    issued.contentRevision ===
      "fd77a95b869f368f49ce988f613db276385c45843e0152c69c3c67e13683a97b"
  ) {
    if (
      issued.schemaVersion !== 1 ||
      issued.practiceOnly !== true ||
      issued.serverOnly === true ||
      issued.players !== undefined ||
      issued.transactions !== undefined ||
      JSON.stringify(issued).length > 32768
    )
      throw Error("versionMismatch");
    return {
      ...issued,
      protocolVersion: PROTOCOL,
      contentRevision: CONTENT_REVISION,
    };
  }
  if (
    issued.protocolVersion === 45 &&
    issued.contentRevision ===
      "5a4ffd871d1880ccb681aee1faa5e51a664385752977fa7a136b50d44c7c6927"
  ) {
    if (
      issued.schemaVersion !== 1 ||
      issued.practiceOnly !== true ||
      issued.serverOnly === true ||
      issued.players !== undefined ||
      issued.transactions !== undefined ||
      JSON.stringify(issued).length > 32768
    )
      throw Error("versionMismatch");
    return {
      ...issued,
      protocolVersion: PROTOCOL,
      contentRevision: CONTENT_REVISION,
    };
  }
  if (
    issued.protocolVersion === 44 &&
    [
      "39fd34dfd7530860d0ecfad5d7e86361438fae9bd3ac93881ec4fe51a3974322",
      "15da4f590d2f2041f065732e48498551543beab9818f1f187df710d5de521d34",
    ].includes(String(issued.contentRevision))
  ) {
    if (
      issued.schemaVersion !== 1 ||
      issued.practiceOnly !== true ||
      issued.serverOnly === true ||
      issued.players !== undefined ||
      issued.transactions !== undefined ||
      JSON.stringify(issued).length > 32768
    )
      throw Error("versionMismatch");
    return {
      ...issued,
      protocolVersion: PROTOCOL,
      contentRevision: CONTENT_REVISION,
    };
  }
  if (
    issued.protocolVersion === 43 ||
    issued.protocolVersion === 42 ||
    issued.protocolVersion === 41 ||
    issued.protocolVersion === 40 ||
    issued.protocolVersion === 39
  ) {
    if (
      issued.schemaVersion !== 1 ||
      (issued.contentRevision !== CONTENT_REVISION &&
        issued.contentRevision !==
          "1ae4988671b4316e028ed42c6a9cd63c2efa26f046debad2fb75b8e1fc8e7f6d") ||
      issued.practiceOnly !== true ||
      issued.serverOnly === true ||
      issued.players !== undefined ||
      issued.transactions !== undefined ||
      JSON.stringify(issued).length > 32768
    )
      throw Error("versionMismatch");
    return {
      ...issued,
      protocolVersion: PROTOCOL,
      contentRevision: CONTENT_REVISION,
    };
  }
  if (issued.protocolVersion === 38) {
    if (
      issued.schemaVersion !== 1 ||
      (issued.contentRevision !== CONTENT_REVISION &&
        issued.contentRevision !==
          "1ae4988671b4316e028ed42c6a9cd63c2efa26f046debad2fb75b8e1fc8e7f6d") ||
      issued.practiceOnly !== true ||
      issued.serverOnly === true ||
      issued.players !== undefined ||
      issued.transactions !== undefined ||
      JSON.stringify(issued).length > 32768
    )
      throw Error("versionMismatch");
    const settings = issued.settings;
    if (!settings || typeof settings !== "object" || Array.isArray(settings))
      throw Error("invalidCheckpoint");
    return {
      ...issued,
      protocolVersion: PROTOCOL,
      contentRevision: CONTENT_REVISION,
      settings: { ...settings, arenaSelection: "fixed" },
    };
  }
  // Carry known issued local content revisions forward, preserving their identity and progress.
  // The existing version-specific and full restore validation still apply.
  // Current-version cards never pass through legacy reclassification.
  const compatibleRevision =
    [
      "6bf9b3f3f87c98e2e552b99e4dbf6ae856b57b3aba032d03a72bcc97c8367cdd",
      "6f97c9a4f3aabc87e6875b99e18aba60f667335d501ec50e94d215a1f8bc806c",
      "7266df2511e22b94f34915a97c0b4a61e2881778de5cfddff4011a41c2f29fe2",
      "94552a8007ad25febb2f9c8e212ffdf28360bcb1df528a7c7ab226f7388ee675",
      "0d8d0df4d5bd156da29529164a249489dcb3f3dbdda7026921bcc76555eb6266",
      "b6cdeb5a0d7475f65192d16f26a91d31660e9593843704738e1ddf494f5191bb",
      "90c1bd18708bffd5fab92a98490b9f173ba4cdb85956aabda8fef67c4cd6c28d",
      "850f5e0dd38cfd283ff0dbf079892b3595ccc489a95c70586e4fd4a24505402b",
      "e6db0059a1510315047e400e2c135ca2fd3a0368cea21c035946ff6a877631b2",
      "39ca64136ddb477d344eb75408a22ed239af57efb1d3a3a4f5893ac33c13864d",
      "b6d1eca2e4cc89073c4e45a5007b4e39ff98bc30ba98337782777170210a0438",
      "cc48fbf30b18e546d600b05f4c4648330cfd012631c53fd7a4fe57b734b7a97b",
      "a36ec57bba4b76a595d42ac812c69bbda0ab2305ea22cf131b1770e03a57d9d2",
      "27c4b2e298912b53f88b115654857f923966aeccdb80b730e449536a2045ef27",
      "da37e2a0e2beb54343495ce39027211df254fa1c79ab42ec3f3360373ad792db",
      "9598869248912ad6a787d6e72791183acf4e12d38da92f2a677164f93e3f51c7",
      "312aa30276cffb7bb00cf9a303cc3b3461cce80d32e054afd5e91c08f76e2006",
      "86ace79844ae1abe21b7fa54d18fa2de1f4316a2b5a0578c1878e6b27479ffdf",
      "82763fd1f5288303f8170a798b656f5443fc8f5236b652786a9e3b27070c41af",
      "b8d9fb6918c854f3eed38b327ed0cb3026e071e6fe24932e50beed36943db241",
      "43b7b2848b50bbe56072bfa134e5775355a7faca28092624744bdae6a0d318bb",
      "cbb6b8e68c9fb6f3191a3f0ef4a6411c8a3d3e41e3aeca783c122b07ab73d546",
      "1ad00eee45a117a45929e56884c6a39a8c4eb614b0728ab31e847403fb8735bb",
      "d4419d906f67286576ca3f6795e03a921269aff861b36e2e82ce68aa2e501775",
      "535eb34c7cdabce5ad2fe910ea0a792278a7cc08e360b4f5712d7ee2d9e767f6",
    ].includes(issued.contentRevision as string) &&
    [
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12,
      13,
      14,
      15,
      16,
      17,
      18,
      19,
      20,
      21,
      22,
      23,
      24,
      25,
      26,
      27,
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36,
      37,
      PROTOCOL,
    ].includes(issued.protocolVersion as number) &&
    issued.schemaVersion === 1 &&
    issued.practiceOnly === true &&
    issued.serverOnly !== true &&
    issued.players === undefined &&
    issued.transactions === undefined &&
    JSON.stringify(issued).length <= 32768;
  const legacy = compatibleRevision
    ? { ...issued, contentRevision: CONTENT_REVISION }
    : issued;
  if (issued.protocolVersion === 37) {
    if (
      issued.contentRevision !==
        "6bf9b3f3f87c98e2e552b99e4dbf6ae856b57b3aba032d03a72bcc97c8367cdd" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 36) {
    if (
      issued.contentRevision !==
        "6f97c9a4f3aabc87e6875b99e18aba60f667335d501ec50e94d215a1f8bc806c" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 35) {
    if (
      issued.contentRevision !==
        "7266df2511e22b94f34915a97c0b4a61e2881778de5cfddff4011a41c2f29fe2" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 34) {
    if (
      issued.contentRevision !==
        "94552a8007ad25febb2f9c8e212ffdf28360bcb1df528a7c7ab226f7388ee675" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 33) {
    if (
      issued.contentRevision !==
        "0d8d0df4d5bd156da29529164a249489dcb3f3dbdda7026921bcc76555eb6266" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 32) {
    if (
      issued.contentRevision !==
        "b6cdeb5a0d7475f65192d16f26a91d31660e9593843704738e1ddf494f5191bb" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 31) {
    if (
      issued.contentRevision !==
        "90c1bd18708bffd5fab92a98490b9f173ba4cdb85956aabda8fef67c4cd6c28d" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 30) {
    if (
      issued.contentRevision !==
        "850f5e0dd38cfd283ff0dbf079892b3595ccc489a95c70586e4fd4a24505402b" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 29) {
    if (
      issued.contentRevision !==
        "e6db0059a1510315047e400e2c135ca2fd3a0368cea21c035946ff6a877631b2" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 28) {
    if (
      issued.contentRevision !==
        "39ca64136ddb477d344eb75408a22ed239af57efb1d3a3a4f5893ac33c13864d" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 27) {
    if (
      issued.contentRevision !==
        "b6d1eca2e4cc89073c4e45a5007b4e39ff98bc30ba98337782777170210a0438" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 26) {
    if (
      issued.contentRevision !==
        "cc48fbf30b18e546d600b05f4c4648330cfd012631c53fd7a4fe57b734b7a97b" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 25) {
    if (
      issued.contentRevision !==
        "a36ec57bba4b76a595d42ac812c69bbda0ab2305ea22cf131b1770e03a57d9d2" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 24) {
    if (
      issued.contentRevision !==
        "27c4b2e298912b53f88b115654857f923966aeccdb80b730e449536a2045ef27" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 23) {
    if (
      issued.contentRevision !==
        "da37e2a0e2beb54343495ce39027211df254fa1c79ab42ec3f3360373ad792db" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 22) {
    if (
      issued.contentRevision !==
        "9598869248912ad6a787d6e72791183acf4e12d38da92f2a677164f93e3f51c7" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (issued.protocolVersion === 21) {
    if (
      issued.contentRevision !==
        "312aa30276cffb7bb00cf9a303cc3b3461cce80d32e054afd5e91c08f76e2006" ||
      !compatibleRevision
    )
      throw Error("versionMismatch");
    // Protocol 21 already records Standard/Brutal/Crazed completion separately.
    // Full restoration below validates every form and identity without downgrading that history.
    return { ...legacy, protocolVersion: PROTOCOL };
  }
  if (
    legacy.protocolVersion === 15 ||
    legacy.protocolVersion === 16 ||
    legacy.protocolVersion === 17 ||
    legacy.protocolVersion === 18 ||
    legacy.protocolVersion === 19 ||
    legacy.protocolVersion === 20
  ) {
    if (
      legacy.schemaVersion !== 1 ||
      legacy.contentRevision !== CONTENT_REVISION ||
      legacy.practiceOnly !== true ||
      legacy.serverOnly === true ||
      legacy.players !== undefined ||
      legacy.transactions !== undefined ||
      JSON.stringify(legacy).length > 32768
    )
      throw Error("versionMismatch");
    return {
      ...legacy,
      protocolVersion: PROTOCOL,
      completedBossForms: Object.fromEntries(
        ((legacy.completedBossIds ?? []) as string[]).map((id) => [
          id,
          "normal",
        ]),
      ),
    };
  }
  if (
    ![4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].includes(
      legacy.protocolVersion as number,
    )
  )
    return legacy;
  const version = legacy.protocolVersion as number;
  const previousServiceBosses = [
    "matron",
    "alchemist",
    "bellringer",
    "stitchwright",
    "glass-surgeon",
    "ash-baker",
    "sluice-keeper",
    "stationmaster",
    "lamplighter",
    "anatomist",
    "plague-gardener",
    "choir",
    "red-abbess",
    "vesper-judge",
  ];
  const previousDistrictBosses = [
    "pallbearer",
    "cinder-foreman",
    "canal-diver",
    "clockmender",
    "wire-seamstress",
    "gravedigger",
    "ink-notary",
    "spore-beekeeper",
    "ice-custodian",
    "bridge-ferryman",
    "porcelain-mourner",
    "boiler-tender",
    "mirror-undertaker",
    "chalk-magistrate",
    "wire-harpist",
    "crow-shepherd",
    "ledger-leech",
    "engine",
    "regent",
    "salt-patriarch",
  ];
  const previousRaidBosses = [
    "chain-colossus",
    "ossuary-leviathan",
    "bell-triplets",
    "quarantine-heart",
    "crown-procession",
    "city-eater",
    "last-breath-saint",
  ];
  const bosses =
    version >= 12
      ? catalog.bosses
          .filter(
            (b) =>
              !["ashen-usher", "brass-toad", "ragpicker-kite"].includes(b.id),
          )
          .map((b) => b.id)
      : version >= 7
        ? [
            "constable",
            "lantern-warden",
            "courier",
            "ratcatcher",
            "quarantine-clerk",
            "tollkeeper",
            "chain-marshal",
            "gate-widow",
            "black-ambulance",
            ...(version >= 9 ? previousServiceBosses : []),
            ...(version >= 10 ? previousDistrictBosses : []),
            ...(version >= 11 ? previousRaidBosses : []),
          ]
        : version === 4
          ? ["constable"]
          : version === 5
            ? ["constable", "lantern-warden"]
            : [
                "constable",
                "lantern-warden",
                "courier",
                "ratcatcher",
                "quarantine-clerk",
              ];
  const oldSettings = legacy.settings as Record<string, unknown> | undefined;
  if (
    !oldSettings ||
    typeof oldSettings !== "object" ||
    !(
      version >= 11
        ? ["short", "standard", "long", "raid", "endless"]
        : version === 10
          ? ["short", "standard", "long", "endless"]
          : version === 9
            ? ["short", "standard", "endless"]
            : ["short", "endless"]
    ).includes(oldSettings.mode as string) ||
    (oldSettings.openingBossId !== undefined &&
      !bosses.includes(oldSettings.openingBossId as string)) ||
    (version < 7 &&
      oldSettings.openingArenaId !== undefined &&
      oldSettings.openingArenaId !== "gatehouse")
  )
    throw Error("versionMismatch");
  if (
    legacy.schemaVersion !== 1 ||
    legacy.contentRevision !== CONTENT_REVISION ||
    legacy.practiceOnly !== true ||
    legacy.serverOnly === true ||
    legacy.players !== undefined ||
    legacy.transactions !== undefined ||
    !legacy.player ||
    typeof legacy.player !== "object" ||
    !(
      version >= 8
        ? ["soldier", "medic", "heavy", "tank", "mage", "engineer", "assassin"]
        : version === 4
          ? ["soldier", "medic"]
          : ["soldier", "medic", "heavy"]
    ).includes((legacy.player as Record<string, unknown>).classId as string) ||
    JSON.stringify(value).length > 32768
  )
    throw Error("versionMismatch");
  if (
    version !== 4 &&
    (!Array.isArray(legacy.completedBossIds) ||
      !legacy.completedBossIds.every((id) => bosses.includes(String(id))))
  )
    throw Error("invalidBossHistory");
  const contract = (candidate: unknown) => {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate))
      throw Error("invalidCards");
    const card = candidate as Record<string, unknown>;
    if (
      card.variant !== undefined &&
      !["normal", "brutal"].includes(String(card.variant))
    )
      throw Error("invalidCards");
    if (version === 14) {
      if (!bosses.includes(card.bossId as string)) throw Error("invalidCards");
      return card; // Issued fixed-grade cards are validated unchanged by the full restore.
    }
    if (
      !Number.isSafeInteger(card.risk) ||
      Number(card.risk) < 0 ||
      Number(card.risk) > 2 ||
      !Number.isSafeInteger(card.threat) ||
      Number(card.threat) < 1 ||
      Number(card.threat) > 11 ||
      typeof card.bounty !== "number" ||
      !Number.isFinite(card.bounty) ||
      card.bounty < 1 ||
      card.bounty > 3
    )
      throw Error("invalidCards");
    if (version !== 4) {
      if (!bosses.includes(card.bossId as string)) throw Error("invalidCards");
      return {
        ...card,
        ...classifiedContract(
          card.bossId as BossId,
          card.variant === "brutal" ? "brutal" : "normal",
        ),
      };
    }
    if (card.bossId !== undefined && card.bossId !== "constable")
      throw Error("invalidCards");
    return {
      ...card,
      ...classifiedContract(
        "constable",
        card.variant === "brutal" ? "brutal" : "normal",
      ),
    };
  };
  if (!Array.isArray(legacy.contractCards) || legacy.contractCards.length > 3)
    throw Error("invalidCards");
  return {
    ...legacy,
    protocolVersion: PROTOCOL,
    completedBossForms: Object.fromEntries(
      ((legacy.completedBossIds ?? []) as string[]).map((id) => [id, "normal"]),
    ),
    settings: {
      ...oldSettings,
      runId:
        version >= 13
          ? oldSettings.runId
          : "legacy-" + oldSettings.seed + "-" + oldSettings.mode,
    },
    player: {
      ...(legacy.player as object),
      progress:
        version >= 13
          ? (legacy.player as Record<string, unknown>).progress
          : {
              clears: legacy.encounter,
              rescues: 0,
              campaignClears: legacy.campaignBank
                ? (legacy.campaignBank as { encounters: number }).encounters
                : 0,
              firstEncounter: Number(legacy.encounter) > 0 ? 0 : -1,
              clearedBossIds:
                version === 4
                  ? Number(legacy.encounter) > 0
                    ? ["constable"]
                    : []
                  : legacy.completedBossIds,
            },
    },
    ...(version >= 12
      ? {
          timeouts: legacy.timeouts,
          secretStatus: legacy.secretStatus,
          campaignBank: legacy.campaignBank,
          extensionParticipants: legacy.extensionParticipants,
          endlessHistory: legacy.endlessHistory,
        }
      : {
          timeouts: 0,
          secretStatus: "locked",
          campaignBank: null,
          extensionParticipants: [],
          endlessHistory: {
            recent:
              oldSettings.mode === "endless" &&
              Array.isArray(legacy.completedBossIds)
                ? legacy.completedBossIds.slice(-12)
                : [],
            routeBag: [],
            exclusiveBag: [],
          },
        }),
    completedBossIds:
      version !== 4
        ? legacy.completedBossIds
        : typeof legacy.encounter === "number" && legacy.encounter > 0
          ? ["constable"]
          : [],
    selectedContract: contract(legacy.selectedContract),
    contractCards: legacy.contractCards.map(contract),
  };
}

/** Only already-recognized issued local saves receive the Story flow conversion. */
export function migratePracticeBoundary(value: unknown): unknown {
  let migrated = migrateKnownPracticeBoundary(value);
  // A changed object proves recognition by an exact issued local migration.
  // Earlier47 chapter/content paths retain data but now enter the48 wire era.
  if(migrated!==value&&migrated&&typeof migrated==='object'&&!Array.isArray(migrated)&&(migrated as Record<string,unknown>).protocolVersion===47)migrated={...(migrated as Record<string,unknown>),protocolVersion:PROTOCOL};
  if (
    migrated === value ||
    !migrated ||
    typeof migrated !== "object" ||
    Array.isArray(migrated)
  )
    return migrated;
  const issued = migrated as Record<string, unknown>;
  if (
    !issued.settings ||
    typeof issued.settings !== "object" ||
    (issued.settings as Record<string, unknown>).mode !== "story"
  )
    return migrated;
  return {
    ...issued,
    mutations: [],
    mutationCards: [],
    ...(issued.phase === "mutationVote"
      ? { phase: "storyScene", phaseEnds: 0, votes: {} }
      : {}),
  };
}
