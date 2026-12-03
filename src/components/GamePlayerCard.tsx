import React from 'react';
import { PlayerAvatarGraphic } from './PlayerAvatarGraphic';
import type { SquadPlayer } from '../types/career';
type Props={player:Pick<SquadPlayer,'id'|'name'|'role'|'shirtNumber'|'ca'>;rating:string;fitness?:number;injured?:boolean;captain?:boolean;position?:string;warning?:boolean;primaryColor?:string;secondaryColor?:string};
export function GamePlayerCard({player,rating,fitness,injured,captain,position,warning,primaryColor,secondaryColor}:Props){
 return <span className="pp-player-card" data-testid="game-player-card" data-injured={Boolean(injured)} data-warning={Boolean(warning)}>
  <span className="pp-player-card-top"><b>{rating}</b><span>#{player.shirtNumber||'—'}{captain?' · C':''}</span></span>
  <span className="pp-player-portrait"><PlayerAvatarGraphic player={player} primaryColor={primaryColor} secondaryColor={secondaryColor} size={44}/></span>
  <strong className="pp-player-name" title={player.name}>{player.name}</strong>
  <span className="pp-player-meta"><span>{position??player.role}</span><span>{injured?'مصاب':fitness!==undefined?fitness+'%':''}{warning?' ⚠':''}</span></span>
  {fitness!==undefined&&<span className="pp-player-energy"><i style={{width:Math.max(0,Math.min(100,fitness))+'%'}}/></span>}
 </span>;
}
