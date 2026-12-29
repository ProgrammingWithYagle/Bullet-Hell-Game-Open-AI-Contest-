import { rapidResponseRules, responseWalkAllowed } from '../shared/medic-rapid-response.ts';
import {tankInterceptionInput,tankInterceptionSpeed,tankInterceptionAfterMove} from './tank-interceptor-prediction.ts';
import {tankPredictedWalk} from './tank-bulwark-prediction.ts';
import{lineworkTemporaryConstructs}from'../shared/heavy-linework.ts';
import{lineworkPredictedMotion,lineworkPredictedSpeed}from './heavy-linework-prediction.ts';
import{traversePredictedMotion,traversePredictedAfterMove}from "./heavy-post-prediction.ts";
import {alchemyPredictedSpeed,cancelPredictedBrew} from "./alchemy-presentation.ts";
import {rangerPredictedSpeed,cancelPredictedRangerDraw} from "./ranger-presentation.ts";
import {advanceMobility,dodgeIntent,takeDodge,sprintUnlocked,mobilityRules} from "../shared/mobility.ts";
import clerkRules from "../shared/clerk-appeal-rules.json";
import {fieldPosition} from "../shared/field-follow.ts";
import { earlyWatchMovement } from "../shared/early-watch-director.ts";
import { endlessSolids, leaveMovingBlocks } from "../shared/endless-director.ts";
import { raidMovement } from "../shared/raid-director.ts";
import { districtMovement } from "../shared/district-director.ts";
import { serviceMovement } from "../shared/service-director.ts";
import { moveBody, distance } from "../shared/geometry.ts";
import { gateObstacles, leaveClosingGates } from "../shared/civic-director.ts";
import { runtimeArena } from "../shared/arena-layouts.ts";
import { data } from "../shared/game.ts";
import { DT, HZ, type InputFrame } from "../shared/protocol.ts";
import type { PlayerView, View } from "../shared/view.ts";
export class Prediction {
  player: PlayerView | null = null;
  private pending: InputFrame[] = [];
  private tick = 0;
  acknowledge(view: View, id: string) {
    const p = view.players.find((p) => p.id === id);
    if (!p) return;
    this.player = { ...p, kit:{...p.kit}, terrain: structuredClone(p.terrain) };
    this.tick = view.combatTick;
    this.pending =
      view.phase === 'combat' ? this.pending.filter((i) => i.sequence > p.ack).slice(-120) : [];
    for (const i of this.pending) this.advance(i, view);
  }
  submit(input: InputFrame, view: View) {
    this.pending.push({ ...input });
    if (this.pending.length > 120) this.pending.shift();
    this.advance(input, view);
  }
  private advance(i: InputFrame, view: View) {
    const p = this.player;
    if (!p || view.phase !== 'combat' || p.status !== 'active') return;
    const interceptorPrevious={x:p.x,y:p.y};
    i=tankInterceptionInput(p,i,this.tick+1);
    if(p.classId==='tank'&&p.kit.bulwarkCarried)i={...i,q:false,e:false,ultimate:false,reload:false,dodge:false};
    const now = ++this.tick,
      len = Math.hypot(i.moveX, i.moveY);
    let mx = len > 1 ? i.moveX / len : i.moveX,
      my = len > 1 ? i.moveY / len : i.moveY;
    p.aim = i.aim;
    const gates = gateObstacles(view.bossCues, now);
    const blocks = endlessSolids(view.bossCues, now);
    const clear = leaveClosingGates(
      leaveMovingBlocks(p, blocks, runtimeArena(view.arenaId,view.run.difficulty).obstacles, data.rules.playerRadius),
      gates,
      data.rules.playerRadius,
      runtimeArena(view.arenaId,view.run.difficulty).obstacles,
      runtimeArena(view.arenaId,view.run.difficulty).lavaPits,
    );
    p.x = clear.x;
    p.y = clear.y;
    const dodgePeriod=Math.ceil(data.rules.dodgeCooldown*p.dodgeCooldown*HZ);
    advanceMobility(p,i,now,dodgePeriod,sprintUnlocked(p.skills),now<p.reloadAt);
    const dodge=dodgeIntent(p,i,now,p.skills);
    if (dodge==='start' && takeDodge(p,now,dodgePeriod)) {
      cancelPredictedRangerDraw(p);
      cancelPredictedBrew(p);
      p.dashX = len ? mx : Math.cos(i.aim);
      p.dashY = len ? my : Math.sin(i.aim);
      p.dashUntil = now + Math.ceil(data.rules.dodgeDuration * HZ);
      p.dodgeControlUntil=p.dashUntil;

    }
    const environment = serviceMovement(view.bossCues, p, p.id, now);
    const terrain = districtMovement(
      view.bossCues,
      p,
      p.id,
      now,
      p.terrain,
      { x: mx, y: my },
      now < p.dashUntil,
    );
    const raidForce = raidMovement(view.bossCues, p, now, runtimeArena(view.arenaId,view.run.difficulty).lavaPits);
    const earlyForce = earlyWatchMovement(view.bossCues, p, now, now < p.dashUntil);
    const rescue = p.kit.rapidResponse;
    const running = rescue?.phase === 'running' && now < (rescue.until ?? 0) && responseWalkAllowed(i);
    if (rescue?.phase === 'running' && !running) p.kit.rapidResponse = undefined;
    const rally = Math.max(
        0,
        ...view.fields
          .filter((f) => f.kind === 'rally' && distance(p, fieldPosition(f,view.players,p)) <= f.radius)
          .map((f) => f.movement ?? 0),
      ),
      dash = now < p.dashUntil,
      speed = dash
        ? (tankInterceptionSpeed(p,now) ?? (now < p.kit.chargeUntil ? 600 : data.rules.dodgeSpeed))
        : (p.classId==='alchemist'?alchemyPredictedSpeed(p,now):p.classId==='heavy'?lineworkPredictedSpeed(p,now):rangerPredictedSpeed(p,now)) * (p.sprinting?mobilityRules.sprintMultiplier:running ? rapidResponseRules.speed : 1) *
          Math.min(now < p.slowUntil ? 0.65 : 1, now < p.poisonUntil ? clerkRules.purpleSlowMultiplier : 1) *
          (1 + rally) *
          environment.multiplier *
          terrain.multiplier;
    const traverseMotion=traversePredictedMotion(p,i,now,{obstacles:[...runtimeArena(view.arenaId,view.run.difficulty).obstacles,...gates,...blocks]});
    const linework=lineworkPredictedMotion(p,i,now,{scope:view.run.id+':'+view.encounter+':'+view.arenaId,obstacles:[...runtimeArena(view.arenaId,view.run.difficulty).obstacles,...gates,...blocks],masonry:runtimeArena(view.arenaId,view.run.difficulty).obstacles,bounds:runtimeArena(view.arenaId,view.run.difficulty).bounds,constructs:()=>lineworkTemporaryConstructs(view.classCues,now)},dash?0:speed/(p.sprinting?mobilityRules.sprintMultiplier:1));
    const haulLength=Math.hypot(linework.x,linework.y);if(linework.yoke&&haulLength>1e-9){const projection=(mx*linework.x+my*linework.y)/haulLength;mx=linework.x/haulLength*projection;my=linework.y/haulLength*projection;}
    const next = moveBody(
      p,
      {
        x: ((dash ? p.dashX : mx) * speed * traverseMotion.walk + traverseMotion.x + linework.x + environment.x + terrain.x + raidForce.x + earlyForce.x) * DT,
        y: ((dash ? p.dashY : my) * speed * traverseMotion.walk + traverseMotion.y + linework.y + environment.y + terrain.y + raidForce.y + earlyForce.y) * DT,
      },
      data.rules.playerRadius,
      [...runtimeArena(view.arenaId,view.run.difficulty).obstacles, ...gates, ...blocks],
    );
    const tankNext=tankPredictedWalk(p,next,view,{tick:now,bounds:runtimeArena(view.arenaId,view.run.difficulty).bounds,
      obstacles:[...runtimeArena(view.arenaId,view.run.difficulty).obstacles,...gates,...blocks],lavaPits:runtimeArena(view.arenaId,view.run.difficulty).lavaPits});
    p.x = tankNext.x;
    p.y = tankNext.y;
    tankInterceptionAfterMove(p,interceptorPrevious,{tick:now,playerRadius:data.rules.playerRadius,bounds:runtimeArena(view.arenaId,view.run.difficulty).bounds,obstacles:[...runtimeArena(view.arenaId,view.run.difficulty).obstacles,...gates,...blocks],lavaPits:runtimeArena(view.arenaId,view.run.difficulty).lavaPits});
    linework.finish();
    traversePredictedAfterMove(p,{obstacles:[...runtimeArena(view.arenaId,view.run.difficulty).obstacles,...gates,...blocks]},now);
  }
}
