import {seal,openEnvelope,commitment,phaseExperiment,challenge} from './crypto.mjs';
import {api} from './sdk.mjs';
const $=id=>document.getElementById(id),show=(id,v)=>$(id).textContent=typeof v==='string'?v:JSON.stringify(v,null,2);
for(const b of document.querySelectorAll('[data-tab]'))b.addEventListener('click',()=>{for(const s of document.querySelectorAll('main section'))s.hidden=s.id!==b.dataset.tab;for(const n of document.querySelectorAll('nav button'))n.dataset.tab===b.dataset.tab?n.setAttribute('aria-current','page'):n.removeAttribute('aria-current');window.scrollTo(0,0);});
function action(id,out,fn){$(id).addEventListener('click',async()=>{const b=$(id);b.disabled=true;show(out,'Working…');try{await fn();}catch(e){show(out,e.message||'Operation failed');}finally{b.disabled=false;}});}
api.health().then(v=>show('health','● API ONLINE / '+v.version)).catch(()=>show('health','API UNAVAILABLE'));
action('seal','vaultout',async()=>{$('envelope').value=JSON.stringify(await seal($('plaintext').value,$('password').value),null,2);show('vaultout','Encrypted locally. Save the envelope separately from the passphrase.');});
action('open','vaultout',async()=>{$('plaintext').value='';$('plaintext').value=await openEnvelope(JSON.parse($('envelope').value),$('password').value);show('vaultout','Authentication successful; plaintext restored locally.');});
$('clear').onclick=()=>{for(const id of ['plaintext','password','envelope'])$(id).value='';show('vaultout','Workspace cleared.');};
action('export','vaultout',async()=>{const e=JSON.parse($('envelope').value);if(e.version!==1||e.alg!=='AES-256-GCM'||typeof e.ciphertext!=='string')throw Error('No valid envelope');const u=URL.createObjectURL(new Blob([JSON.stringify(e,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='medina-envelope.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);show('vaultout','Envelope export requested.');});
action('compose','proofout',async()=>{$('proofjson').value=JSON.stringify(await commitment($('leaves').value.split('\n'),Number($('leafIndex').value)),null,2);show('proofout','Proof composed locally.');});
action('verify','proofout',async()=>{const p=JSON.parse($('proofjson').value);show('proofout',await api.verify({type:'merkle-inclusion',leafDigest:p.leafDigest,root:p.root,index:p.index,size:p.size,path:p.path}));});
action('experiment','geoout',async()=>{const n=Number($('n').value),t=Number($('t').value),trials=Number($('trials').value);const empirical=phaseExperiment(n,trials,t),bound=await api.risk(n,t,32,1);show('bound',bound.upperBound.toExponential(3));show('r2',empirical.meanR2.toFixed(5));show('hits',empirical.hits+'/'+trials);show('geoout',{empirical,bound});});
let signed;
action('sign','identityout',async()=>{signed=undefined;signed=await challenge($('audience').value,$('message').value,$('phases').value.split(',').map(x=>{if(!x.trim())throw Error('Empty phase');return Number(x);}));show('identityout',signed);});
action('verifyChallenge','identityout',async()=>{if(!signed)throw Error('Generate challenge first');show('identityout',{...signed,result:await api.verify(signed.verification),notExpired:signed.body.expires>Math.floor(Date.now()/1000)});});
action('resolve','policyout',async()=>show('policyout',await api.policy($('purpose').value)));
