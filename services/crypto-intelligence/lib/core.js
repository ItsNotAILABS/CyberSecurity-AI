import {createHash,createPublicKey,verify,timingSafeEqual} from 'node:crypto';
const H=(...parts)=>createHash('sha256').update(Buffer.concat(parts)).digest();
export const phi=(1+Math.sqrt(5))/2;
export function risk(n=64,t=1/phi,m=32,q=1){
 if(!Number.isSafeInteger(n)||n<1||n>100000||!Number.isFinite(t)||t<=0||t>1||!Number.isSafeInteger(m)||m<4||m>256||!Number.isSafeInteger(q)||q<1||q>1e9)throw Error('invalid parameters');
 const logUpper=Math.min(0,Math.log(m)-n*t*t*Math.cos(Math.PI/m)**2);
 return {model:'iid uniform independent phase differences; fixed envelope',dimensions:n,threshold:t,directions:m,attempts:q,log10UpperBound:logUpper/Math.LN10,upperBound:Math.exp(logUpper),randomGuessLowerBoundBits:-logUpper/Math.LN2,multiAttemptUpperBound:Math.exp(Math.min(0,Math.log(q)+logUpper)),securityClaim:'not authentication strength or adaptive security'};
}
export function hex(s,bytes){if(typeof s!=='string'||s.length!==bytes*2||!/^[0-9a-f]+$/i.test(s))throw Error('invalid hex');return Buffer.from(s,'hex');}
export const leafHash=data=>H(Buffer.from([0]),data);
export const nodeHash=(a,b)=>H(Buffer.from([1]),a,b);
export function inclusion({leafDigest,root,index,size,path}){
 if(!Number.isSafeInteger(size)||size<1||size>2**32||!Number.isSafeInteger(index)||index<0||index>=size||!Array.isArray(path)||path.length>32)throw Error('invalid proof shape');
 let r=hex(leafDigest,32), expected=hex(root,32), f=index,s=size-1;
 for(const value of path){const p=hex(value,32);if(s===0)return false;
 if(f%2===1||f===s){r=nodeHash(p,r);while(f!==0&&f%2===0){f=Math.floor(f/2);s=Math.floor(s/2);}}
 else r=nodeHash(r,p);
 f=Math.floor(f/2);s=Math.floor(s/2);
 }
 return s===0&&timingSafeEqual(r,expected);
}
export function signature({publicKey,signature,messageHex}){
 if(typeof messageHex!=='string'||messageHex.length>8192||messageHex.length%2||!/^[0-9a-f]*$/i.test(messageHex))throw Error('invalid message');
 const key=createPublicKey({key:Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),hex(publicKey,32)]),format:'der',type:'spki'});
 return verify(null,Buffer.from(messageHex,'hex'),key,hex(signature,64));
}
export function respond(req,res,method,run){
 res.setHeader('Cache-Control','no-store');res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Methods',method+', OPTIONS');res.setHeader('Access-Control-Allow-Headers','Content-Type');
 if(req.method==='OPTIONS')return res.status(204).end();
 if(req.method!==method){res.setHeader('Allow',method+', OPTIONS');return res.status(405).json({error:'method_not_allowed'});}
 try{return res.status(200).json(run());}catch{return res.status(400).json({error:'invalid_input'});}
}
export function publicBody(req){const length=Number(req.headers['content-length']||0);if(length>16384||!String(req.headers['content-type']||'').startsWith('application/json'))throw Error('invalid body');const b=typeof req.body==='string'?JSON.parse(req.body):req.body;if(!b||typeof b!=='object'||Array.isArray(b)||JSON.stringify(b).length>16384)throw Error('invalid body');return b;}
