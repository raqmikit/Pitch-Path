/** Fictional match officials and representation; never attributed to real licensed people. */
export function generatedMatchOfficial(season:number,fixtureId:string){
 if(!Number.isSafeInteger(season)||season<1||!fixtureId.trim())throw Error('Invalid fixture scope');
 return {id:JSON.stringify(['generated-official',season,fixtureId]),role:'referee' as const,quality:'GENERATED' as const,realOfficialId:null};
}
export function generatedTransferRepresentation(season:number,clubId:string,targetId:string){
 if(!Number.isSafeInteger(season)||season<1||!clubId.trim()||!targetId.trim())throw Error('Invalid transfer scope');
 return {id:JSON.stringify(['generated-representation',season,clubId,targetId]),quality:'GENERATED' as const,agentId:null,fee:null,status:'unassigned' as const};
}
