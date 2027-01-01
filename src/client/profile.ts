import {validStoryChoices,storyLength} from '../shared/story-campaign.ts';
import catalog from "../../content/catalog.json";
import {
  CONTENT_REVISION,
  PROTOCOL,
  implementedClassIds,
  type ClassId,
  type ModeId,
  type BossId,
} from "../shared/protocol.ts";
import { validProgress } from "../shared/run-progress.ts";
import type { View } from "../shared/view.ts";
import { practiceRecords, type PracticeCampaignRecord } from "./progress.ts";
import {
  defaultControls,
  migrateMobilityControls,
  validControls,
  type ControlOptions,
} from "./input-bindings.ts";
import {
  defaultPreferences,
  migratePreferences,
  validPreferences,
  type Preferences,
} from "./preferences.ts";
export const PROFILE_KEY = "ga-profile-v1";
export const PROFILE_BACKUP_KEY = "ga-profile-v1-backup";
export const MAX_PROFILE_BYTES = 2 * 1024 * 1024;
export type ProfileStore = Pick<Storage, "getItem" | "setItem">;
export const cosmeticIds = [
  "field-mark",
  "bronze-bell",
  "silver-bell",
  "gilded-bell",
  "vigil-crown",
  "remembered-bell",
] as const;
export type CosmeticId = (typeof cosmeticIds)[number];
export const masteryThresholds = [0, 5, 15, 30, 60] as const;
export type RunReceipt = {
  runId: string;
  playerId: string;
  mode: ModeId;
  difficulty: string;
  classId: ClassId;
  clears: number;
  rescues: number;
  firstEncounter: number;
  campaignClears: number;
  bossIds: BossId[];
  teamClears: number;
  combatTicks: number;
  fullCampaign: boolean;
  memorial: boolean;
  storyChoices?: number[];
};
export type ProfileV1 = {
  schemaVersion: 1;
  contentRevision: string;
  practiceOnly: true;
  verified: false;
  locale: string;
  settings: Preferences;
  controls: ControlOptions;
  selectedCosmetic: CosmeticId;
  runs: RunReceipt[];
  legacyCampaigns: PracticeCampaignRecord[];
};
const id = (s: unknown, maximum = 100): s is string =>
  typeof s === "string" && s.length <= maximum && /^[A-Za-z0-9_-]+$/.test(s);
const integer = (n: unknown, maximum = 0xffffffff): n is number =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= 0 && n <= maximum;
const mode = (s: unknown) => catalog.modes.find((m) => m.id === s);
const difficulty = (s: unknown) => catalog.difficulties.some((d) => d.id === s);
export function freshProfile(): ProfileV1 {
  return {
    schemaVersion: 1,
    contentRevision: CONTENT_REVISION,
    practiceOnly: true,
    verified: false,
    locale: "en",
    settings: defaultPreferences(),
    controls: defaultControls(),
    selectedCosmetic: "field-mark",
    runs: [],
    legacyCampaigns: [],
  };
}
export function summary(profile: ProfileV1) {
  const classes = Object.fromEntries(
    implementedClassIds.map((id) => [
      id,
      { clears: 0, rescues: 0, xp: 0, tier: 0 },
    ]),
  ) as Record<
    ClassId,
    { clears: number; rescues: number; xp: number; tier: number }
  >;
  const lore = new Set<BossId>(),
    streaks: Record<string, { personal: number; squad: number }> = {};
  let hardUnlocked = false,
    memorial = false;
  for (const r of profile.runs) {
    classes[r.classId].clears += r.clears;
    classes[r.classId].rescues += r.rescues;
    for (const b of r.bossIds) lore.add(b);
    hardUnlocked ||= r.fullCampaign && r.difficulty === "hard";
    memorial ||= r.memorial;
    if (r.mode === "endless") {
      const best = (streaks[r.difficulty] ??= { personal: 0, squad: 0 });
      best.personal = Math.max(best.personal, r.clears);
      best.squad = Math.max(best.squad, r.teamClears);
    }
  }
  let totalClears = 0,
    totalRescues = 0;
  for (const c of Object.values(classes)) {
    c.xp = c.clears * 100;
    c.tier = masteryThresholds.filter((n) => c.clears >= n).length - 1;
    totalClears += c.clears;
    totalRescues += c.rescues;
  }
  const cosmetics: CosmeticId[] = cosmeticIds.filter((c, i) =>
    i < 5 ? totalClears >= masteryThresholds[i] : memorial,
  );
  return {
    classes,
    lore,
    streaks,
    hardUnlocked,
    memorial,
    cosmetics,
    totalClears,
    totalRescues,
    campaigns: profile.runs.filter((r) => r.fullCampaign).length,
  };
}
function validReceipt(value: unknown): value is RunReceipt {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const r = value as RunReceipt,
    m = mode(r.mode);
  return (
    Object.keys(r).length === (r.mode === "story" ? 15 : 14) &&
    (r.mode === "story" ? (validStoryChoices(r.storyChoices) && r.storyChoices.length >= Math.min(Math.max(0,r.teamClears-1),storyLength-1) && r.storyChoices.length <= Math.min(r.teamClears,storyLength-1) && (!r.fullCampaign || r.storyChoices.length===storyLength-1)) : r.storyChoices === undefined) &&
    id(r.runId) &&
    id(r.playerId, 64) &&
    Boolean(m) &&
    difficulty(r.difficulty) &&
    implementedClassIds.includes(r.classId) &&
    integer(r.teamClears, 1000000) &&
    integer(r.combatTicks) &&
    validProgress(
      {
        clears: r.clears,
        rescues: r.rescues,
        firstEncounter: r.firstEncounter,
        campaignClears: r.campaignClears,
        clearedBossIds: [],
      },
      r.teamClears,
    ) &&
    Array.isArray(r.bossIds) &&
    r.bossIds.length <= catalog.bosses.length &&
    new Set(r.bossIds).size === r.bossIds.length &&
    r.bossIds.every((id) => catalog.bosses.some((b) => b.id === id)) &&
    typeof r.fullCampaign === "boolean" &&
    typeof r.memorial === "boolean" &&
    (!r.fullCampaign ||
      (r.mode !== "endless" &&
        r.firstEncounter === 0 &&
        r.campaignClears === m!.encounters)) &&
    (!r.memorial ||
      (r.mode !== "endless" &&
        r.bossIds.includes("uncounted") &&
        r.clears > r.campaignClears))
  );
}
export function validateProfile(value: unknown): asserts value is ProfileV1 {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw Error("ui.errorProfile");
  const p = value as ProfileV1;
  if (
    Object.keys(p).length !== 10 ||
    p.schemaVersion !== 1 ||
    p.contentRevision !== CONTENT_REVISION ||
    p.practiceOnly !== true ||
    p.verified !== false ||
    !catalog.locales.some((l) => l.id === p.locale) ||
    !validPreferences(p.settings) ||
    !validControls(p.controls) ||
    !Array.isArray(p.runs) ||
    p.runs.length > 10000 ||
    !p.runs.every(validReceipt) ||
    new Set(p.runs.map((r) => r.runId + ":" + r.playerId)).size !==
      p.runs.length ||
    !Array.isArray(p.legacyCampaigns) ||
    p.legacyCampaigns.length > 50
  )
    throw Error("ui.errorProfile");
  // Retained legacy clears have no personal participation proof and never award mastery/unlocks.
  const old = practiceRecords({
    getItem: () => JSON.stringify(p.legacyCampaigns),
    setItem: () => {},
  });
  const legacyKeys = new Set([
    "schemaVersion",
    "id",
    "practiceOnly",
    "verified",
    "contentRevision",
    "protocol",
    "mode",
    "difficulty",
    "classId",
    "completedEncounters",
    "accords",
    "combatTicks",
    "secret",
    "memorial",
  ]);
  if (
    old.length !== p.legacyCampaigns.length ||
    p.legacyCampaigns.some((r) =>
      Object.keys(r).some((k) => !legacyKeys.has(k)),
    ) ||
    !summary(p).cosmetics.includes(p.selectedCosmetic)
  )
    throw Error("ui.errorProfile");
}
export function parseProfile(raw: string): ProfileV1 {
  if (
    typeof raw !== "string" ||
    raw.length > MAX_PROFILE_BYTES ||
    new TextEncoder().encode(raw).byteLength > MAX_PROFILE_BYTES
  )
    throw Error("ui.errorProfile");
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw Error("ui.errorProfile");
  }
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const old = value as Record<string, unknown>;
    const issuedRevision=old.contentRevision;
    // An older edition cannot contain clears from a discipline not yet in its roster.
    if(typeof old.contentRevision==='string'&&old.contentRevision!==CONTENT_REVISION){
      const recentRosters:Record<string,number>={
        '14cb5ba6553bc0199a145eedde113aba76e459e81b9093de43a4f7492c362d34':12,
        'd70d807bf555bc8a45cd9cb7f6b78d9b96791a429a38a660e03b04cb5109d9e5':12,
        'cf3bf870cb39c84753ce6f62da1063148c1519f24e347410aa7cd7f4413688a5':12,
        'cbe33e84c32ad4cb70846fc86aabbee6b3966d8274f37577f075dc4ad3066f18':12,
        '0a362ea673d9e22f8ca053cd13c2fee3b59a8f476cd7a6ba386ae59a7b6a8a60':12,
        '00a1cd602eceecd16a7b58f48c66f7b3a60158ac7c65cea9ef13c9f6e0029582':12,
        '3859b0405f5ddbe8449daa9c43750613212eb7f5cf205a89a82fac62439352fa':12,
        'b032dca8571a7e8d72955525c36fbd0c4b4f29553c1131fad604c34b56b01995':12,
        '84bdef1868fdb0ef1a777f3a9c92c60b3ad4ba3e13317beeb9e3fae6f0af8fdc':12,
        '5d84b8188ab6dbfbe4a6e6d11ff7007039582ebccab29dcfd3b7ee37f97fd60d':12,
        'f8efdf963f569e008093995d18ebbed0f2085470c42fc25c2d61595cb59a146b':12,
        'eea1988cfa831f1c6875b52ff9423af8c700de3e9fb7f1807cb87ee94e43d2ad':12,
        'fb029872b588fe9e33505ec2c590cee921398eaeeae485294e6092096390cee8':12,
        'c7f6df90e7588a3f1e3944e13e957b61332c3bce2a9e8a2bc189e3b29c344f19':12,
        '071d274f07b6ed2800c6b11119d6182aa027126ef61fc440fa390d9dd53b96a4':12,
        'b25d8c8a946199aa3dba32be9401688305280101477b1e7af9b83169fccc14b7':12,
        '2df3c079fa8dfc08a4ef814f38e71b9679f067ba34bfb4c01f09217bb143b270':12,
        'e7d5ec54260655599ad2bbfdcea275dd8ab57e437bd178c921ccbb6acf718731':12,
        '8dea95df0327f1c8c5053bbd28714ac50f421ae26787b52cbdf2c9023b671524':12,
        '374734849c7139c40836e2e1fc5fef64f6ee83759c794c7ec4a6c920d21ef27d':12,
        '005c6e0f9c8969099b0def9dd6152557248edd7a45474d2bd67415a4c17a4bfe':12,
        '6205636b87a2e9e33590a69bc45719be0d6f555a9fb9df7898555d73728c1b13':12,
        '1f887c46a55b65b8ce3c3ab6ff9ec627b70d2ac96ce8c563f0d64bd6291db5e8':12,
        '8d71ebe42ed06299bfd969d353484e2690cee3adb65b02f14d6fe633be0b810d':12,
        '59adebf702ed90dfc418f8cf3d282b60a6a67aaf2fc12e7cdb5cff13db987849':12,
        '1db531c171eac77b806b1259f052b92be5905e837203a43891586d3ae376aa67':12,
        'bef150c35f58555576b50bdde3bc599a42baf01a909da030b9d2702f5d0960ef':12,
        '9d1c30adeb8a49ee5589c0b1cd5510ec49830a7231a13fdb886ed6ad3ed45cbe':12,
        '062a81731b0e0ca68e8879f4c09e6e5086e6b0d0de34eca4ba5cdfa1188ee9ad':12,
        'e6e0607a935792087f74dc06c3dd0db14185cec3545ea233b5a0c985d584f8fc':12,
        '3f56a55f8c1b2d700812c26f8c84c2e2c26ad8bd48cd8f61b05d35c697407403':12,
        '13f0d33301d77baea845c3cbf93ae1965651cae0c924afffdc3a8361118b985a':12,
        'c3aa0a63250f9dfb20482d1464af3f785947b5b1355cfcc7c094685886ead00f':12,
        '9f82c5dd27ba1f3488fa4b9fcf57c424fe5825d4a853e747e67a7a2529b8aa99':12,
        'f0669d1f3d2296b59223010f9149046cae8c9035ef0666532dad3f4cc0e04492':12,
        '7da1d4c9df1c0cdbb7ee4e9b2a53667f5cded8345719f2f04d591db90db73e85':12,
        '092b131df3ecf1236eafdef683479cde635a84329715e8ba15acbe5122c21eec':12,
        'd1b3e19314cd895ee67c328aac8d3f37e12447edff5b4ad0ef7e7b86efbddde2':12,
        '7be1070bdde2e5e7d48d706cb7e8747716b7af5ab887e8428dcbc85a60bea0c4':12,
        '5726b3bfecc0c8470ab794e062e1854ed1e7d6ecd6b0ff71e80f8c6ed36eb459':12,
        'ca0424b791ef3363fb5f8b12a000389c6b3a6ba4b44a21bdab402028c3774748':12,
        '21d4da5bbf9f3f7ccd94f7961e1013d70d6d067e83355b19b6449f2d6e395519':12,
        '059702f831d9889b03f5fccd3a15556a25f401aa44216f28ad6d7635fd30b818':12,
        '7f31b74a3575f9cada3e54cbe9184506a30358eff61c6db94fb68890bf81cd63':12,
        '9d0e2d3fe667af2dcae7c8d360acccf66ada55d537b8581af8b350275cd22b43':12,
        'abe6a906779df2f3302a4d34acd23a8a650ddbf2b5d24ff211d3b55a562efa40':12,
        '2b250e6990008a4eb6050f389037ea022b42c12417d0f2bfef5157c205f763b7':12,
        '56a4fa7f894f7c68a82495dfb2a8e55c07f1ed72d5bb1f5090a0c1c4dfc1f3c2':12,
        '0bb3f810e7267ddf040b14d3a3a9ccffada6fc9947f529cf706fa7350df1865a':12,
        'e900f18d02d10fc88a6fb62e0d90a454e1c0d6dc91070cba58b14ad957839c0b':12,
        '65e43802ff67ab7816f169ba931e1b57bccdc10506ad1557543be9f5d00c4b2b':12,
        '07f4c1d5e236abd5b0af1dbfadc81f8ff06e120cdb9b4ca499b0dc72c6fbc976':12,
        'e64b2e29a8b8c9eeadd62dd2771369d9c2c9c1167f376de27a58b0d9d50f743e':12,
        '5c7f09dd80f8c185f27002701284aea7411382831815b26c444e9f500a54547f':12,
        '8306dd0494bdd90b32123b6b9f2d74265e0c091f2187f94b059eb2689a30dc7b':12,
        '0b33900c06c1a5462d849727489830438664c5bb408e2e03b90c38aaa33d6c14':12,
        '96fe83f44e28b32fdfdb0dd8dfdf5d4e826ed9506c1f28cb7750cc0ed1ed17a3':12,
        '63da17e09a7e43e127cdc97059f0f81c20cc74dccea92e4decd22509d8a01c08':12,
        '8940e02bbe09ee2d1e2cf8e7859a578fb92b73837e9cfdcbb89f30105bf1331a':12,
        'dd7833eb6cab7b2d1d233e8d05be5ea4e049c2fdff80dcd33d84fa56a5ed32a4':12,
        '2f0f32426186c4cabb75d229b01a8dcbcc18ddcdcec0f1436a6a26e92bad0d8b':12,
        '448522105b115dd46ff6f8c80d25c980f988c7bade981dc66abd4326832ce461':12,
        '2ab4ebd473cba67322891a4996de0596c9e04ffc6eeffb0600f4a648c3230a7d':12,
        '868983b908277d7fd5025837c1f9c9b40fb7aeb213cb0c77279941237f43a259':12,
        'c5ceaa2e26561436fec7c715bbe32d4031ff3ee6195cb758a1b8bd464d2fa022':12,
        '3a77cf3d6bb196bbff0743e988a18928e39bf4acf899dfc4a3c1b24103b7c3b1':12,
        '6804a534edddc489675628e35eaf6745c42c296bb8a2a167141547c6bbce324d':12,
        '5c38a80c4d8992fc97b7d81f86b9e236c1d1f2f61d4a7282616b2f7289763ed6':12,
        '5efdcb282f139fc46d075048751a8e9a2825ac487adff68c6fe2408a3443c1fc':12,
        '1719985fd93fc79e682a2196cecd551e63e4485cb91fd6c77f3b4e7ec1dd810e':12,
        '663f1d96303acfc83cfa9f8964526357319bf947c9d27a6d76ade871a1fc9b49':12,
        '9aeb7546f78fb0e13b9072bff0aab7510a89b7c0845c15038fa088646273f08f':12,
        '563e4fba3657c0847b0211980c6b9aedf1c471c9876b65cd547c07d296d7e258':12,
        'd784e4ab3aab24a08c50ca8d1bb8b63cb18c2bfea3337ae5818beb6bd144ece0':12,
        '6472614e137114fdb043bdbdff2952997932aba352e449a70508adfe3f5b4647':12,
        '44b615d4bdf78e469135ba5c30b84a0af5c07b0681c46856227daf633e9347be':12,
        '345593d5c0275ad0d5c4a794e08cc1e7d7646e8ae8c597644d47f40540376848':12,
        '912c760975a4e284f19941e658c3724a62a050012453f6b7f3905f539df45d3e':12,
        'a7874267d15e45143a83ac286f78a3a2c79c0964bea0b033fff3f86915c9f0d1':12,
        '9dc09a2d8243caf47ed6f3c9b1f4140814e24a7b482040d34538d0056c0cbce2':12,
        'cc0f92021ec2a1bb9d0b82a4a85bc6bc6f026655a90d77ae3362f36da929fba4':12,
        '76410d1cca4ce1874da61acf3fefa6c359720b62452411c172b2b4f86f788de2':12,
        'f28e23fd7430e62d25e262869eadc77f945e62f821c473c638a9b8faefcef589':12,
        'df1b63cc4adf21486fe0e142275b7b7634798f274f6e11de6f737ea0340feb28':12,
        '172934435baf5582387756d83e3bfc10872847bbd3e74087497b1206656bcf2c':12,
        'b3945ea273e982b3eb64d95fb278fd4fb2806ce74406fbcb6bb5148f5a683a38':12,
        '1733aa5ad71626b1c2d08231f4fa1c3ebc87ec72cbd4e5eff60c3ddc96e86c9a':12,
        'b63c012f16073da48f623c3bee255bbb42126545f831e6c9e5ce4053fabee052':12,
        'dc74b9f4d60656db95f0ccaac4b73cda247cc9834370ddbc21df222fcd76e8b9':12,
        'ab9c05008157f8aa069f47c7f23cb022622f0d0ef6be51424ae5ce2b91cc6230':12,
        'dbed606e76c6a9eca213580505238a0b82ee041ec1590264b062e614928ae14c':12,
        '8cc259ca145f72fd2492e1e1f7576e567fb41a903fc1a8e7fb5fda042379e37f':12,
        '4ab2898a2eb9f7f6b6041753cac7a7d6a2ebc7581e6256e79e9858c95567d232':12,
        '87a0e537a0bb27015572bd340c9761b1a05298d8c6250817a25d5011433b144f':12,
        '78d78be91de271588e2c3a35baac583f5f2f93412a89160bff3b58832c4c13f7':12,
        'd86d223b830a1bd0a75ad54e5fa4ee1b69075313e05d32502c12672559ffb4cd':12,
        '833b5a88a27000579adf2b9d5c12f113805d83184eb99dae71f9fba8cbf6a2fd':12,
        'da03a1304940cf65d0a3298fba1c5e4d84c53a199203f0e3f4c42081c9ec3de6':12,
        'd7aea7cb50f954a88d02ff12291808900bbd00d1e4445c4e0af2655168132510':12,
        '2bcf8d4f883afe0a674ea23066435376c1cc97631de03dff74dadb4cfe373fea':12,
        '1d1292a7442e6eeab687739ce510eba46fd061ae087abd3d8ff51d2f0b7e0186':12,
        '9b4db7927068a0b75ba0d915094354eb66102090eeed913b8d013e3c9459233f':12,
        'a6a17f1935ebd8e91d8d5916a7c8ee920190e13bc42a07e09dec98723e94390f':12,
        '1dd8789a6050eac2ca2f677bc15a8cdbfafaf78d73226d5be7cfbfc3ed70ba04':12,
        '8bda5e247f3df132a9c80f244fd8a7c2b3eaf468e2c6a8927f87a35937fbe110':11,
        'f099f438f83d4f79da2fd18bc8cd680e3e8616e5febb50d7b78609b47d09bb32':10,
        'e74efafe14d4694ef9afd8ea6df038c3fd0e697e4b6d5039f9a6d70173c8b6bd':9,
        '85c266d3bbb2457910b5237bbab3769bd1ada06014d39ded5eefe5854e5392cb':8,
      };
      const roster:readonly string[]=implementedClassIds.slice(0,recentRosters[old.contentRevision]??7);
      if(Array.isArray(old.runs)&&old.runs.some(r=>r&&typeof r==='object'&&typeof r.classId==='string'&&!roster.includes(r.classId)))throw Error('ui.errorProfile');
    }
    if(old.contentRevision==='14cb5ba6553bc0199a145eedde113aba76e459e81b9093de43a4f7492c362d34'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='d70d807bf555bc8a45cd9cb7f6b78d9b96791a429a38a660e03b04cb5109d9e5'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='cf3bf870cb39c84753ce6f62da1063148c1519f24e347410aa7cd7f4413688a5'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='cbe33e84c32ad4cb70846fc86aabbee6b3966d8274f37577f075dc4ad3066f18'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='0a362ea673d9e22f8ca053cd13c2fee3b59a8f476cd7a6ba386ae59a7b6a8a60'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='00a1cd602eceecd16a7b58f48c66f7b3a60158ac7c65cea9ef13c9f6e0029582'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='3859b0405f5ddbe8449daa9c43750613212eb7f5cf205a89a82fac62439352fa'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='b032dca8571a7e8d72955525c36fbd0c4b4f29553c1131fad604c34b56b01995'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='84bdef1868fdb0ef1a777f3a9c92c60b3ad4ba3e13317beeb9e3fae6f0af8fdc'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='5d84b8188ab6dbfbe4a6e6d11ff7007039582ebccab29dcfd3b7ee37f97fd60d'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='f8efdf963f569e008093995d18ebbed0f2085470c42fc25c2d61595cb59a146b'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='eea1988cfa831f1c6875b52ff9423af8c700de3e9fb7f1807cb87ee94e43d2ad'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='fb029872b588fe9e33505ec2c590cee921398eaeeae485294e6092096390cee8'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='c7f6df90e7588a3f1e3944e13e957b61332c3bce2a9e8a2bc189e3b29c344f19'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='071d274f07b6ed2800c6b11119d6182aa027126ef61fc440fa390d9dd53b96a4'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='b25d8c8a946199aa3dba32be9401688305280101477b1e7af9b83169fccc14b7'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='2df3c079fa8dfc08a4ef814f38e71b9679f067ba34bfb4c01f09217bb143b270'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='e7d5ec54260655599ad2bbfdcea275dd8ab57e437bd178c921ccbb6acf718731'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='8dea95df0327f1c8c5053bbd28714ac50f421ae26787b52cbdf2c9023b671524'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='374734849c7139c40836e2e1fc5fef64f6ee83759c794c7ec4a6c920d21ef27d'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='005c6e0f9c8969099b0def9dd6152557248edd7a45474d2bd67415a4c17a4bfe'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='6205636b87a2e9e33590a69bc45719be0d6f555a9fb9df7898555d73728c1b13'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='1f887c46a55b65b8ce3c3ab6ff9ec627b70d2ac96ce8c563f0d64bd6291db5e8'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='8d71ebe42ed06299bfd969d353484e2690cee3adb65b02f14d6fe633be0b810d'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='59adebf702ed90dfc418f8cf3d282b60a6a67aaf2fc12e7cdb5cff13db987849'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='1db531c171eac77b806b1259f052b92be5905e837203a43891586d3ae376aa67'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='bef150c35f58555576b50bdde3bc599a42baf01a909da030b9d2702f5d0960ef'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='9d1c30adeb8a49ee5589c0b1cd5510ec49830a7231a13fdb886ed6ad3ed45cbe'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='062a81731b0e0ca68e8879f4c09e6e5086e6b0d0de34eca4ba5cdfa1188ee9ad'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='e6e0607a935792087f74dc06c3dd0db14185cec3545ea233b5a0c985d584f8fc'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='3f56a55f8c1b2d700812c26f8c84c2e2c26ad8bd48cd8f61b05d35c697407403'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='13f0d33301d77baea845c3cbf93ae1965651cae0c924afffdc3a8361118b985a'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='c3aa0a63250f9dfb20482d1464af3f785947b5b1355cfcc7c094685886ead00f'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='9f82c5dd27ba1f3488fa4b9fcf57c424fe5825d4a853e747e67a7a2529b8aa99'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='f0669d1f3d2296b59223010f9149046cae8c9035ef0666532dad3f4cc0e04492'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='7da1d4c9df1c0cdbb7ee4e9b2a53667f5cded8345719f2f04d591db90db73e85'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='092b131df3ecf1236eafdef683479cde635a84329715e8ba15acbe5122c21eec'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='d1b3e19314cd895ee67c328aac8d3f37e12447edff5b4ad0ef7e7b86efbddde2'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='7be1070bdde2e5e7d48d706cb7e8747716b7af5ab887e8428dcbc85a60bea0c4'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='5726b3bfecc0c8470ab794e062e1854ed1e7d6ecd6b0ff71e80f8c6ed36eb459'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='ca0424b791ef3363fb5f8b12a000389c6b3a6ba4b44a21bdab402028c3774748'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='21d4da5bbf9f3f7ccd94f7961e1013d70d6d067e83355b19b6449f2d6e395519'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='059702f831d9889b03f5fccd3a15556a25f401aa44216f28ad6d7635fd30b818'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='7f31b74a3575f9cada3e54cbe9184506a30358eff61c6db94fb68890bf81cd63'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='9d0e2d3fe667af2dcae7c8d360acccf66ada55d537b8581af8b350275cd22b43'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='abe6a906779df2f3302a4d34acd23a8a650ddbf2b5d24ff211d3b55a562efa40'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='2b250e6990008a4eb6050f389037ea022b42c12417d0f2bfef5157c205f763b7'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='56a4fa7f894f7c68a82495dfb2a8e55c07f1ed72d5bb1f5090a0c1c4dfc1f3c2'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='0bb3f810e7267ddf040b14d3a3a9ccffada6fc9947f529cf706fa7350df1865a'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='e900f18d02d10fc88a6fb62e0d90a454e1c0d6dc91070cba58b14ad957839c0b'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='65e43802ff67ab7816f169ba931e1b57bccdc10506ad1557543be9f5d00c4b2b'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='07f4c1d5e236abd5b0af1dbfadc81f8ff06e120cdb9b4ca499b0dc72c6fbc976'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='e64b2e29a8b8c9eeadd62dd2771369d9c2c9c1167f376de27a58b0d9d50f743e'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='5c7f09dd80f8c185f27002701284aea7411382831815b26c444e9f500a54547f'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='8306dd0494bdd90b32123b6b9f2d74265e0c091f2187f94b059eb2689a30dc7b'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='0b33900c06c1a5462d849727489830438664c5bb408e2e03b90c38aaa33d6c14'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='96fe83f44e28b32fdfdb0dd8dfdf5d4e826ed9506c1f28cb7750cc0ed1ed17a3'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='63da17e09a7e43e127cdc97059f0f81c20cc74dccea92e4decd22509d8a01c08'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='8940e02bbe09ee2d1e2cf8e7859a578fb92b73837e9cfdcbb89f30105bf1331a'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='dd7833eb6cab7b2d1d233e8d05be5ea4e049c2fdff80dcd33d84fa56a5ed32a4'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='2f0f32426186c4cabb75d229b01a8dcbcc18ddcdcec0f1436a6a26e92bad0d8b'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='448522105b115dd46ff6f8c80d25c980f988c7bade981dc66abd4326832ce461'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='2ab4ebd473cba67322891a4996de0596c9e04ffc6eeffb0600f4a648c3230a7d'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='868983b908277d7fd5025837c1f9c9b40fb7aeb213cb0c77279941237f43a259'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='c5ceaa2e26561436fec7c715bbe32d4031ff3ee6195cb758a1b8bd464d2fa022'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='3a77cf3d6bb196bbff0743e988a18928e39bf4acf899dfc4a3c1b24103b7c3b1'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='6804a534edddc489675628e35eaf6745c42c296bb8a2a167141547c6bbce324d'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='5c38a80c4d8992fc97b7d81f86b9e236c1d1f2f61d4a7282616b2f7289763ed6'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='5efdcb282f139fc46d075048751a8e9a2825ac487adff68c6fe2408a3443c1fc'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='1719985fd93fc79e682a2196cecd551e63e4485cb91fd6c77f3b4e7ec1dd810e'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='663f1d96303acfc83cfa9f8964526357319bf947c9d27a6d76ade871a1fc9b49'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='9aeb7546f78fb0e13b9072bff0aab7510a89b7c0845c15038fa088646273f08f'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='563e4fba3657c0847b0211980c6b9aedf1c471c9876b65cd547c07d296d7e258'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='d784e4ab3aab24a08c50ca8d1bb8b63cb18c2bfea3337ae5818beb6bd144ece0'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='6472614e137114fdb043bdbdff2952997932aba352e449a70508adfe3f5b4647'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='44b615d4bdf78e469135ba5c30b84a0af5c07b0681c46856227daf633e9347be'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='345593d5c0275ad0d5c4a794e08cc1e7d7646e8ae8c597644d47f40540376848'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='912c760975a4e284f19941e658c3724a62a050012453f6b7f3905f539df45d3e'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='a7874267d15e45143a83ac286f78a3a2c79c0964bea0b033fff3f86915c9f0d1'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='9dc09a2d8243caf47ed6f3c9b1f4140814e24a7b482040d34538d0056c0cbce2'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='cc0f92021ec2a1bb9d0b82a4a85bc6bc6f026655a90d77ae3362f36da929fba4'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='76410d1cca4ce1874da61acf3fefa6c359720b62452411c172b2b4f86f788de2'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='f28e23fd7430e62d25e262869eadc77f945e62f821c473c638a9b8faefcef589'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='df1b63cc4adf21486fe0e142275b7b7634798f274f6e11de6f737ea0340feb28'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='172934435baf5582387756d83e3bfc10872847bbd3e74087497b1206656bcf2c'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='b3945ea273e982b3eb64d95fb278fd4fb2806ce74406fbcb6bb5148f5a683a38'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='1733aa5ad71626b1c2d08231f4fa1c3ebc87ec72cbd4e5eff60c3ddc96e86c9a'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='b63c012f16073da48f623c3bee255bbb42126545f831e6c9e5ce4053fabee052'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='dc74b9f4d60656db95f0ccaac4b73cda247cc9834370ddbc21df222fcd76e8b9'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='ab9c05008157f8aa069f47c7f23cb022622f0d0ef6be51424ae5ce2b91cc6230'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='dbed606e76c6a9eca213580505238a0b82ee041ec1590264b062e614928ae14c'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='8cc259ca145f72fd2492e1e1f7576e567fb41a903fc1a8e7fb5fda042379e37f'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='4ab2898a2eb9f7f6b6041753cac7a7d6a2ebc7581e6256e79e9858c95567d232'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='87a0e537a0bb27015572bd340c9761b1a05298d8c6250817a25d5011433b144f'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='78d78be91de271588e2c3a35baac583f5f2f93412a89160bff3b58832c4c13f7'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='d86d223b830a1bd0a75ad54e5fa4ee1b69075313e05d32502c12672559ffb4cd'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='833b5a88a27000579adf2b9d5c12f113805d83184eb99dae71f9fba8cbf6a2fd'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='da03a1304940cf65d0a3298fba1c5e4d84c53a199203f0e3f4c42081c9ec3de6'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='d7aea7cb50f954a88d02ff12291808900bbd00d1e4445c4e0af2655168132510'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='2bcf8d4f883afe0a674ea23066435376c1cc97631de03dff74dadb4cfe373fea'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='1d1292a7442e6eeab687739ce510eba46fd061ae087abd3d8ff51d2f0b7e0186'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='9b4db7927068a0b75ba0d915094354eb66102090eeed913b8d013e3c9459233f'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='a6a17f1935ebd8e91d8d5916a7c8ee920190e13bc42a07e09dec98723e94390f'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='1dd8789a6050eac2ca2f677bc15a8cdbfafaf78d73226d5be7cfbfc3ed70ba04'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='8bda5e247f3df132a9c80f244fd8a7c2b3eaf468e2c6a8927f87a35937fbe110'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false)old.contentRevision=CONTENT_REVISION;
    if(old.contentRevision==='f099f438f83d4f79da2fd18bc8cd680e3e8616e5febb50d7b78609b47d09bb32'&&old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false){
      if(Array.isArray(old.runs)&&old.runs.some(r=>r?.classId==='ranger'))throw Error('ui.errorProfile');
      old.contentRevision=CONTENT_REVISION;
    }
    if(old.schemaVersion===1&&old.practiceOnly===true&&old.verified===false&&(old.contentRevision==="e74efafe14d4694ef9afd8ea6df038c3fd0e697e4b6d5039f9a6d70173c8b6bd"||old.contentRevision==="85c266d3bbb2457910b5237bbab3769bd1ada06014d39ded5eefe5854e5392cb"||old.contentRevision==="5b8c858463c86d7e5d2fb70a547dd95ddcb5c38e20be547c39c4f1707e31e779"||old.contentRevision==="fd913548f72bfaea33f52a16821f786491d647c10677d8c8957b248c2da799db"||old.contentRevision==="1707fd9bd432dfb24107300944b99e70bcbe8a5e05077ddebaf0c2907013a1b1"||old.contentRevision==="e80e0f1d1bd444b1c5d16fae4c7aae322b31bcac70ac180b74964f6ba0326b48"||old.contentRevision==="77b0d920d24b5f96e422f6697e8346e04cc88159920954261508b30d878d0264"||old.contentRevision==="f464a132bbc18083c5780239f18f24ff447a5be87de3e64db22d6881e7793290"||old.contentRevision==="22f660b0d378316283eb081b458adcc4cd827f7465d9089ed9146ab2ac242c9c"||old.contentRevision==="31bcd58adcfd8d9d1d76fc23b484237e68c266a513f2dedb2571f8a09067e131"))old.contentRevision=CONTENT_REVISION;
    if (
      old.schemaVersion === 1 &&
      old.practiceOnly === true &&
      old.verified === false &&
      [
        "fd77a95b869f368f49ce988f613db276385c45843e0152c69c3c67e13683a97b",
        "5a4ffd871d1880ccb681aee1faa5e51a664385752977fa7a136b50d44c7c6927",
        "39fd34dfd7530860d0ecfad5d7e86361438fae9bd3ac93881ec4fe51a3974322",
        "15da4f590d2f2041f065732e48498551543beab9818f1f187df710d5de521d34",
        "1ae4988671b4316e028ed42c6a9cd63c2efa26f046debad2fb75b8e1fc8e7f6d",
        "6bf9b3f3f87c98e2e552b99e4dbf6ae856b57b3aba032d03a72bcc97c8367cdd",
        "6f97c9a4f3aabc87e6875b99e18aba60f667335d501ec50e94d215a1f8bc806c",
        "7266df2511e22b94f34915a97c0b4a61e2881778de5cfddff4011a41c2f29fe2",
        "94552a8007ad25febb2f9c8e212ffdf28360bcb1df528a7c7ab226f7388ee675","0d8d0df4d5bd156da29529164a249489dcb3f3dbdda7026921bcc76555eb6266",
        "b6cdeb5a0d7475f65192d16f26a91d31660e9593843704738e1ddf494f5191bb",
        "90c1bd18708bffd5fab92a98490b9f173ba4cdb85956aabda8fef67c4cd6c28d",
        "850f5e0dd38cfd283ff0dbf079892b3595ccc489a95c70586e4fd4a24505402b",
        "e6db0059a1510315047e400e2c135ca2fd3a0368cea21c035946ff6a877631b2",
        "39ca64136ddb477d344eb75408a22ed239af57efb1d3a3a4f5893ac33c13864d",
        "43b7b2848b50bbe56072bfa134e5775355a7faca28092624744bdae6a0d318bb",
        "cbb6b8e68c9fb6f3191a3f0ef4a6411c8a3d3e41e3aeca783c122b07ab73d546",
        "1ad00eee45a117a45929e56884c6a39a8c4eb614b0728ab31e847403fb8735bb",
        "d4419d906f67286576ca3f6795e03a921269aff861b36e2e82ce68aa2e501775",
        "535eb34c7cdabce5ad2fe910ea0a792278a7cc08e360b4f5712d7ee2d9e767f6",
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
      ].includes(String(old.contentRevision))
    )
      {
        if(Array.isArray(old.runs)&&old.runs.some(r=>r?.mode==="story"))throw Error("ui.errorProfile");
        old.controls=migrateMobilityControls(old.controls);old.contentRevision = CONTENT_REVISION;
      }
    if(issuedRevision!==CONTENT_REVISION&&old.contentRevision===CONTENT_REVISION)old.controls=migrateMobilityControls(old.controls);
    const prefs = old.settings;
    if (
      prefs &&
      typeof prefs === "object" &&
      !Array.isArray(prefs) &&
      Object.keys(prefs).length === 8 &&
      !Object.hasOwn(prefs, "branchingTree")
    )
      old.settings = { ...prefs, branchingTree: false };
    const current=old.settings;
    if(current&&typeof current==='object'&&!Array.isArray(current)&&Object.keys(current).length===9&&!Object.hasOwn(current,'showNames')&&!Object.hasOwn(current,'roomChat'))old.settings={...current,showNames:true,roomChat:true};
    const layout=old.settings;
    if(layout&&typeof layout==='object'&&!Array.isArray(layout)&&Object.keys(layout).length===11&&!Object.hasOwn(layout,'combatLayout'))old.settings={...layout,combatLayout:'grouped'};
  }
  validateProfile(value);
  return value;
}
export function loadProfile(store: ProfileStore): ProfileV1 {
  const raw = store.getItem(PROFILE_KEY);
  if (raw !== null) return parseProfile(raw);
  const p = freshProfile();
  const locale = store.getItem("ga-language");
  if (catalog.locales.some((l) => l.id === locale)) p.locale = locale!;
  try {
    p.settings = migratePreferences(
      JSON.parse(store.getItem("ga-settings") ?? "{}"),
    );
  } catch {}
  p.legacyCampaigns = practiceRecords(store);
  return p;
}
/** localStorage replaces one value atomically. Keep the old bytes before replacing it. */
export function saveProfile(store: ProfileStore, profile: ProfileV1) {
  validateProfile(profile);
  const raw = JSON.stringify(profile);
  if (new TextEncoder().encode(raw).byteLength > MAX_PROFILE_BYTES)
    throw Error("ui.errorSave");
  const previous = store.getItem(PROFILE_KEY);
  if (previous === raw) return;
  if (previous !== null) store.setItem(PROFILE_BACKUP_KEY, previous);
  store.setItem(PROFILE_KEY, raw);
}
export function changeProfile(
  store: ProfileStore,
  change: (p: ProfileV1) => void,
) {
  const p = loadProfile(store);
  change(p);
  saveProfile(store, p);
  return p;
}
export function importProfile(store: ProfileStore, raw: string) {
  const next = parseProfile(raw);
  saveProfile(store, next);
  return next;
}
export function exportProfile(store: ProfileStore) {
  return JSON.stringify(loadProfile(store), null, 2) + "\n";
}
export function difficultyUnlocked(profile: ProfileV1, difficultyId: string) {
  const d = catalog.difficulties.find((d) => d.id === difficultyId);
  return Boolean(d && (!d.locked || summary(profile).hardUnlocked));
}
export function recordProfileView(
  view: View,
  playerId: string,
  store: ProfileStore,
) {
  if(view.chapter)return;
  if (view.run?.testingModified||view.run?.customized) {
    changeProfile(store, (profile) => {
      profile.runs = profile.runs.filter((r) => r.runId !== view.run.id || r.playerId !== playerId);
      profile.legacyCampaigns = profile.legacyCampaigns.filter((r) => r.id !== view.run.id);
      if (!summary(profile).cosmetics.includes(profile.selectedCosmetic)) profile.selectedCosmetic = "field-mark";
    });
    return;
  }
  const p = view.players.find((p) => p.id === playerId);
  if (
    !p ||
    !view.run ||
    p.progress.firstEncounter < 0 ||
    !validProgress(p.progress, view.encounter)
  )
    return;
  if (p.progress.clears === 0 && p.progress.rescues === 0) return;
  const next: RunReceipt = {
    ...(view.run.mode === "story" ? {storyChoices:[...(view.storyChoices??[])]} : {}),
    runId: view.run.id,
    playerId,
    mode: view.run.mode,
    difficulty: view.run.difficulty,
    classId: p.classId,
    clears: p.progress.clears,
    rescues: p.progress.rescues,
    firstEncounter: p.progress.firstEncounter,
    campaignClears: p.progress.campaignClears,
    bossIds: [...p.progress.clearedBossIds],
    teamClears: view.encounter,
    combatTicks: view.combatTick,
    fullCampaign: Boolean(
      view.campaignBank &&
      p.progress.firstEncounter === 0 &&
      p.progress.campaignClears === view.campaignBank.encounters,
    ),
    memorial: Boolean(
      view.campaignBank &&
      view.secretStatus === "cleared" &&
      view.extensionParticipants.includes(playerId) &&
      p.progress.clearedBossIds.includes("uncounted"),
    ),
  };
  if (!validReceipt(next)) throw Error("ui.errorProfile");
  const profile = loadProfile(store),
    old = profile.runs.find(
      (r) => r.runId === next.runId && r.playerId === playerId,
    );
  if (old) {
    if (
      old.classId !== next.classId ||
      old.mode !== next.mode ||
      old.difficulty !== next.difficulty ||
      old.firstEncounter !== next.firstEncounter
    )
      throw Error("ui.errorProfile");
    // Old checkpoint views must never erase already banked progress or duplicate its reward.
    for (const k of [
      "clears",
      "rescues",
      "campaignClears",
      "teamClears",
      "combatTicks",
    ] as const)
      next[k] = Math.max(old[k], next[k]);
    next.bossIds = [...new Set([...old.bossIds, ...next.bossIds])];
    if(next.mode === "story" && (old.fullCampaign || (old.storyChoices?.length??0) > (next.storyChoices?.length??0)))next.storyChoices=[...old.storyChoices!];
    next.fullCampaign ||= old.fullCampaign;
    next.memorial ||= old.memorial;
    Object.assign(old, next);
  } else profile.runs.push(next);
  saveProfile(store, profile);
}
