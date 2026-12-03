/** Read-only compatibility projection of legacy club city labels. Not a verified gazetteer. */
import { WORLD_COUNTRIES,WORLD_CLUBS } from '../worldDatabase';
import { territoryForLegacyCountry } from './territories';
export interface CityReference {readonly id:string;readonly territoryId:string;readonly name:string;readonly quality:'UNKNOWN';readonly source:string}
const countryTerritories=new Map(WORLD_COUNTRIES.map(c=>[c.id,territoryForLegacyCountry(c)]));
const cities=new Map<string,CityReference>();
const clubCities=new Map<string,string>();
for(const c of WORLD_CLUBS){
 const t=countryTerritories.get(c.countryId); const label=c.city.trim();
 if(!t||!label||label==='—'||label==='-'||label==='–'||label.includes('افتراضي'))continue;
 // Encode complete normalized name, avoiding lossy slug collisions.
 const id='city:'+t.id+':'+encodeURIComponent(label.normalize('NFC').toLowerCase());
 if(!cities.has(id))cities.set(id,Object.freeze({id,territoryId:t.id,name:label,quality:'UNKNOWN',source:'legacy:src/data/worldDatabase.ts'}));
 clubCities.set(c.id,id);
}
export const LEGACY_CITY_REFERENCES:readonly CityReference[]=Object.freeze([...cities.values()]);
export const cityForLegacyClub=(clubId:string):CityReference|undefined=>{const id=clubCities.get(clubId);return id?cities.get(id):undefined;};
export const citiesForTerritory=(territoryId:string):readonly CityReference[]=>LEGACY_CITY_REFERENCES.filter(c=>c.territoryId===territoryId);
