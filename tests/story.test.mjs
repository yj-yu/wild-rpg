import assert from "node:assert/strict";
import {posterParts} from "../graphics/notebook-bundle.mjs";
import {CHAPTERS,EVENTS,BOOK_ROUTE,POSTER_ROUTE,posterSite,apprenticeSite,bookCast,bookCargo,activeCargo,eventAvailable,initial,restore,chooseRole,finish,visit,spend,award,xpNeed,newBout,intent,boutTurn,resolveEvent,maxHP,canStartBout,startBout,playBoutTurn,startPaper,paperTurn,checkpointArena,PROOF_ROUNDS,startProof,proofTurn,nextRouteEvent,trackRoute,storyObjective} from "../gameplay/story-state.mjs";
let s=initial();
assert(!finish(s,"duhan",{choice:0}));
assert(chooseRole(s,"runner",3));assert.equal(s.stats.agility,2);assert(!chooseRole(s,"fighter"));
assert(!finish(s,"market",{choice:0}));assert(finish(s,"duhan",{choice:0}));assert.equal(s.chapter,1);
assert(!finish(s,"market",{guildCompleted:3}));assert(finish(s,"market",{guildCompleted:4}));
assert(finish(s,"park",{choice:1}));assert(s.level>=2);assert(s.points>=2);assert(spend(s,"strength"));
assert(!finish(s,"theater",{won:false}));
let b=newBout(s);const counter={strike:"guard",guard:"feint",feint:"strike"};for(let i=0;i<14&&b.status==="active";i++)b=boutTurn(b,counter[intent(b)],s.stats);
assert.equal(b.status,"won");assert(finish(s,"theater",{won:true}));
assert(!finish(s,"hq"));s.ride=120;assert(finish(s,"hq"));assert(finish(s,"gumajeok",{choice:0}));assert.equal(s.chapter,CHAPTERS.length);assert(!finish(s,"gumajeok",{choice:1}));
assert(visit(s,"market"));assert(!visit(s,"market"));
assert(!resolveEvent(s,"ledger",0,"hq"));assert(resolveEvent(s,"ledger",0,"market"));assert(!resolveEvent(s,"ledger",0,"market"));assert.equal(s.events.length,1);assert.equal(EVENTS.length,21);
assert.deepEqual(restore(JSON.parse(JSON.stringify(s))),s);
assert.equal(restore({version:1,level:999,stats:{strength:-100},hp:-1}).level,50);
assert.equal(restore({version:1,hp:-1}).hp,1);
console.log("story progression, 6 chapters, 21 side events and sparring passed");

// Persist fatigue and damage before a player can close/reload the chronicle.
let f=initial();assert.equal(startBout(f),null);assert(chooseRole(f,"fighter"));
f.stamina=7;assert(!canStartBout(f));assert.equal(startBout(f),null);assert.equal(f.stamina,7);
f.stamina=8;let trial=startBout(f);assert(trial);assert.equal(f.stamina,0);
const healthy=f.hp;trial=playBoutTurn(f,trial,"feint");assert(f.hp<healthy);
assert.equal(restore(JSON.parse(JSON.stringify(f))).hp,f.hp);
assert.equal(restore(JSON.parse(JSON.stringify(f))).stamina,0);
assert.equal(startBout(f),null);const damaged=f.hp;
assert.equal(playBoutTurn(f,trial,"bad"),trial);assert.equal(f.hp,damaged);
console.log("sparring stamina, immediate damage and reload tests passed");

let paper=initial();assert(!startPaper(paper,"park"));assert(chooseRole(paper,"runner"));
assert(!startPaper(paper,"hq"));assert(!resolveEvent(paper,"paper-bout",0,"park"));
const beforePaper=paper.stamina;assert(startPaper(paper,"park"));assert.equal(paper.stamina,beforePaper-6);
assert(!startPaper(paper,"park"));assert(!resolveEvent(paper,"paper-bout",1,"park"));
assert.equal(paperTurn(paper,"hq","tap"),null);assert.equal(paperTurn(paper,"park","invalid"),null);
assert.equal(paperTurn(paper,"park","tap").status,"active");
paper=restore(JSON.parse(JSON.stringify(paper)));assert.deepEqual(paper.paper,{round:1,score:1});
assert.equal(paperTurn(paper,"park","edge").score,2);const preTrust=paper.trust;
assert.equal(paperTurn(paper,"park","tap").status,"won");assert.equal(paper.trust,preTrust+2);assert(paper.events.includes("paper-bout"));
assert.equal(paper.paper,null);assert(!startPaper(paper,"park"));assert.equal(paperTurn(paper,"park","power"),null);
assert.deepEqual(restore(JSON.parse(JSON.stringify(paper))),paper);
let retry=initial();chooseRole(retry,"merchant");assert(startPaper(retry,"park"));
paperTurn(retry,"park","power");paperTurn(retry,"park","tap");assert.equal(paperTurn(retry,"park","edge").status,"lost");
assert(!retry.events.includes("paper-bout"));assert(startPaper(retry,"park"));
let fan=initial();chooseRole(fan,"fighter");assert(resolveEvent(fan,"paper-bout",1,"park"));assert(!startPaper(fan,"park"));
assert.equal(restore({...initial(),role:"runner",paper:{round:2,score:3}}).paper,null);
console.log("paper game location, stamina, resume, loss/retry and one-time reward passed");

// Real-time arena interruption: persist losses but never a win, chapter or XP.
let arena=initial();assert(!checkpointArena(arena,50,50));assert(chooseRole(arena,"fighter"));
const beforeArena={xp:arena.xp,wins:arena.wins,chapter:arena.chapter};
assert(checkpointArena(arena,72,91));assert.equal(arena.hp,72);assert.equal(arena.stamina,91);
assert(!checkpointArena(arena,100,100));assert(!checkpointArena(arena,NaN,10));assert(!checkpointArena(arena,1,Infinity));
assert(checkpointArena(arena,0,0));arena=restore(JSON.parse(JSON.stringify(arena)));
assert.equal(arena.hp,1);assert.equal(arena.stamina,0);
assert.deepEqual({xp:arena.xp,wins:arena.wins,chapter:arena.chapter},beforeArena);
console.log("arena checkpoint, no healing, invalid input and reload without rewards passed");

 // The original bookshop route is an ordered three-location activity, not three independent rewards.
 let reader=initial();const [first,second,third]=BOOK_ROUTE;
 const evt=id=>EVENTS.find(e=>e.id===id);
 assert(!eventAvailable(reader,evt(first)));assert(chooseRole(reader,"runner"));
 assert(eventAvailable(reader,evt(first)));assert(!eventAvailable(reader,evt(second)));
 assert(!resolveEvent(reader,third,0,"hq"));assert(!resolveEvent(reader,second,0,"market"));
 assert(!resolveEvent(reader,first,0,"market"));assert(resolveEvent(reader,first,1,"theater"));
 assert(!resolveEvent(reader,first,1,"theater"));assert(eventAvailable(reader,evt(second)));
 reader=restore(JSON.parse(JSON.stringify(reader)));assert(eventAvailable(reader,evt(second)));
 assert(!resolveEvent(reader,second,2,"market"));assert(resolveEvent(reader,second,0,"market"));
 reader=restore(JSON.parse(JSON.stringify(reader)));assert(eventAvailable(reader,evt(third)));
 assert(!resolveEvent(reader,third,0,"market"));assert(resolveEvent(reader,third,1,"hq"));
 assert.equal(reader.xp,90);assert.equal(reader.trust,7);assert(BOOK_ROUTE.slice(0,3).every(id=>reader.events.includes(id)));
 assert(!resolveEvent(reader,third,1,"hq"));assert(!eventAvailable(reader,evt(third)));
 assert.deepEqual(restore(JSON.parse(JSON.stringify(reader))),reader);
 assert.deepEqual(restore({...initial(),role:"runner",events:[second,third]}).events,[]);
 console.log("bookshop route prerequisite, location, save, reward and duplicate prevention passed");

// Fictional cast follows the saved route stage, without introducing another save key.
let castState=initial();assert.deepEqual(bookCast(castState),{teacher:"theater",merchant:"market"});
chooseRole(castState,"runner");assert(resolveEvent(castState,"book-request",0,"theater"));
assert.deepEqual(bookCast(castState),{teacher:null,merchant:"market"});
castState=restore(JSON.parse(JSON.stringify(castState)));
assert(resolveEvent(castState,"book-paper",0,"market"));assert.deepEqual(bookCast(castState),{teacher:"hq",merchant:"hq"});
assert(resolveEvent(castState,"book-return",0,"hq"));assert.deepEqual(bookCast(restore(castState)),{teacher:"hq",merchant:"hq"});
console.log("bookshop cast stage and save restoration passed");

 // Follow-up is an actual location-gated continuation, compatible with an existing three-stage save.
 assert(!resolveEvent(reader,"reading-circle",0,"park"));
 assert(!resolveEvent(reader,"reading-plan",0,"market"));
 assert(resolveEvent(reader,"reading-plan",1,"hq"));
 assert.equal(bookCast(reader).teacher,"park");
 assert(!resolveEvent(reader,"reading-plan",1,"hq"));
 reader=restore(JSON.parse(JSON.stringify(reader)));
 assert.equal(bookCast(reader).teacher,"park");
 assert(!resolveEvent(reader,"reading-circle",0,"hq"));
 assert(resolveEvent(reader,"reading-circle",0,"park"));
 assert.equal(bookCast(reader).teacher,"hq");
 assert.equal(reader.trust,12);
 assert.equal(reader.level,2);
 assert.equal(reader.xp,30);
 assert(!resolveEvent(reader,"reading-circle",0,"park"));
 assert(BOOK_ROUTE.slice(0,5).every(id=>reader.events.includes(id)));
 assert.deepEqual(restore({...initial(),role:"runner",events:["reading-circle","reading-plan"]}).events,[]);
 assert.deepEqual(restore(reader),reader);
 console.log("reading circle location, save compatibility and one-time rewards passed");

 // A five-stage save can continue the notebook delivery. Both rewards are mutually exclusive.
 assert.equal(bookCast(reader).merchant,"hq");
 assert(!resolveEvent(reader,"reading-receipt",0,"market"));
 assert(!resolveEvent(reader,"reading-distribute",0,"market"));
 assert(resolveEvent(reader,"reading-distribute",0,"hq"));
 assert.equal(bookCast(reader).merchant,"market");
 reader=restore(JSON.parse(JSON.stringify(reader)));
 assert(!resolveEvent(reader,"reading-receipt",1,"hq"));
 const deliveryTrust=reader.trust,deliveryXP=reader.xp;
 const alternate=restore(reader);
 assert(resolveEvent(reader,"reading-receipt",1,"market"));
 assert.equal(reader.trust,deliveryTrust+4);assert.equal(reader.xp,deliveryXP+25);
 assert(resolveEvent(alternate,"reading-receipt",0,"market"));
 assert.equal(alternate.trust,deliveryTrust+2);assert.equal(alternate.xp,deliveryXP+45);
 assert(!resolveEvent(reader,"reading-receipt",0,"market"));
 assert(BOOK_ROUTE.every(id=>reader.events.includes(id)));
 assert.deepEqual(restore(reader),reader);
 assert.deepEqual(restore({...initial(),role:"runner",events:["reading-receipt"]}).events,[]);
 console.log("notebook delivery location, save and exclusive reward branches passed");

// Cargo is derived from the existing save; no duplicate inventory on reload.
{
 const c=initial();assert.equal(bookCargo(c),null);assert(chooseRole(c,"runner"));
 const site=id=>EVENTS.find(e=>e.id===id).site;
 for(const id of BOOK_ROUTE){
  assert(resolveEvent(c,id,0,site(id)));
  const expected=id==="book-paper"?"paper":id==="reading-distribute"?"notebooks":null;
  assert.equal(bookCargo(c),expected);
  assert.equal(bookCargo(restore(JSON.parse(JSON.stringify(c)))),expected);
 }
 assert.equal(bookCargo(restore({...initial(),role:"runner",events:["reading-distribute"]})),null);
 console.log("book cargo derivation, old save and delivery cleanup passed");
}

 // The cinema route extends an existing saved poster episode, not a duplicate reward.
{
 let p=initial();assert.equal(posterSite(p),"theater");assert(!resolveEvent(p,"poster-proof",0,"market"));
 assert(chooseRole(p,"runner"));assert(!resolveEvent(p,"poster-proof",0,"market"));
 assert(resolveEvent(p,"posters",0,"theater"));p=restore(JSON.parse(JSON.stringify(p)));
 assert.equal(posterSite(p),"market");assert(!resolveEvent(p,"poster-proof",0,"theater"));
 assert(resolveEvent(p,"poster-proof",0,"market"));assert.equal(posterSite(p),"theater");
 assert(!resolveEvent(p,"poster-proof",0,"market"));p=restore(JSON.parse(JSON.stringify(p)));
 const before=p.trust;assert(!resolveEvent(p,"poster-return",1,"market"));assert(resolveEvent(p,"poster-return",1,"theater"));
 assert.equal(p.trust,before+4);assert(!resolveEvent(p,"poster-return",0,"theater"));
 assert(POSTER_ROUTE.slice(0,3).every(id=>p.events.includes(id)));assert.deepEqual(restore(p),p);
 assert.deepEqual(restore({...initial(),role:"runner",events:["poster-proof","poster-return"]}).events,[]);
 console.log("cinema printer location, old save, reward and duplicate prevention passed");
}

{
 let p=initial();assert.equal(activeCargo(p),null);chooseRole(p,"runner");
 assert(resolveEvent(p,"posters",0,"theater"));assert.equal(activeCargo(p),null);
 assert(resolveEvent(p,"poster-proof",0,"market"));assert.deepEqual(activeCargo(p),{kind:"posters",site:"theater"});
 p=restore(JSON.parse(JSON.stringify(p)));assert.deepEqual(activeCargo(p),{kind:"posters",site:"theater"});
 assert(resolveEvent(p,"book-request",0,"theater"));assert(resolveEvent(p,"book-paper",0,"market"));
 assert.deepEqual(activeCargo(p),{kind:"paper",site:"hq"});assert(!resolveEvent(p,"poster-return",0,"theater"));
 assert(resolveEvent(p,"book-return",0,"hq"));assert.deepEqual(activeCargo(p),{kind:"posters",site:"theater"});
 assert(!resolveEvent(p,"poster-return",0,"market"));
 assert(resolveEvent(p,"poster-return",0,"theater"));assert.equal(activeCargo(p),null);
 assert(!resolveEvent(p,"poster-return",0,"theater"));
 assert.equal(activeCargo(restore({...initial(),role:"runner",events:["poster-proof"]})),null);
 const parts=posterParts();assert.equal(parts.length,23);
 assert.equal(parts.filter(x=>x.material==="ink").length,6);
 assert(parts.every(x=>x.size.every(n=>Number.isFinite(n)&&n>0)&&x.center.every(Number.isFinite)));
 console.log("print proof model, saved cargo priority, delivery and cleanup passed");
}

{
 let p=initial();assert(!startProof(p,"theater"));chooseRole(p,"runner");assert(!startProof(p,"theater"));
 for(const id of POSTER_ROUTE.slice(0,3))assert(resolveEvent(p,id,0,EVENTS.find(e=>e.id===id).site));
 assert(!resolveEvent(p,"poster-inspect",0,"theater"));assert(!startProof(p,"market"));
 p.stamina=5;assert(!startProof(p,"theater"));p.stamina=50;
 assert(startProof(p,"theater"));assert.equal(p.stamina,44);assert(!startProof(p,"theater"));
 assert.equal(proofTurn(p,"market",0),null);assert.equal(proofTurn(p,"theater",2),null);
 assert.equal(proofTurn(p,"theater",1).hit,false);p=restore(JSON.parse(JSON.stringify(p)));
 assert.deepEqual(p.proof,{round:1,score:0});assert.equal(proofTurn(p,"theater",0).hit,false);
 assert.equal(proofTurn(p,"theater",0).status,"lost");assert(!p.events.includes("poster-inspect"));
 assert(startProof(p,"theater"));assert.equal(proofTurn(p,"theater",0).hit,true);
 p=restore(JSON.parse(JSON.stringify(p)));assert.deepEqual(p.proof,{round:1,score:1});
 assert.equal(proofTurn(p,"theater",1).hit,true);const trust=p.trust;
 assert.equal(proofTurn(p,"theater",1).status,"won");assert.equal(p.trust,trust+3);
 assert(p.events.includes("poster-inspect"));assert.equal(p.proof,null);assert(!startProof(p,"theater"));
 assert.equal(proofTurn(p,"theater",0),null);assert.deepEqual(restore(p),p);
 assert.equal(restore({...p,proof:{round:1,score:1}}).proof,null);
 assert.equal(restore({...initial(),role:"runner",proof:{round:1,score:1}}).proof,null);
 assert.equal(PROOF_ROUNDS.length,3);
 console.log("proofreading location, fatigue, retry, resume, once-only reward and old saves passed");
}

// The chosen character route overrides the main chapter, except actual cargo.
{
 let s=initial();assert.equal(storyObjective(s),null);assert(!trackRoute(s,"book"));
 assert(chooseRole(s,"runner"));assert.deepEqual(storyObjective(s),{kind:"chapter",site:"duhan"});
 assert(!trackRoute(s,"bad"));assert(trackRoute(s,"printer"));
 assert.deepEqual(storyObjective(s),{kind:"side",site:"theater",eventId:"posters"});
 s=restore(JSON.parse(JSON.stringify(s)));assert.equal(s.trackedRoute,"printer");
 assert(resolveEvent(s,"posters",0,"theater"));assert.equal(storyObjective(s).site,"market");
 assert(resolveEvent(s,"poster-proof",0,"market"));assert.deepEqual(storyObjective(s),{kind:"cargo",site:"theater"});
 assert(trackRoute(s,"book"));assert.deepEqual(storyObjective(s),{kind:"cargo",site:"theater"});
 assert(resolveEvent(s,"poster-return",0,"theater"));assert.equal(storyObjective(s).eventId,"book-request");
 assert(trackRoute(s,"printer"));assert.equal(storyObjective(s).eventId,"poster-inspect");
 assert(!resolveEvent(s,"poster-apprentice",0,"market"));
 s.stamina=50;assert(startProof(s,"theater"));proofTurn(s,"theater",0);proofTurn(s,"theater",1);assert.equal(proofTurn(s,"theater",0).status,"won");
 assert.equal(posterSite(s),"market");assert.equal(apprenticeSite(s),"market");assert.equal(storyObjective(s).eventId,"poster-apprentice");
 assert(!resolveEvent(s,"poster-apprentice",0,"theater"));
 s=restore(JSON.parse(JSON.stringify(s)));assert.equal(s.trackedRoute,"printer");
 const trust=s.trust;assert(resolveEvent(s,"poster-apprentice",1,"market"));assert.equal(s.trust,trust+4);
 assert(!resolveEvent(s,"poster-apprentice",1,"market"));assert.equal(posterSite(s),"theater");assert.equal(apprenticeSite(s),null);assert.equal(s.trackedRoute,"printer");
 assert.deepEqual(activeCargo(s),{kind:"posters",site:"theater"});assert.deepEqual(storyObjective(s),{kind:"cargo",site:"theater"});
 assert(!resolveEvent(s,"poster-edition",0,"market"));
 s=restore(JSON.parse(JSON.stringify(s)));assert.deepEqual(activeCargo(s),{kind:"posters",site:"theater"});
 assert(resolveEvent(s,"book-request",0,"theater"));assert(resolveEvent(s,"book-paper",0,"market"));assert(!resolveEvent(s,"poster-edition",0,"theater"));assert(resolveEvent(s,"book-return",0,"hq"));
 assert(resolveEvent(s,"poster-edition",0,"theater"));assert(!resolveEvent(s,"poster-edition",0,"theater"));assert.deepEqual(activeCargo(s),{kind:"posters",site:"market"});assert.equal(s.trackedRoute,"printer");assert.equal(apprenticeSite(s),"market");s=restore(JSON.parse(JSON.stringify(s)));assert.deepEqual(activeCargo(s),{kind:"posters",site:"market"});assert(!resolveEvent(s,"poster-distribute",1,"theater"));const finalTrust=s.trust;assert(resolveEvent(s,"poster-distribute",1,"market"));assert.equal(s.trust,Math.min(100,finalTrust+4));assert(!resolveEvent(s,"poster-distribute",1,"market"));assert.equal(activeCargo(s),null);assert.equal(apprenticeSite(s),null);assert.equal(s.trackedRoute,null);
 assert(!trackRoute(s,"printer"));assert.deepEqual(restore({...s,trackedRoute:"printer"}),s);
 assert(trackRoute(s,"book"));assert(trackRoute(s,null));assert.equal(storyObjective(s).kind,"chapter");
 assert.equal(restore({...s,trackedRoute:"invalid"}).trackedRoute,null);
 assert.equal(restore({...initial(),trackedRoute:"book"}).trackedRoute,null);
 console.log("tracked route, cargo priority, apprentice follow-up, save migration and once-only rewards passed");
}

// Apprentice presence derives from the existing save and cannot appear before proof completion.
{
 const s=initial();assert.equal(apprenticeSite(s),null);chooseRole(s,"runner");assert.equal(apprenticeSite(s),null);
 for(const id of POSTER_ROUTE.slice(0,3))assert(resolveEvent(s,id,0,EVENTS.find(e=>e.id===id).site));
 assert.equal(apprenticeSite(s),null);s.stamina=50;assert(startProof(s,"theater"));proofTurn(s,"theater",0);proofTurn(s,"theater",1);proofTurn(s,"theater",0);
 assert.equal(apprenticeSite(restore(JSON.parse(JSON.stringify(s)))),"market");
 assert(!resolveEvent(s,"poster-apprentice",0,"theater"));assert(resolveEvent(s,"poster-apprentice",0,"market"));
 assert.equal(apprenticeSite(restore(JSON.parse(JSON.stringify(s)))),null);assert(!resolveEvent(s,"poster-apprentice",0,"market"));
 assert.equal(apprenticeSite(restore({...initial(),role:"runner",events:["poster-inspect"]})),null);
 console.log("apprentice presence, old saves, location and one-time completion passed");
}
