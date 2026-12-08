import { drawLeviathan, drawLeviathanRib } from './leviathan-presentation.ts';
import Phaser from 'phaser';
import type { RaidCue, TripletGap } from '../shared/raid-director.ts';
import { HZ } from '../shared/protocol.ts';
import { encounterArt } from './encounter-presentation.ts';
import { number } from './i18n.ts';

export function keeperFrame(signal: TripletGap | undefined, now: number, reduced: boolean) {
  if (reduced || !signal) return 0;
  if (now>=signal.at) return now<signal.at+7 ? 4 : now<signal.until-7 ? 5 : 6;
  const remaining=signal.at-now;
  return remaining>27 ? 1 : remaining>10 ? 2 : 3;
}

export function colossusFrame(cues:readonly RaidCue[], now:number, reduced:boolean) {
  if(reduced) return 0;
  const current=cues.filter(cue=>now<cue.until);
  if(current.some(cue=>cue.kind==='raid-colossus' && cue.style==='recovery' && now>=cue.at)) return 6;
  const release=current.find(cue=>cue.kind==='raid-colossus' && (cue.style==='snap'||cue.style==='ring') &&
    cue.warnAt<=now && !cue.disabled);
  if(release) return now>=release.at?4:now>=release.at-12?3:2;
  const drag=current.find(cue=>cue.kind==='raid-lane' && cue.style==='pull' && !cue.disabled && now>=(cue.warnAt??0));
  if(drag) return now>=drag.at?5:now>=drag.at-12?3:1;
  return current.some(cue=>cue.kind==='raid-colossus' && cue.style==='stride' && now>=cue.at)?
    Math.floor(now/7)%2:0;
}

/** Geometry and timing are authoritative. These sprites never add collision. */
export class RaidPresentation {
  private images = new Map<number, Phaser.GameObjects.Image>();
  private labels = new Map<number, Phaser.GameObjects.Text>();
  constructor(private scene: Phaser.Scene) {}
  draw(
    h: Phaser.GameObjects.Graphics,
    f: Phaser.GameObjects.Graphics,
    cues: RaidCue[],
    now: number,
    reduced: boolean,
    hitboxes: boolean,
    variantTint=0xffffff,
    highContrast=false,
  ) {
    const alive = new Set<number>(),
      labelled = new Set<number>();
    const image = (
      id: number,
      key: string,
      x: number,
      y: number,
      w: number,
      height = w,
      frame = 0,
      originY = 0.5,
    ) => {
      if (!this.scene.textures.exists(key)) return;
      alive.add(id);
      let im = this.images.get(id);
      if (!im) {
        im = this.scene.add.image(x, y, key, frame);
        this.images.set(id, im);
      }
      im.setTexture(key, frame)
        .setTint(variantTint)
        .setPosition(x, y)
        .setOrigin(0.5, originY)
        .setDisplaySize(w, height)
        .setDepth(5 + y / 1000);
      return im;
    };
    const circle = (x: number, y: number, r: number, color: number, fill = 0.02) => {
      h.lineStyle(3, color, 0.95).strokeCircle(x, y, r);
      h.fillStyle(color, fill).fillCircle(x, y, r);
    };
    const caption=(id:number,x:number,y:number,value:number)=>{
      labelled.add(id);
      let label=this.labels.get(id);
      if(!label) {
        label=this.scene.add.text(x,y,'',{fontFamily:'sans-serif',fontSize:'16px',color:'#fae9ba',
          backgroundColor:'#18352f',padding:{x:4,y:2}}).setOrigin(.5);
        this.labels.set(id,label);
      }
      label.setPosition(x,y).setText(number(value)).setAlpha(1).setDepth(8);
    };
    const timer = (id:number, x:number, y:number, ticks:number) => caption(id, x, y, Math.ceil(ticks / HZ));
    for (const c of cues) {
      if (now >= c.until || ((c.kind==='raid-lane' || c.kind==='raid-gap') && now<(c.warnAt??0))) continue;
      const active = now >= c.at,
        color = active ? 0xf0a07d : 0xe4d29c;
      if (c.kind === 'raid-leviathan') {
        drawLeviathan(h, f, c, now, highContrast, hitboxes, caption);
        continue;
      }
      if (c.kind === 'raid-prop') {
        if (c.role === 'rib') {
          drawLeviathanRib(f, c, now, highContrast, caption);
          continue;
        }
        if (c.health <= 0) continue;
        const part =
          c.role === 'keeper'
            ? 'bell-keeper'
            : c.role === 'attendant'
              ? 'throne-attendant'
              : undefined;
        if (part) {
          const clip = encounterArt.find((e) => e.bossId === part)!;
          const signal=c.role==='keeper' ? cues.find((cue):cue is TripletGap=>cue.kind==='raid-gap' &&
            cue.caster===c.id && !cue.disabled && cue.warnAt<=now && now<cue.until) : undefined;
          const frame=c.role==='keeper' ? keeperFrame(signal,now,reduced) : reduced ? 0 : Math.floor(now/5)%2;
          const moving=c.role==='keeper' && Math.hypot(c.x-c.oldX,c.y-c.oldY)>.35;
          const bob=moving && !reduced ? 1.8*Math.sin(now/2.8) : 0;
          const actor=image(
            c.id,
            part + '-action',
            c.x,
            c.y+bob,
            clip.displayCell,
            clip.displayCell,
            frame,
            clip.origin[1],
          );
          if (actor && moving && Math.abs(c.x-c.oldX)>.12) actor.setFlipX(c.x<c.oldX);
        } else {
          const index = ({ pylon: 0, core: 4, wall: 3 } as const)[
            c.role as 'pylon' | 'core' | 'wall'
          ];
          image(c.id, 'raid-prop-' + index, c.x, c.y, c.radius * 2.5);
        }
        const tint = c.active && c.role === 'keeper' ? 0xf4dba6 : 0xc0dfc1;
        if (c.role === 'keeper' || hitboxes)
          circle(c.x, c.y, c.radius + 4, tint, 0.035);
        if(c.role==='pylon' && c.active) {
          const mark=highContrast?0xffffff:0xffd28f, r=c.radius+12;
          h.lineStyle(3,mark,.9)
            .lineBetween(c.x-r,c.y,c.x,c.y-r).lineBetween(c.x,c.y-r,c.x+r,c.y)
            .lineBetween(c.x+r,c.y,c.x,c.y+r).lineBetween(c.x,c.y+r,c.x-r,c.y);
        }
        if (c.role !== 'keeper') {
          f.fillStyle(0x0e231d, 1).fillRect(c.x - 25, c.y + c.radius + 10, 50, 5);
          f.fillStyle(tint, 1).fillRect(
            c.x - 25,
            c.y + c.radius + 10,
            (50 * c.health) / c.maxHealth,
            5,
          );
        }
        if (c.role === 'keeper' && c.active) {
          h.lineStyle(4, 0xf1dba3, 0.95)
            .beginPath()
            .arc(
              c.x,
              c.y,
              c.radius + 11,
              -Math.PI / 2,
              -Math.PI / 2 + (Math.PI * 2 * c.interrupt) / c.maximumInterrupt,
            )
            .strokePath();
        }
      } else if (c.kind === 'raid-lane') {
        const tint = c.disabled ? 0xaddfc1 : c.style === 'pull' ? highContrast?0xffffff:0xaec5cc : color;
        const width = c.disabled ? 2 : c.width,
          alpha = c.disabled ? 0.45 : active ? 0.28 : 0.09;
        h.lineStyle(width, tint, alpha).lineBetween(c.x1, c.y1, c.x2, c.y2);
        if (!c.disabled) {
          h.fillStyle(tint, alpha)
            .fillCircle(c.x1, c.y1, width / 2)
            .fillCircle(c.x2, c.y2, width / 2);
        }
        h.lineStyle(2, tint, 0.9).lineBetween(c.x1, c.y1, c.x2, c.y2);
        if (c.style === 'pull' && !c.disabled) {
          const direction=Math.atan2(c.forceY,c.forceX);
          const dx=Math.cos(direction),dy=Math.sin(direction);
          for (let i = 1; i <= 3; i++) {
            const x=c.x1+(c.x2-c.x1)*i/4, y=c.y1+(c.y2-c.y1)*i/4;
            h.lineStyle(3, tint, 0.9)
              .lineBetween(x-dx*16,y-dy*16,x+dx*16,y+dy*16)
              .lineBetween(x+dx*16,y+dy*16,x+dx*6-dy*8,y+dy*6+dx*8)
              .lineBetween(x+dx*16,y+dy*16,x+dx*6+dy*8,y+dy*6-dx*8);
          }
          if(c.escape) {
            const mark=highContrast?0xffffff:0xb9efd1;
            h.lineStyle(3,mark,.9)
              .lineBetween(c.escape.x-15,c.escape.y-10,c.escape.x-15,c.escape.y+10)
              .lineBetween(c.escape.x+15,c.escape.y-10,c.escape.x+15,c.escape.y+10);
            if(!active) timer(c.id,c.escape.x,c.escape.y-19,c.at-now);
          }
        }
      } else if (c.kind === 'raid-colossus') {
        if('warnAt' in c && (now<c.warnAt || c.disabled)) continue;
        const mark=highContrast?0xffffff:0xebbb91;
        if(c.style==='snap') {
          const dx=c.x2-c.x1, dy=c.y2-c.y1, length=Math.hypot(dx,dy);
          h.lineStyle(c.width,mark,active?.24:.08).lineBetween(c.x1,c.y1,c.x2,c.y2);
          h.lineStyle(3,mark,.9);
          for(let start=0;start<length;start+=23) {
            const a=start/length, b=Math.min(start+10,length)/length;
            h.lineBetween(c.x1+dx*a,c.y1+dy*a,c.x1+dx*b,c.y1+dy*b);
          }
          if(!active) timer(c.id,(c.x1+c.x2)/2,(c.y1+c.y2)/2-24,c.at-now);
        } else if(c.style==='ring') {
          const radius=60, start=c.gapAngle+c.gap/2, end=start+2*Math.PI-c.gap;
          h.lineStyle(active?5:3,mark,.9).beginPath().arc(c.x,c.y,radius,start,end).strokePath();
          for(const angle of [start,end]) h.lineBetween(c.x+Math.cos(angle)*48,c.y+Math.sin(angle)*48,
            c.x+Math.cos(angle)*78,c.y+Math.sin(angle)*78);
          if(!active) timer(c.id,c.x,c.y-47,c.at-now);
        } else if(c.style==='stride') {
          h.lineStyle(2,mark,.4).lineBetween(c.from.x,c.from.y,c.to.x,c.to.y).strokeCircle(c.to.x,c.to.y,11);
        } else {
          const ready=highContrast?0xffffff:0xf6dda1;
          h.lineStyle(3,ready,.9).lineBetween(c.x-17,c.y-27,c.x,c.y-16).lineBetween(c.x,c.y-16,c.x+17,c.y-27);
          h.lineBetween(c.x-11,c.y-18,c.x,c.y-10).lineBetween(c.x,c.y-10,c.x+11,c.y-18);
          timer(c.id,c.x,c.y-50,c.until-now);
        }
      } else if (c.kind === 'raid-gap') {
        const mark=highContrast?0xffffff:c.disabled?0xb5ddc0:0x98e1d9;
        const across=c.axis==='east-west';
        const limits=[-1,1].map(side=>({
          x:c.x+(across?side*c.radius:0),y:c.y+(across?0:side*c.radius),
        }));
        h.lineStyle(active?3:2,mark,c.disabled?.48:.91);
        for (const edge of limits) {
          const x=across?0:11, y=across?11:0;
          h.lineBetween(edge.x-x,edge.y-y,edge.x+x,edge.y+y);
        }
        if (!c.disabled) {
          h.strokeCircle(c.x,c.y,6);
          if (c.turn && !active) {
            h.lineStyle(1.4,mark,.43).lineBetween(c.turn.x,c.turn.y,c.x,c.y).strokeCircle(c.turn.x,c.turn.y,4);
          }
          for (let bead=0;bead<=c.answer;bead++) h.fillStyle(mark,.9).fillCircle(c.x+(bead-c.answer/2)*9,c.y-17,2);
        }
      } else if (c.kind === 'raid-pad') {
        const tint = c.disabled ? 0x7aab92 : 0xafdcc3;
        circle(c.x, c.y, c.radius, tint, 0.04);
        if (c.style === 'valve') {
          image(c.id, 'raid-prop-2', c.x, c.y, 48);
          labelled.add(c.id);
          let label = this.labels.get(c.id);
          if (!label) {
            label = this.scene.add
              .text(c.x, c.y, 'F', {
                fontFamily: 'sans-serif',
                fontSize: '15px',
                color: '#f0e3b9',
                backgroundColor: '#18352f',
              })
              .setOrigin(0.5);
            this.labels.set(c.id, label);
          }
          label
            .setPosition(c.x, c.y + 35)
            .setAlpha(c.disabled ? 0.4 : 1)
            .setDepth(8);
          h.lineStyle(5, 0xe9dca5, 1)
            .beginPath()
            .arc(
              c.x,
              c.y,
              34,
              -Math.PI / 2,
              -Math.PI / 2 + Math.PI * 2 * Math.min(1, c.progress / 45),
            )
            .strokePath();
        } else {
          h.lineStyle(3, tint, 0.95)
            .strokeRect(c.x - 16, c.y - 16, 32, 32)
            .lineBetween(c.x - 10, c.y, c.x + 10, c.y)
            .lineBetween(c.x, c.y - 10, c.x, c.y + 10);
        }
      } else if (c.kind === 'raid-state') {
        if (c.style === 'procession') {
          circle(c.endX, c.endY, 32, c.progress ? 0xafdcc3 : 0xe3d49f);
          h.lineStyle(2, 0xcbd2b3, 0.6).lineBetween(c.x, c.y, c.endX, c.endY);
        } else if (c.style === 'breath') {
          circle(c.x, c.y, 72, active ? 0xa7c6ce : 0xe3d49f);
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3,
              x = c.x + Math.cos(a) * 110,
              y = c.y + Math.sin(a) * 110;
            h.lineStyle(2, 0xa7c6ce, 0.75).lineBetween(
              x,
              y,
              c.x + Math.cos(a) * 80,
              c.y + Math.sin(a) * 80,
            );
          }
        } else if (c.style === 'exhale' && !active) {
          circle(c.x, c.y, 82 + c.index * 12, 0xd5c8a1);
        }
      }
    }
    for (const [id, im] of this.images)
      if (!alive.has(id)) {
        im.destroy();
        this.images.delete(id);
      }
    for (const [id, label] of this.labels)
      if (!labelled.has(id)) {
        label.destroy();
        this.labels.delete(id);
      }
  }
}
