import { drawEngineCue } from './engine-presentation.ts';
import { drawLedgerCue, sealAnchor } from './ledger-presentation.ts';
import { drawCrowCue } from './crow-presentation.ts';
import { drawHarpCue } from './harp-presentation.ts';
import { drawChalkCue } from './chalk-presentation.ts';
import { bossTexturePresentation } from './boss-textures.ts';
import { drawMirrorCue } from './mirror-presentation.ts';
import { drawBoilerCue } from './boiler-presentation.ts';
import { drawPorcelainCue } from './porcelain-presentation.ts';
import { drawFerryCue } from './ferry-presentation.ts';
import { drawFreezerCue } from './ice-presentation.ts';
import { drawHiveCue } from './spore-presentation.ts';
import { drawInkCue } from './ink-presentation.ts';
import { drawGravediggerCue } from './gravedigger-presentation.ts';
import { drawSeamCue } from './seam-presentation.ts';
import { drawClockCue } from './clock-presentation.ts';
import { drawCanalCue } from './canal-presentation.ts';
import { drawForemanCue } from './foreman-presentation.ts';
import { drawPallbearerCue } from './pallbearer-presentation.ts';
import Phaser from 'phaser';
import type { DistrictCue } from '../shared/district-director.ts';
import { encounterArt } from './encounter-presentation.ts';

/** Drawing only. Signature shape, timing, health and safe openings come from authority. */
export class DistrictPresentation {
  private variantTint=0xffffff;
  private images = new Map<string, Phaser.GameObjects.Image>();
  private alive = new Set<string>();
  constructor(
    private scene: Phaser.Scene,
    private person: (id: string) => Phaser.GameObjects.Sprite | undefined,
  ) {}
  private image(
    id: string,
    key: string,
    x: number,
    y: number,
    w: number,
    h = w,
    frame: number | string = 0,
    alpha = 1,
    angle = 0,
    origin: readonly number[] = [.5,.5],
  ) {
    if (!this.scene.textures.exists(key)) return;
    this.alive.add(id);
    let image = this.images.get(id);
    if (!image) {
      image = this.scene.add.image(x, y, key, frame);
      this.images.set(id, image);
    }
    image
      .setTexture(key, frame)
      .setTint(this.variantTint)
      .setPosition(x, y)
      .setOrigin(origin[0],origin[1])
      .setDisplaySize(w, h)
      .setAlpha(alpha)
      .setRotation(angle)
      .setDepth(5 + y / 1000);
  }
  draw(
    h: Phaser.GameObjects.Graphics,
    f: Phaser.GameObjects.Graphics,
    cues: DistrictCue[],
    now: number,
    reduced: boolean,
    hitboxes: boolean,
    variantTint=0xffffff,
    contrast=false,
    boss={x:0,y:0},
  ) {
    this.variantTint=variantTint;
    this.alive.clear();
    const circle = (x: number, y: number, r: number, color: number, fill = 0) => {
      h.lineStyle(3, color, 0.9).strokeCircle(x, y, r);
      if (fill) h.fillStyle(color, fill).fillCircle(x, y, r);
    };
    const rect = (x: number, y: number, w: number, height: number, color: number, fill = 0) => {
      h.lineStyle(3, color, 0.9).strokeRect(x - w / 2, y - height / 2, w, height);
      if (fill) h.fillStyle(color, fill).fillRect(x - w / 2, y - height / 2, w, height);
    };
    const arrow = (x: number, y: number, a: number, color: number, size = 26) => {
      h.lineStyle(2, color, 0.9).lineBetween(
        x - Math.cos(a) * size,
        y - Math.sin(a) * size,
        x + Math.cos(a) * size,
        y + Math.sin(a) * size,
      );
      for (const d of [-0.65, 0.65])
        h.lineBetween(
          x + Math.cos(a) * size,
          y + Math.sin(a) * size,
          x + Math.cos(a) * size - Math.cos(a + d) * 12,
          y + Math.sin(a) * size - Math.sin(a + d) * 12,
        );
    };
    const coffinIntact = cues.some(cue => cue.kind === 'district-prop' && cue.role === 'coffin' && cue.health > 0);
    const coffinRaised = coffinIntact && !cues.some(cue => cue.kind === 'district-coffin-open' && cue.at <= now && now < cue.until);
    const nextNote=cues.find(cue=>cue.kind==='district-harp-note'&&!cue.skipped&&cue.at>now);
    const opening=cues.filter(q=>q.kind==='district-ledger-open'&&q.at<=now&&now<q.until)
      .sort((a,b)=>a.kind==='district-ledger-open'&&b.kind==='district-ledger-open'?b.multiplier-a.multiplier||b.until-a.until:0)[0];
    for (const cue of cues) {
      if (now >= cue.until) continue;
      const active = now >= cue.at,
        color = active ? 0xf19a77 : 0xe4cf91,
        id = String(cue.id);
      if (cue.kind === 'district-engine-drive' || cue.kind === 'district-engine-steam' ||
          (cue.kind === 'district-state' && cue.style === 'armor')) {
        drawEngineCue(h,f,cue,now,reduced,hitboxes,contrast,boss);
      } else if (cue.kind === 'district-ledger-walk' || cue.kind === 'district-ledger-print' || cue.kind === 'district-ledger-open' ||
          (cue.kind === 'district-area' && (cue.style === 'seal' || cue.style === 'cleanse'))) {
        const label=cue.kind==='district-area'&&cue.style==='seal'&&!cue.disabled?sealAnchor(cue,cues):undefined;
        if(label)this.image(id,'pilgrimage-prop-signature-6',label.x,label.y,43,43);
        drawLedgerCue(h,f,cue,now,hitboxes,contrast,boss,cue===opening,label);
      } else if (cue.kind === 'district-crow-walk' || cue.kind === 'district-crow-flight' || cue.kind === 'district-crow-open' ||
          cue.kind === 'district-bird' || cue.kind === 'district-prop' && cue.role === 'roost') {
        if(cue.kind==='district-bird'&&active){
          const clip=encounterArt.find(row=>row.bossId==='crow');
          if(clip)this.image(id,'crow-action',cue.x,cue.y,clip.displayCell,clip.displayCell,
            reduced?0:Math.floor((now-cue.at)/3)%8,1,cue.angle,[clip.origin[0],clip.origin[1]]);
        }
        drawCrowCue(h,f,cue,now,hitboxes);
      } else if (cue.kind === 'district-harp-walk' || cue.kind === 'district-harp-score' ||
          cue.kind === 'district-harp-note' || cue.kind === 'district-harp-open') {
        drawHarpCue(h,f,cue,now,nextNote?.id);
      } else if (cue.kind === 'district-chalk-walk' || cue.kind === 'district-chalk-court' ||
          cue.kind === 'district-chalk-ruling' || cue.kind === 'district-chalk-open') {
        drawChalkCue(h,f,cue,now);
      } else if (cue.kind === 'district-mirror-warp' || cue.kind === 'district-mirror-reflection' ||
          cue.kind === 'district-mirror-volley' || cue.kind === 'district-mirror-open') {
        if(cue.kind==='district-mirror-reflection'){
          const clip=encounterArt.find(row=>row.bossId==='mirror-undertaker');
          if(clip){
            const pose=bossTexturePresentation(clip.bossId,reduced?0:4,this.scene.textures.exists('mirror-undertaker-action'),clip);
            this.image(id,pose.key,cue.x,cue.y,pose.displayWidth,pose.displayHeight,pose.frame,cue.opacity,0,pose.origin);
          }
        }
        drawMirrorCue(h,f,cue,now);
      } else if (cue.kind === 'district-boiler-walk' || cue.kind === 'district-boiler-charge' ||
          cue.kind === 'district-boiler-valve' || cue.kind === 'district-boiler-steam' || cue.kind === 'district-boiler-open') {
        if(cue.kind==='district-boiler-valve')this.image(id,'pilgrimage-prop-signature-7',cue.x,cue.y,34,34,0,cue.vented?.56:1);
        drawBoilerCue(h,f,cue,now);
      } else if (cue.kind === 'district-porcelain-walk' || cue.kind === 'district-porcelain-set' || cue.kind === 'district-porcelain-route' ||
          cue.kind === 'district-porcelain-volley' || cue.kind === 'district-porcelain-crack' || cue.kind === 'district-porcelain-open') {
        drawPorcelainCue(h,f,cue,now,cue.kind!=='district-porcelain-set'||
          cues.some(piece=>piece.kind==='district-prop'&&piece.id===cue.cover&&piece.health>0));
      } else if (cue.kind === 'district-ferry-walk' || cue.kind === 'district-ferry-crossing' ||
          cue.kind === 'district-ferry-current' || cue.kind === 'district-ferry-open') {
        drawFerryCue(h,f,cue,now);
      } else if (cue.kind === 'district-freeze-walk' || cue.kind === 'district-freeze-floor' || cue.kind === 'district-freeze-spray' ||
          cue.kind === 'district-freeze-open') {
        drawFreezerCue(h,f,cue,now);
      } else if (cue.kind === 'district-hive-walk' || cue.kind === 'district-hive-dispatch' || cue.kind === 'district-hive-score' ||
          cue.kind === 'district-hive-volley' || cue.kind === 'district-hive-open') {
        drawHiveCue(h,f,cue,now);
      } else if (cue.kind === 'district-ink-walk' || cue.kind === 'district-ink-diagram' || cue.kind === 'district-ink-signature' ||
          cue.kind === 'district-ink-open') {
        drawInkCue(h,f,cue,now);
      } else if (cue.kind === 'district-digger-walk' || cue.kind === 'district-digger-lift' || cue.kind === 'district-digger-dust' ||
          cue.kind === 'district-digger-pit' || cue.kind === 'district-digger-open') {
        drawGravediggerCue(h,f,cue,now);
      } else if (cue.kind === 'district-seam-walk' || cue.kind === 'district-seam-score' || cue.kind === 'district-seam-wire' ||
          cue.kind === 'district-seam-needle' || cue.kind === 'district-seam-open') {
        drawSeamCue(h,f,cue,now);
      } else if (cue.kind === 'district-clock-walk' || cue.kind === 'district-clock-ring' || cue.kind === 'district-clock-open') {
        drawClockCue(h,f,cue,now,reduced);
      } else if (cue.kind === 'district-canal-wade' || cue.kind === 'district-canal-dive' || cue.kind === 'district-canal-pool' ||
          cue.kind === 'district-canal-surface' || cue.kind === 'district-canal-open' || cue.kind === 'district-prop' && cue.role === 'float') {
        drawCanalCue(h,f,cue,now,reduced);
      } else if (cue.kind === 'district-foreman-walk' || cue.kind === 'district-foreman-beat' ||
          cue.kind === 'district-foreman-vent' || cue.kind === 'district-foreman-valve' || cue.kind === 'district-foreman-open') {
        if (cue.kind === 'district-foreman-valve') this.image(id, 'pilgrimage-prop-signature-7', cue.x, cue.y, 35, 35, 0, cue.spent ? .57 : 1);
        drawForemanCue(h, f, cue, now);
      } else if (cue.kind === 'district-coffin-walk' || cue.kind === 'district-coffin-turn' ||
          cue.kind === 'district-coffin-charge' || cue.kind === 'district-coffin-fan' || cue.kind === 'district-coffin-open') {
        drawPallbearerCue(h, f, cue, now, coffinIntact, coffinRaised);
      } else if (cue.kind === 'district-prop') {
        if (cue.role === 'core') {
          drawEngineCue(h,f,cue,now,reduced,hitboxes,contrast,boss);
          continue;
        }
        if (cue.role==='roost' || cue.health <= 0 || cue.role==='fragment' && now<cue.at) continue;
        const key =
          'signature-' + ({ coffin: 0, ridge: 1, anchor: 2, drone: 3, fragment: 4, float: 6 } as const)[cue.role];
        const width = cue.width || cue.radius * 2.8,
          height = cue.height || cue.radius * 2.8;
        if (cue.role === 'coffin') {
          this.image(id, 'pilgrimage-prop-' + key, cue.x, cue.y, width, height, 0, 1, cue.angle);
          drawPallbearerCue(h, f, cue, now, coffinIntact, coffinRaised);
        } else if (cue.role === 'ridge') {
          this.image(id, 'pilgrimage-prop-' + key, cue.x, cue.y, Math.max(width,height), Math.min(width,height), 0, 1, cue.angle);
          h.lineStyle(2.4,0xe0bd87,.91).strokeRect(cue.x-width/2,cue.y-height/2,width,height);
        } else this.image(id, 'pilgrimage-prop-' + key, cue.x, cue.y, width + 16, height + 16);
        f.fillStyle(0x071713, 0.9).fillRect(cue.x - 26, cue.y + height / 2 + 7, 52, 5);
        f.fillStyle(0xc3dfb5, 1).fillRect(
          cue.x - 26,
          cue.y + height / 2 + 7,
          (52 * cue.health) / cue.maxHealth,
          5,
        );
        if (hitboxes && cue.role !== 'coffin') {
          if (cue.width) rect(cue.x, cue.y, cue.width, cue.height, 0xe9d5a0);
          else circle(cue.x, cue.y, cue.radius, 0xe9d5a0);
        }
      } else if (cue.kind === 'district-line') {
        const lineColor = cue.disabled ? 0xaedec3 : color;
        h.lineStyle(
          cue.disabled ? 2 : cue.width,
          lineColor,
          cue.disabled ? 0.5 : active ? 0.38 : 0.14,
        ).lineBetween(cue.x1, cue.y1, cue.x2, cue.y2);
        h.lineStyle(cue.disabled ? 1 : 2, lineColor, 0.95).lineBetween(
          cue.x1,
          cue.y1,
          cue.x2,
          cue.y2,
        );
        if (cue.disabled)
          arrow(
            (cue.x1 + cue.x2) / 2,
            (cue.y1 + cue.y2) / 2,
            Math.atan2(cue.y2 - cue.y1, cue.x2 - cue.x1) + Math.PI / 2,
            lineColor,
            17,
          );
      } else if (cue.kind === 'district-area') {
        const neutral = cue.style === 'valve',
          safe = cue.disabled || neutral;
        const tint = safe
          ? 0xa7d9c3
          : cue.style === 'ice' || cue.style === 'water'
            ? 0xa5c5d0
            : color;
        if (cue.style === 'ghost') {
          if (!active) continue;
          if (cue.targetId === 'regent') {
            const clip = encounterArt.find((e) => e.bossId === 'regent');
            if (clip)
              this.image(
                id,
                'regent-action',
                cue.x,
                cue.y - clip.displayCell * 0.33,
                clip.displayCell,
                clip.displayCell,
                0,
                0.35,
              );
          } else {
            const source = this.person(cue.targetId);
            if (source)
              this.image(
                id,
                source.texture.key,
                cue.x,
                cue.y - source.displayHeight * 0.3,
                source.displayWidth,
                source.displayHeight,
                source.frame.name,
                0.35,
              );
          }
          circle(cue.x, cue.y, 11, 0xb3ccbc, 0.03);
          continue;
        }
        if (cue.radius) circle(cue.x, cue.y, cue.radius, tint, active && !safe ? 0.12 : 0.025);
        else if (cue.width) rect(cue.x, cue.y, cue.width, cue.height, tint, active ? 0.1 : 0.025);
        if (cue.style === 'valve') {
          this.image(
            id,
            'pilgrimage-prop-signature-5',
            cue.x,
            cue.y,
            45,
            45,
            0,
            cue.disabled ? 0.45 : 1,
          );
          h.lineStyle(5, 0xece1b5, 0.95)
            .beginPath()
            .arc(
              cue.x,
              cue.y,
              Math.max(25, cue.radius - 12),
              -Math.PI / 2,
              -Math.PI / 2 +
                Math.PI * 2 * Math.min(1, cue.progress / (cue.targetId === 'salt' ? 60 : 36)),
            )
            .strokePath();
        } else if (cue.style === 'ice') {
          for (let i = -1; i <= 1; i++)
            h.lineStyle(2, tint, 0.6).lineBetween(
              cue.x - 30,
              cue.y + i * 75 + 25,
              cue.x + 30,
              cue.y + i * 75 - 25,
            );
        } else if (cue.style === 'water') {
          for (let i = -1; i <= 1; i++)
            h.lineStyle(2, tint, 0.55).lineBetween(
              cue.x - Math.min(cue.width / 3, 80),
              cue.y + i * 22,
              cue.x + Math.min(cue.width / 3, 80),
              cue.y + i * 22,
            );
        }
      } else if (cue.kind === 'district-state') {
        if (cue.style === 'warp' && cue.index !== -1) {
          circle(cue.endX, cue.endY, 40, 0xb9ccc0, 0.02);
          circle(cue.x, cue.y, 12, 0xc6c9ba, 0.08);
        } else if (cue.style === 'warp' && cue.index === -1) {
          h.lineStyle(3, color, 0.8).lineBetween(cue.x, cue.y, cue.x + cue.endX, cue.y + cue.endY);
          arrow(cue.x + cue.endX, cue.y + cue.endY, Math.atan2(cue.endY, cue.endX), color, 24);
        }
      }
    }
    for (const [id, image] of this.images)
      if (!this.alive.has(id)) {
        image.destroy();
        this.images.delete(id);
      }
  }
}
