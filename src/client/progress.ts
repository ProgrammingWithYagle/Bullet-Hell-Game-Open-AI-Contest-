import {
  CONTENT_REVISION,
  PROTOCOL,
  implementedClassIds,
  type ClassId,
  type ModeId,
} from '../shared/protocol.ts';
import catalog from '../../content/catalog.json';
import type { View } from '../shared/view.ts';
export const PRACTICE_RECORDS_KEY = 'ga-practice-campaign-records-v1';
export type PracticeCampaignRecord = {
  schemaVersion: 1;
  id: string;
  practiceOnly: true;
  verified: false;
  contentRevision: string;
  protocol: number;
  mode: ModeId;
  difficulty: string;
  classId: ClassId;
  completedEncounters: number;
  accords: number;
  combatTicks: number;
  secret: View['secretStatus'];
  memorial: boolean;
};
const medicFittingsRevision = '5efdcb282f139fc46d075048751a8e9a2825ac487adff68c6fe2408a3443c1fc';
const medicResponseRevision = '5c38a80c4d8992fc97b7d81f86b9e236c1d1f2f61d4a7282616b2f7289763ed6';
const medicPreventiveRevision = '6804a534edddc489675628e35eaf6745c42c296bb8a2a167141547c6bbce324d';
const mageBindingRevision = '3a77cf3d6bb196bbff0743e988a18928e39bf4acf899dfc4a3c1b24103b7c3b1';
const mageSpatialRevision = 'c5ceaa2e26561436fec7c715bbe32d4031ff3ee6195cb758a1b8bd464d2fa022';
const mageVolatileRevision = '868983b908277d7fd5025837c1f9c9b40fb7aeb213cb0c77279941237f43a259';
const assassinDuelistRevision = '2ab4ebd473cba67322891a4996de0596c9e04ffc6eeffb0600f4a648c3230a7d';
const assassinInfiltratorRevision = '448522105b115dd46ff6f8c80d25c980f988c7bade981dc66abd4326832ce461';
const assassinMarkHunterRevision = '2f0f32426186c4cabb75d229b01a8dcbcc18ddcdcec0f1436a6a26e92bad0d8b';
const bardConductorRevision = 'dd7833eb6cab7b2d1d233e8d05be5ea4e049c2fdff80dcd33d84fa56a5ed32a4';
const bardLamentRevision = '8940e02bbe09ee2d1e2cf8e7859a578fb92b73837e9cfdcbb89f30105bf1331a';
const bardMisdirectionRevision = '63da17e09a7e43e127cdc97059f0f81c20cc74dccea92e4decd22509d8a01c08';
const swordsmanMeasuredRevision = '96fe83f44e28b32fdfdb0dd8dfdf5d4e826ed9506c1f28cb7750cc0ed1ed17a3';
const swordsmanCounterstrokeRevision = '0b33900c06c1a5462d849727489830438664c5bb408e2e03b90c38aaa33d6c14';
const swordsmanPursuitRevision = '8306dd0494bdd90b32123b6b9f2d74265e0c091f2187f94b059eb2689a30dc7b';
const summonerCohortRevision = '5c7f09dd80f8c185f27002701284aea7411382831815b26c444e9f500a54547f';
const summonerBondRevision = 'e64b2e29a8b8c9eeadd62dd2771369d9c2c9c1167f376de27a58b0d9d50f743e';
const formationRevision = '07f4c1d5e236abd5b0af1dbfadc81f8ff06e120cdb9b4ca499b0dc72c6fbc976';
const rangerMarksmanRevision = '65e43802ff67ab7816f169ba931e1b57bccdc10506ad1557543be9f5d00c4b2b';
const rangerTrackerRevision = 'e900f18d02d10fc88a6fb62e0d90a454e1c0d6dc91070cba58b14ad957839c0b';
const rangerFieldRevision = '0bb3f810e7267ddf040b14d3a3a9ccffada6fc9947f529cf706fa7350df1865a';
const alchemistReactiveRevision = '56a4fa7f894f7c68a82495dfb2a8e55c07f1ed72d5bb1f5090a0c1c4dfc1f3c2';
const alchemistPreparedRevision = '2b250e6990008a4eb6050f389037ea022b42c12417d0f2bfef5157c205f763b7';
const alchemistRestorativeRevision = 'abe6a906779df2f3302a4d34acd23a8a650ddbf2b5d24ff211d3b55a562efa40';
const uncountedRevision = '14cb5ba6553bc0199a145eedde113aba76e459e81b9093de43a4f7492c362d34';
const knockerRevision = 'd70d807bf555bc8a45cd9cb7f6b78d9b96791a429a38a660e03b04cb5109d9e5';
const saintRevision = 'cf3bf870cb39c84753ce6f62da1063148c1519f24e347410aa7cd7f4413688a5';
const cityRevision = 'cbe33e84c32ad4cb70846fc86aabbee6b3966d8274f37577f075dc4ad3066f18';
const walkingRevision = '0a362ea673d9e22f8ca053cd13c2fee3b59a8f476cd7a6ba386ae59a7b6a8a60';
const conductorRevision = '00a1cd602eceecd16a7b58f48c66f7b3a60158ac7c65cea9ef13c9f6e0029582';
const saltRevision = '3859b0405f5ddbe8449daa9c43750613212eb7f5cf205a89a82fac62439352fa';
const regentRevision = 'b032dca8571a7e8d72955525c36fbd0c4b4f29553c1131fad604c34b56b01995';
const engineRevision = '84bdef1868fdb0ef1a777f3a9c92c60b3ad4ba3e13317beeb9e3fae6f0af8fdc';
const processionRevision = '5d84b8188ab6dbfbe4a6e6d11ff7007039582ebccab29dcfd3b7ee37f97fd60d';
const ledgerRevision = 'f8efdf963f569e008093995d18ebbed0f2085470c42fc25c2d61595cb59a146b';
const astronomerRevision = 'eea1988cfa831f1c6875b52ff9423af8c700de3e9fb7f1807cb87ee94e43d2ad';
const heartRevision = 'fb029872b588fe9e33505ec2c590cee921398eaeeae485294e6092096390cee8';
const mothsRevision = 'c7f6df90e7588a3f1e3944e13e957b61332c3bce2a9e8a2bc189e3b29c344f19';
const taxerRevision = '071d274f07b6ed2800c6b11119d6182aa027126ef61fc440fa390d9dd53b96a4';
const leviathanRevision = 'b25d8c8a946199aa3dba32be9401688305280101477b1e7af9b83169fccc14b7';
const redCometRevision = '2df3c079fa8dfc08a4ef814f38e71b9679f067ba34bfb4c01f09217bb143b270';
const crowRevision = 'e7d5ec54260655599ad2bbfdcea275dd8ab57e437bd178c921ccbb6acf718731';
const harpRevision = '8dea95df0327f1c8c5053bbd28714ac50f421ae26787b52cbdf2c9023b671524';
const chalkRevision = '374734849c7139c40836e2e1fc5fef64f6ee83759c794c7ec4a6c920d21ef27d';
const mirrorRevision = '005c6e0f9c8969099b0def9dd6152557248edd7a45474d2bd67415a4c17a4bfe';
const boilerRevision = '6205636b87a2e9e33590a69bc45719be0d6f555a9fb9df7898555d73728c1b13';
const porcelainRevision = '1f887c46a55b65b8ce3c3ab6ff9ec627b70d2ac96ce8c563f0d64bd6291db5e8';
const ferryRevision = '8d71ebe42ed06299bfd969d353484e2690cee3adb65b02f14d6fe633be0b810d';
const custodianRevision = '59adebf702ed90dfc418f8cf3d282b60a6a67aaf2fc12e7cdb5cff13db987849';
const hiveRevision = '1db531c171eac77b806b1259f052b92be5905e837203a43891586d3ae376aa67';
const notaryRevision = 'bef150c35f58555576b50bdde3bc599a42baf01a909da030b9d2702f5d0960ef';
const diggerRevision = '9d1c30adeb8a49ee5589c0b1cd5510ec49830a7231a13fdb886ed6ad3ed45cbe';
const seamstressRevision = '062a81731b0e0ca68e8879f4c09e6e5086e6b0d0de34eca4ba5cdfa1188ee9ad';
const clockRevision = 'e6e0607a935792087f74dc06c3dd0db14185cec3545ea233b5a0c985d584f8fc';
const diverRevision = '3f56a55f8c1b2d700812c26f8c84c2e2c26ad8bd48cd8f61b05d35c697407403';
const foremanRevision = '13f0d33301d77baea845c3cbf93ae1965651cae0c924afffdc3a8361118b985a';
const pallbearerRevision = 'c3aa0a63250f9dfb20482d1464af3f785947b5b1355cfcc7c094685886ead00f';
const judgeRevision = '9f82c5dd27ba1f3488fa4b9fcf57c424fe5825d4a853e747e67a7a2529b8aa99';
const abbessRevision = 'f0669d1f3d2296b59223010f9149046cae8c9035ef0666532dad3f4cc0e04492';
const choirRevision = '7da1d4c9df1c0cdbb7ee4e9b2a53667f5cded8345719f2f04d591db90db73e85';
const foldedRevision = '092b131df3ecf1236eafdef683479cde635a84329715e8ba15acbe5122c21eec';
const gardenerRevision = 'd1b3e19314cd895ee67c328aac8d3f37e12447edff5b4ad0ef7e7b86efbddde2';
const anatomistRevision = '7be1070bdde2e5e7d48d706cb7e8747716b7af5ab887e8428dcbc85a60bea0c4';
const chainColossusRevision = '5726b3bfecc0c8470ab794e062e1854ed1e7d6ecd6b0ff71e80f8c6ed36eb459';
const hourglassWidowRevision = 'ca0424b791ef3363fb5f8b12a000389c6b3a6ba4b44a21bdab402028c3774748';
const bellTripletsRevision = '21d4da5bbf9f3f7ccd94f7961e1013d70d6d067e83355b19b6449f2d6e395519';
const summonerCloseStitchRevision = '059702f831d9889b03f5fccd3a15556a25f401aa44216f28ad6d7635fd30b818';
const bardFanFeintRevision = '7f31b74a3575f9cada3e54cbe9184506a30358eff61c6db94fb68890bf81cd63';
const freePlayBalanceRevision = '9d0e2d3fe667af2dcae7c8d360acccf66ada55d537b8581af8b350275cd22b43';
const issuedRosters:Record<string,readonly ClassId[]>={
 [uncountedRevision]:implementedClassIds,
 [knockerRevision]:implementedClassIds,
 [saintRevision]:implementedClassIds,
 [cityRevision]:implementedClassIds,
 [walkingRevision]:implementedClassIds,
 [conductorRevision]:implementedClassIds,
 [saltRevision]:implementedClassIds,
 [regentRevision]:implementedClassIds,
 [engineRevision]:implementedClassIds,
 [processionRevision]:implementedClassIds,
 [ledgerRevision]:implementedClassIds,
 [astronomerRevision]:implementedClassIds,
 [heartRevision]:implementedClassIds,
 [mothsRevision]:implementedClassIds,
 [taxerRevision]:implementedClassIds,
 [leviathanRevision]:implementedClassIds,
 [redCometRevision]:implementedClassIds,
 [crowRevision]:implementedClassIds,
 [harpRevision]:implementedClassIds,
 [chalkRevision]:implementedClassIds,
 [mirrorRevision]:implementedClassIds,
 [boilerRevision]:implementedClassIds,
 [porcelainRevision]:implementedClassIds,
 [ferryRevision]:implementedClassIds,
 [custodianRevision]:implementedClassIds,
 [hiveRevision]:implementedClassIds,
 [notaryRevision]:implementedClassIds,
 [diggerRevision]:implementedClassIds,
 [seamstressRevision]:implementedClassIds,
 [clockRevision]:implementedClassIds,
 [diverRevision]:implementedClassIds,
 [foremanRevision]:implementedClassIds,
 [pallbearerRevision]:implementedClassIds,
 [judgeRevision]:implementedClassIds,
 [abbessRevision]:implementedClassIds,
 [choirRevision]:implementedClassIds,
 [foldedRevision]:implementedClassIds,
 [gardenerRevision]:implementedClassIds,
 [anatomistRevision]:implementedClassIds,
 [chainColossusRevision]:implementedClassIds,
 [hourglassWidowRevision]:implementedClassIds,
 [bellTripletsRevision]:implementedClassIds,
 [summonerCloseStitchRevision]:implementedClassIds,
 [bardFanFeintRevision]:implementedClassIds,
 [freePlayBalanceRevision]:implementedClassIds,
 [alchemistRestorativeRevision]:implementedClassIds,
 [alchemistPreparedRevision]:implementedClassIds,
 [alchemistReactiveRevision]:implementedClassIds,
 [rangerFieldRevision]:implementedClassIds,
 [rangerTrackerRevision]:implementedClassIds,
 [rangerMarksmanRevision]:implementedClassIds,
 [formationRevision]:implementedClassIds,
 [summonerBondRevision]:implementedClassIds,
 [summonerCohortRevision]:implementedClassIds,
 [swordsmanPursuitRevision]:implementedClassIds,
 [swordsmanCounterstrokeRevision]:implementedClassIds,
 [swordsmanMeasuredRevision]:implementedClassIds,
 [bardMisdirectionRevision]:implementedClassIds,
 [bardLamentRevision]:implementedClassIds,
 [bardConductorRevision]:implementedClassIds,
 [assassinMarkHunterRevision]:implementedClassIds,
 [assassinInfiltratorRevision]:implementedClassIds,
 [assassinDuelistRevision]:implementedClassIds,
 [mageVolatileRevision]:implementedClassIds,
 [mageSpatialRevision]:implementedClassIds,
 [mageBindingRevision]:implementedClassIds,
 [medicPreventiveRevision]:implementedClassIds,
 [medicResponseRevision]:implementedClassIds,
 [medicFittingsRevision]:implementedClassIds,
 '1719985fd93fc79e682a2196cecd551e63e4485cb91fd6c77f3b4e7ec1dd810e':implementedClassIds,
 '663f1d96303acfc83cfa9f8964526357319bf947c9d27a6d76ade871a1fc9b49':implementedClassIds,
 '9aeb7546f78fb0e13b9072bff0aab7510a89b7c0845c15038fa088646273f08f':implementedClassIds,
 '563e4fba3657c0847b0211980c6b9aedf1c471c9876b65cd547c07d296d7e258':implementedClassIds,
 'd784e4ab3aab24a08c50ca8d1bb8b63cb18c2bfea3337ae5818beb6bd144ece0':implementedClassIds,
 '6472614e137114fdb043bdbdff2952997932aba352e449a70508adfe3f5b4647':implementedClassIds,
 '44b615d4bdf78e469135ba5c30b84a0af5c07b0681c46856227daf633e9347be':implementedClassIds,
 '345593d5c0275ad0d5c4a794e08cc1e7d7646e8ae8c597644d47f40540376848':implementedClassIds,
 '912c760975a4e284f19941e658c3724a62a050012453f6b7f3905f539df45d3e':implementedClassIds,
 'a7874267d15e45143a83ac286f78a3a2c79c0964bea0b033fff3f86915c9f0d1':implementedClassIds,
 '9dc09a2d8243caf47ed6f3c9b1f4140814e24a7b482040d34538d0056c0cbce2':implementedClassIds,
 'cc0f92021ec2a1bb9d0b82a4a85bc6bc6f026655a90d77ae3362f36da929fba4':implementedClassIds,
 '76410d1cca4ce1874da61acf3fefa6c359720b62452411c172b2b4f86f788de2':implementedClassIds,
 'f28e23fd7430e62d25e262869eadc77f945e62f821c473c638a9b8faefcef589':implementedClassIds,
 'df1b63cc4adf21486fe0e142275b7b7634798f274f6e11de6f737ea0340feb28':implementedClassIds,
 '172934435baf5582387756d83e3bfc10872847bbd3e74087497b1206656bcf2c':implementedClassIds,
 'b3945ea273e982b3eb64d95fb278fd4fb2806ce74406fbcb6bb5148f5a683a38':implementedClassIds,
 '1733aa5ad71626b1c2d08231f4fa1c3ebc87ec72cbd4e5eff60c3ddc96e86c9a':implementedClassIds,
 'b63c012f16073da48f623c3bee255bbb42126545f831e6c9e5ce4053fabee052':implementedClassIds,
 'dc74b9f4d60656db95f0ccaac4b73cda247cc9834370ddbc21df222fcd76e8b9':implementedClassIds,
 'ab9c05008157f8aa069f47c7f23cb022622f0d0ef6be51424ae5ce2b91cc6230':implementedClassIds,
 'dbed606e76c6a9eca213580505238a0b82ee041ec1590264b062e614928ae14c':implementedClassIds,
 '8cc259ca145f72fd2492e1e1f7576e567fb41a903fc1a8e7fb5fda042379e37f':implementedClassIds,
 '4ab2898a2eb9f7f6b6041753cac7a7d6a2ebc7581e6256e79e9858c95567d232':implementedClassIds,
 '87a0e537a0bb27015572bd340c9761b1a05298d8c6250817a25d5011433b144f':implementedClassIds,
 '78d78be91de271588e2c3a35baac583f5f2f93412a89160bff3b58832c4c13f7':implementedClassIds,
 'd86d223b830a1bd0a75ad54e5fa4ee1b69075313e05d32502c12672559ffb4cd':implementedClassIds,
 '833b5a88a27000579adf2b9d5c12f113805d83184eb99dae71f9fba8cbf6a2fd':implementedClassIds,
 'da03a1304940cf65d0a3298fba1c5e4d84c53a199203f0e3f4c42081c9ec3de6':implementedClassIds,
 'd7aea7cb50f954a88d02ff12291808900bbd00d1e4445c4e0af2655168132510':implementedClassIds,
 '2bcf8d4f883afe0a674ea23066435376c1cc97631de03dff74dadb4cfe373fea':implementedClassIds,
 '1d1292a7442e6eeab687739ce510eba46fd061ae087abd3d8ff51d2f0b7e0186':implementedClassIds,
 '9b4db7927068a0b75ba0d915094354eb66102090eeed913b8d013e3c9459233f':implementedClassIds,
 'a6a17f1935ebd8e91d8d5916a7c8ee920190e13bc42a07e09dec98723e94390f':implementedClassIds,
 '1dd8789a6050eac2ca2f677bc15a8cdbfafaf78d73226d5be7cfbfc3ed70ba04':implementedClassIds,
 '8bda5e247f3df132a9c80f244fd8a7c2b3eaf468e2c6a8927f87a35937fbe110':implementedClassIds.slice(0,11),
 'f099f438f83d4f79da2fd18bc8cd680e3e8616e5febb50d7b78609b47d09bb32':implementedClassIds.slice(0,10),
 'e74efafe14d4694ef9afd8ea6df038c3fd0e697e4b6d5039f9a6d70173c8b6bd':implementedClassIds.slice(0,9),
 '85c266d3bbb2457910b5237bbab3769bd1ada06014d39ded5eefe5854e5392cb':implementedClassIds.slice(0,8),
 '5b8c858463c86d7e5d2fb70a547dd95ddcb5c38e20be547c39c4f1707e31e779':implementedClassIds.slice(0,7),
};
type Store = Pick<Storage, 'getItem' | 'setItem'>;
export function practiceRecords(store: Store): PracticeCampaignRecord[] {
  try {
    const raw = store.getItem(PRACTICE_RECORDS_KEY);
    if (!raw || raw.length > 100000) return [];
    const records = JSON.parse(raw);
    if (!Array.isArray(records) || records.length > 50) return [];
    return records.filter(
      (r: PracticeCampaignRecord) =>
        r &&
        r.schemaVersion === 1 &&
        typeof r.id === 'string' &&
        r.id.length <= 100 &&
        r.practiceOnly === true &&
        r.verified === false &&
        ((r.contentRevision === CONTENT_REVISION && r.protocol===PROTOCOL) || (r.contentRevision===uncountedRevision&&r.protocol===152) || (r.contentRevision===knockerRevision&&r.protocol===151) || (r.contentRevision===saintRevision&&r.protocol===150) || (r.contentRevision===cityRevision&&r.protocol===149) || (r.contentRevision===walkingRevision&&r.protocol===148) || (r.contentRevision===conductorRevision&&r.protocol===147) || (r.contentRevision===saltRevision&&r.protocol===146) || (r.contentRevision===regentRevision&&r.protocol===145) || (r.contentRevision===engineRevision&&r.protocol===144) || (r.contentRevision===processionRevision&&r.protocol===143) || (r.contentRevision===ledgerRevision&&r.protocol===142) || (r.contentRevision===astronomerRevision&&r.protocol===141) || (r.contentRevision===heartRevision&&r.protocol===140) || (r.contentRevision===mothsRevision&&r.protocol===139) || (r.contentRevision===taxerRevision&&r.protocol===138) || (r.contentRevision===leviathanRevision&&r.protocol===137) || (r.contentRevision===redCometRevision&&r.protocol===136) || (r.contentRevision===crowRevision&&r.protocol===135) || (r.contentRevision===harpRevision&&r.protocol===134) || (r.contentRevision===chalkRevision&&r.protocol===133) || (r.contentRevision===mirrorRevision&&r.protocol===132) || (r.contentRevision===boilerRevision&&r.protocol===131) || (r.contentRevision===porcelainRevision&&r.protocol===130) || (r.contentRevision===ferryRevision&&r.protocol===129) || (r.contentRevision===custodianRevision&&r.protocol===128) || (r.contentRevision===hiveRevision&&r.protocol===127) || (r.contentRevision===notaryRevision&&r.protocol===126) || (r.contentRevision===diggerRevision&&r.protocol===125) || (r.contentRevision===seamstressRevision&&r.protocol===124) || (r.contentRevision===clockRevision&&r.protocol===123) || (r.contentRevision===diverRevision&&r.protocol===122) || (r.contentRevision===foremanRevision&&r.protocol===121) || (r.contentRevision===pallbearerRevision&&r.protocol===120) || (r.contentRevision===judgeRevision&&r.protocol===119) || (r.contentRevision===abbessRevision&&r.protocol===118) || (r.contentRevision===choirRevision&&r.protocol===117) || (r.contentRevision===foldedRevision&&r.protocol===116) || (r.contentRevision===gardenerRevision&&r.protocol===115) || (r.contentRevision===anatomistRevision&&r.protocol===114) || (r.contentRevision===chainColossusRevision&&r.protocol===113) || (r.contentRevision===hourglassWidowRevision&&r.protocol===112) || (r.contentRevision===bellTripletsRevision&&r.protocol===111) || (r.contentRevision===summonerCloseStitchRevision&&r.protocol===110) || (r.contentRevision===bardFanFeintRevision&&r.protocol===109) || (r.contentRevision===freePlayBalanceRevision&&r.protocol===108) || (r.contentRevision===alchemistRestorativeRevision&&r.protocol===107) || (r.contentRevision===alchemistPreparedRevision&&r.protocol===106) || (r.contentRevision===alchemistReactiveRevision&&r.protocol===105) || (r.contentRevision===rangerFieldRevision&&r.protocol===104) || (r.contentRevision===rangerTrackerRevision&&r.protocol===103) || (r.contentRevision===rangerMarksmanRevision&&r.protocol===102) || (r.contentRevision===formationRevision&&r.protocol===101) || (r.contentRevision===summonerBondRevision&&r.protocol===100) || (r.contentRevision===summonerCohortRevision&&r.protocol===99) || (r.contentRevision===swordsmanPursuitRevision&&r.protocol===98) || (r.contentRevision===swordsmanCounterstrokeRevision&&r.protocol===97) || (r.contentRevision===swordsmanMeasuredRevision&&r.protocol===96) || (r.contentRevision===bardMisdirectionRevision&&r.protocol===95) || (r.contentRevision===bardLamentRevision&&r.protocol===94) || (r.contentRevision===bardConductorRevision&&r.protocol===93) || (r.contentRevision===assassinMarkHunterRevision&&r.protocol===92) || (r.contentRevision===assassinInfiltratorRevision&&r.protocol===91) || (r.contentRevision===assassinDuelistRevision&&r.protocol===90) || (r.contentRevision===mageVolatileRevision&&r.protocol===89) || (r.contentRevision===mageSpatialRevision&&r.protocol===88) || (r.contentRevision===mageBindingRevision&&r.protocol===87) || (r.contentRevision===medicPreventiveRevision&&r.protocol===86) || (r.contentRevision===medicResponseRevision&&r.protocol===85) || (r.contentRevision===medicFittingsRevision&&r.protocol===84) || (r.contentRevision==='1719985fd93fc79e682a2196cecd551e63e4485cb91fd6c77f3b4e7ec1dd810e'&&r.protocol===83) || (r.contentRevision==='663f1d96303acfc83cfa9f8964526357319bf947c9d27a6d76ade871a1fc9b49'&&r.protocol===82) || (r.contentRevision==='9aeb7546f78fb0e13b9072bff0aab7510a89b7c0845c15038fa088646273f08f'&&r.protocol===81) || (r.contentRevision==='563e4fba3657c0847b0211980c6b9aedf1c471c9876b65cd547c07d296d7e258'&&r.protocol===80) || (r.contentRevision==='d784e4ab3aab24a08c50ca8d1bb8b63cb18c2bfea3337ae5818beb6bd144ece0'&&r.protocol===79) || (r.contentRevision==='6472614e137114fdb043bdbdff2952997932aba352e449a70508adfe3f5b4647'&&r.protocol===78) || (r.contentRevision==='44b615d4bdf78e469135ba5c30b84a0af5c07b0681c46856227daf633e9347be'&&r.protocol===77) || (r.contentRevision==='345593d5c0275ad0d5c4a794e08cc1e7d7646e8ae8c597644d47f40540376848'&&r.protocol===76) || (r.contentRevision==='912c760975a4e284f19941e658c3724a62a050012453f6b7f3905f539df45d3e'&&r.protocol===75) || (r.contentRevision==='a7874267d15e45143a83ac286f78a3a2c79c0964bea0b033fff3f86915c9f0d1'&&r.protocol===74) || (r.contentRevision==='9dc09a2d8243caf47ed6f3c9b1f4140814e24a7b482040d34538d0056c0cbce2'&&r.protocol===73) || (r.contentRevision==='cc0f92021ec2a1bb9d0b82a4a85bc6bc6f026655a90d77ae3362f36da929fba4'&&r.protocol===72) || (r.contentRevision==='76410d1cca4ce1874da61acf3fefa6c359720b62452411c172b2b4f86f788de2'&&r.protocol===71) || (r.contentRevision==='f28e23fd7430e62d25e262869eadc77f945e62f821c473c638a9b8faefcef589'&&r.protocol===70) || (r.contentRevision==='df1b63cc4adf21486fe0e142275b7b7634798f274f6e11de6f737ea0340feb28'&&r.protocol===69) || (r.contentRevision==='172934435baf5582387756d83e3bfc10872847bbd3e74087497b1206656bcf2c'&&r.protocol===68) || (r.contentRevision==='b3945ea273e982b3eb64d95fb278fd4fb2806ce74406fbcb6bb5148f5a683a38'&&r.protocol===67) || (r.contentRevision==='1733aa5ad71626b1c2d08231f4fa1c3ebc87ec72cbd4e5eff60c3ddc96e86c9a'&&r.protocol===66) || (r.contentRevision==='b63c012f16073da48f623c3bee255bbb42126545f831e6c9e5ce4053fabee052'&&r.protocol===65) || (r.contentRevision==='dc74b9f4d60656db95f0ccaac4b73cda247cc9834370ddbc21df222fcd76e8b9'&&r.protocol===64) || (r.contentRevision==='ab9c05008157f8aa069f47c7f23cb022622f0d0ef6be51424ae5ce2b91cc6230'&&r.protocol===63) || (r.contentRevision==='dbed606e76c6a9eca213580505238a0b82ee041ec1590264b062e614928ae14c'&&r.protocol===62) || (r.contentRevision==='8cc259ca145f72fd2492e1e1f7576e567fb41a903fc1a8e7fb5fda042379e37f'&&r.protocol===61) || (r.contentRevision==='4ab2898a2eb9f7f6b6041753cac7a7d6a2ebc7581e6256e79e9858c95567d232'&&r.protocol===60) || (r.contentRevision==='87a0e537a0bb27015572bd340c9761b1a05298d8c6250817a25d5011433b144f'&&r.protocol===59) || (r.contentRevision==='78d78be91de271588e2c3a35baac583f5f2f93412a89160bff3b58832c4c13f7'&&r.protocol===58) || (r.contentRevision==='d86d223b830a1bd0a75ad54e5fa4ee1b69075313e05d32502c12672559ffb4cd'&&r.protocol===57) || (r.contentRevision==='833b5a88a27000579adf2b9d5c12f113805d83184eb99dae71f9fba8cbf6a2fd'&&r.protocol===56) || (r.contentRevision==='da03a1304940cf65d0a3298fba1c5e4d84c53a199203f0e3f4c42081c9ec3de6'&&r.protocol===55) || (r.contentRevision==='d7aea7cb50f954a88d02ff12291808900bbd00d1e4445c4e0af2655168132510'&&r.protocol===54) || (r.contentRevision==='a6a17f1935ebd8e91d8d5916a7c8ee920190e13bc42a07e09dec98723e94390f'&&[49,50].includes(r.protocol)) || (r.contentRevision==='9b4db7927068a0b75ba0d915094354eb66102090eeed913b8d013e3c9459233f'&&r.protocol===51) || (r.contentRevision==='1d1292a7442e6eeab687739ce510eba46fd061ae087abd3d8ff51d2f0b7e0186'&&r.protocol===52) || (r.contentRevision==='2bcf8d4f883afe0a674ea23066435376c1cc97631de03dff74dadb4cfe373fea'&&r.protocol===53) || (Object.hasOwn(issuedRosters,r.contentRevision)&&r.contentRevision!==uncountedRevision&&r.contentRevision!==knockerRevision&&r.contentRevision!==saintRevision&&r.contentRevision!==cityRevision&&r.contentRevision!==walkingRevision&&r.contentRevision!==conductorRevision&&r.contentRevision!==saltRevision&&r.contentRevision!==regentRevision&&r.contentRevision!==engineRevision&&r.contentRevision!==processionRevision&&r.contentRevision!==ledgerRevision&&r.contentRevision!==astronomerRevision&&r.contentRevision!==heartRevision&&r.contentRevision!==mothsRevision&&r.contentRevision!==taxerRevision&&r.contentRevision!==leviathanRevision&&r.contentRevision!==redCometRevision&&r.contentRevision!==crowRevision&&r.contentRevision!==harpRevision&&r.contentRevision!==chalkRevision&&r.contentRevision!==mirrorRevision&&r.contentRevision!==boilerRevision&&r.contentRevision!==porcelainRevision&&r.contentRevision!==ferryRevision&&r.contentRevision!==custodianRevision&&r.contentRevision!==hiveRevision&&r.contentRevision!==notaryRevision&&r.contentRevision!==diggerRevision&&r.contentRevision!==seamstressRevision&&r.contentRevision!==clockRevision&&r.contentRevision!==diverRevision&&r.contentRevision!==foremanRevision&&r.contentRevision!==pallbearerRevision&&r.contentRevision!==judgeRevision&&r.contentRevision!==abbessRevision&&r.contentRevision!==choirRevision&&r.contentRevision!==foldedRevision&&r.contentRevision!==gardenerRevision&&r.contentRevision!==anatomistRevision&&r.contentRevision!==chainColossusRevision&&r.contentRevision!==hourglassWidowRevision&&r.contentRevision!==bellTripletsRevision&&r.contentRevision!==summonerCloseStitchRevision&&r.contentRevision!==bardFanFeintRevision&&r.contentRevision!==freePlayBalanceRevision&&r.contentRevision!==alchemistRestorativeRevision&&r.contentRevision!==alchemistPreparedRevision&&r.contentRevision!==alchemistReactiveRevision&&r.contentRevision!==rangerFieldRevision&&r.contentRevision!==rangerTrackerRevision&&r.contentRevision!==rangerMarksmanRevision&&r.contentRevision!==formationRevision&&r.contentRevision!==summonerBondRevision&&r.contentRevision!==summonerCohortRevision&&r.contentRevision!==swordsmanPursuitRevision&&r.contentRevision!==swordsmanCounterstrokeRevision&&r.contentRevision!==swordsmanMeasuredRevision&&r.contentRevision!==bardMisdirectionRevision&&r.contentRevision!==bardLamentRevision&&r.contentRevision!==bardConductorRevision&&r.contentRevision!==assassinMarkHunterRevision&&r.contentRevision!==assassinInfiltratorRevision&&r.contentRevision!==assassinDuelistRevision&&r.contentRevision!==mageVolatileRevision&&r.contentRevision!==mageSpatialRevision&&r.contentRevision!==mageBindingRevision&&r.contentRevision!==medicPreventiveRevision&&r.contentRevision!==medicResponseRevision&&r.contentRevision!==medicFittingsRevision&&r.contentRevision!=='1719985fd93fc79e682a2196cecd551e63e4485cb91fd6c77f3b4e7ec1dd810e'&&r.contentRevision!=='663f1d96303acfc83cfa9f8964526357319bf947c9d27a6d76ade871a1fc9b49'&&r.contentRevision!=='9aeb7546f78fb0e13b9072bff0aab7510a89b7c0845c15038fa088646273f08f'&&r.contentRevision!=='563e4fba3657c0847b0211980c6b9aedf1c471c9876b65cd547c07d296d7e258'&&r.contentRevision!=='d784e4ab3aab24a08c50ca8d1bb8b63cb18c2bfea3337ae5818beb6bd144ece0'&&r.contentRevision!=='6472614e137114fdb043bdbdff2952997932aba352e449a70508adfe3f5b4647'&&r.contentRevision!=='44b615d4bdf78e469135ba5c30b84a0af5c07b0681c46856227daf633e9347be'&&r.contentRevision!=='345593d5c0275ad0d5c4a794e08cc1e7d7646e8ae8c597644d47f40540376848'&&r.contentRevision!=='912c760975a4e284f19941e658c3724a62a050012453f6b7f3905f539df45d3e'&&r.contentRevision!=='a7874267d15e45143a83ac286f78a3a2c79c0964bea0b033fff3f86915c9f0d1'&&r.contentRevision!=='9dc09a2d8243caf47ed6f3c9b1f4140814e24a7b482040d34538d0056c0cbce2'&&r.contentRevision!=='cc0f92021ec2a1bb9d0b82a4a85bc6bc6f026655a90d77ae3362f36da929fba4'&&r.contentRevision!=='76410d1cca4ce1874da61acf3fefa6c359720b62452411c172b2b4f86f788de2'&&r.contentRevision!=='f28e23fd7430e62d25e262869eadc77f945e62f821c473c638a9b8faefcef589'&&r.contentRevision!=='df1b63cc4adf21486fe0e142275b7b7634798f274f6e11de6f737ea0340feb28'&&r.contentRevision!=='172934435baf5582387756d83e3bfc10872847bbd3e74087497b1206656bcf2c'&&r.contentRevision!=='b3945ea273e982b3eb64d95fb278fd4fb2806ce74406fbcb6bb5148f5a683a38'&&r.contentRevision!=='1733aa5ad71626b1c2d08231f4fa1c3ebc87ec72cbd4e5eff60c3ddc96e86c9a'&&r.contentRevision!=='b63c012f16073da48f623c3bee255bbb42126545f831e6c9e5ce4053fabee052'&&r.contentRevision!=='dc74b9f4d60656db95f0ccaac4b73cda247cc9834370ddbc21df222fcd76e8b9'&&r.contentRevision!=='ab9c05008157f8aa069f47c7f23cb022622f0d0ef6be51424ae5ce2b91cc6230'&&r.contentRevision!=='dbed606e76c6a9eca213580505238a0b82ee041ec1590264b062e614928ae14c'&&r.contentRevision!=='8cc259ca145f72fd2492e1e1f7576e567fb41a903fc1a8e7fb5fda042379e37f'&&r.contentRevision!=='4ab2898a2eb9f7f6b6041753cac7a7d6a2ebc7581e6256e79e9858c95567d232'&&r.contentRevision!=='87a0e537a0bb27015572bd340c9761b1a05298d8c6250817a25d5011433b144f'&&r.contentRevision!=='78d78be91de271588e2c3a35baac583f5f2f93412a89160bff3b58832c4c13f7'&&r.contentRevision!=='d86d223b830a1bd0a75ad54e5fa4ee1b69075313e05d32502c12672559ffb4cd'&&r.contentRevision!=='833b5a88a27000579adf2b9d5c12f113805d83184eb99dae71f9fba8cbf6a2fd'&&r.contentRevision!=='da03a1304940cf65d0a3298fba1c5e4d84c53a199203f0e3f4c42081c9ec3de6'&&r.contentRevision!=='d7aea7cb50f954a88d02ff12291808900bbd00d1e4445c4e0af2655168132510'&&r.contentRevision!=='2bcf8d4f883afe0a674ea23066435376c1cc97631de03dff74dadb4cfe373fea'&&r.contentRevision!=='1d1292a7442e6eeab687739ce510eba46fd061ae087abd3d8ff51d2f0b7e0186'&&r.contentRevision!=='9b4db7927068a0b75ba0d915094354eb66102090eeed913b8d013e3c9459233f'&&r.contentRevision!=='a6a17f1935ebd8e91d8d5916a7c8ee920190e13bc42a07e09dec98723e94390f'&&r.protocol===(['1dd8789a6050eac2ca2f677bc15a8cdbfafaf78d73226d5be7cfbfc3ed70ba04','8bda5e247f3df132a9c80f244fd8a7c2b3eaf468e2c6a8927f87a35937fbe110','f099f438f83d4f79da2fd18bc8cd680e3e8616e5febb50d7b78609b47d09bb32'].includes(r.contentRevision)?48:47)) || (r.contentRevision === '1707fd9bd432dfb24107300944b99e70bcbe8a5e05077ddebaf0c2907013a1b1' && r.protocol === 47) || (r.contentRevision === 'e80e0f1d1bd444b1c5d16fae4c7aae322b31bcac70ac180b74964f6ba0326b48' && r.protocol === 47) || (r.contentRevision === '77b0d920d24b5f96e422f6697e8346e04cc88159920954261508b30d878d0264' && r.protocol === 47) || (r.contentRevision === 'f464a132bbc18083c5780239f18f24ff447a5be87de3e64db22d6881e7793290' && r.protocol === 47) || (r.contentRevision === '31bcd58adcfd8d9d1d76fc23b484237e68c266a513f2dedb2571f8a09067e131' && r.protocol === 46) || (r.contentRevision === '22f660b0d378316283eb081b458adcc4cd827f7465d9089ed9146ab2ac242c9c' && r.protocol === 46) || (r.contentRevision === 'fd77a95b869f368f49ce988f613db276385c45843e0152c69c3c67e13683a97b' && r.protocol <= 45) || (r.contentRevision === '5a4ffd871d1880ccb681aee1faa5e51a664385752977fa7a136b50d44c7c6927' && r.protocol <= 45) || (r.contentRevision === '39fd34dfd7530860d0ecfad5d7e86361438fae9bd3ac93881ec4fe51a3974322' && r.protocol <= 44) || (r.contentRevision === '15da4f590d2f2041f065732e48498551543beab9818f1f187df710d5de521d34' && r.protocol <= 44) || (r.contentRevision === '1ae4988671b4316e028ed42c6a9cd63c2efa26f046debad2fb75b8e1fc8e7f6d' && r.protocol <= 43)) &&
        Number.isSafeInteger(r.protocol) && r.protocol>0 &&
        (r.contentRevision===CONTENT_REVISION?implementedClassIds:issuedRosters[r.contentRevision]??implementedClassIds.slice(0,7)).includes(r.classId) &&
        (r.mode!=='story'||(r.protocol>=46&&r.protocol<=PROTOCOL)) &&
        implementedClassIds.includes(r.classId) &&
        catalog.modes.some(
          (m) => m.id === r.mode && m.id !== 'endless' && m.encounters === r.completedEncounters,
        ) &&
        catalog.difficulties.some((d) => d.id === r.difficulty) &&
        Number.isSafeInteger(r.accords) &&
        r.accords >= 0 &&
        Number.isSafeInteger(r.combatTicks) &&
        r.combatTicks >= 0 &&
        ['locked', 'offered', 'declined', 'active', 'cleared', 'failed'].includes(r.secret) &&
        typeof r.memorial === 'boolean' &&
        (!r.memorial || r.secret === 'cleared'),
    );
  } catch {
    return [];
  }
}
export function recordPracticeCampaign(view: View, playerId: string, store: Store) {
  if(view.chapter)return true;
  if (view.run.testingModified||view.run.customized) {
    try {
      const previous = practiceRecords(store), kept = previous.filter((r) => r.id !== view.run.id);
      if (kept.length !== previous.length) store.setItem(PRACTICE_RECORDS_KEY, JSON.stringify(kept));
      return true;
    } catch { return false; }
  }
  const bank = view.campaignBank,
    p = view.players.find((p) => p.id === playerId);
  if (!bank || !p || !p.eligible) return true;
  if (
    !catalog.modes.some(
      (m) => m.id === bank.mode && m.id !== 'endless' && m.encounters === bank.encounters,
    )
  )
    return false;
  const record: PracticeCampaignRecord = {
    schemaVersion: 1,
    id: bank.runId,
    practiceOnly: true,
    verified: false,
    contentRevision: CONTENT_REVISION,
    protocol: PROTOCOL,
    mode: bank.mode,
    difficulty: bank.difficulty,
    classId: p.classId,
    completedEncounters: bank.encounters,
    accords: bank.accords,
    combatTicks: bank.combatTick,
    secret:
      view.secretStatus === 'cleared' && !view.extensionParticipants.includes(playerId)
        ? 'declined'
        : view.secretStatus,
    memorial: view.secretStatus === 'cleared' && view.extensionParticipants.includes(playerId),
  };
  try {
    const previous = practiceRecords(store),
      old = previous.find((r) => r.id === record.id);
    if (old?.memorial) {
      record.memorial = true;
      record.secret = 'cleared';
    }
    const records = [record, ...previous.filter((r) => r.id !== record.id)].slice(0, 50);
    store.setItem(PRACTICE_RECORDS_KEY, JSON.stringify(records));
    return true;
  } catch {
    return false;
  }
}
