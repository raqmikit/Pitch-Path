import assert from 'node:assert/strict';
import {ENGLAND_DEVELOPMENT_TEAMS,SENIOR_NATIONAL_TEAMS,getNationalTeam,selectNationalSquad} from '../src/data/global/nationalTeams';
assert.equal(SENIOR_NATIONAL_TEAMS.length,211);assert.equal(ENGLAND_DEVELOPMENT_TEAMS.length,7);assert.equal(getNationalTeam('nt-eng-senior')?.identityQuality,'VERIFIED');
for(const t of ENGLAND_DEVELOPMENT_TEAMS){assert.equal(getNationalTeam(t.id),t);assert.equal(t.associationId,'fa-eng');assert.throws(()=>selectNationalSquad('c',t.id,['p'],()=> 'eligible'));assert.throws(()=>selectNationalSquad('c',t.id,['p'],()=> 'eligible',null,()=> 'unknown'));assert.deepEqual(selectNationalSquad('c',t.id,['p'],()=> 'eligible',null,()=> 'eligible').playerIds,['p']);}
console.log('England national identity and age gate PASS');
