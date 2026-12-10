// Local SDK only. Node >=24.7 with ML-KEM provider. No server endpoints accept private keys.
import * as c from 'node:crypto';
export function generateRecipient(){return c.generateKeyPairSync('ml-kem-768');}
function check(k,type){if(k?.type!==type||k.asymmetricKeyType!=='ml-kem-768')throw Error('ML-KEM-768 key required');}
export function encapsulateRecipient(publicKey){check(publicKey,'public');return c.encapsulate(publicKey);}
export function decapsulateRecipient(privateKey,ciphertext){check(privateKey,'private');if(!Buffer.isBuffer(ciphertext)||ciphertext.length!==1088)throw Error('Invalid ML-KEM-768 ciphertext');return c.decapsulate(privateKey,ciphertext);}
export function selfTest(){const {publicKey,privateKey}=generateRecipient(),a=encapsulateRecipient(publicKey);let b;try{b=decapsulateRecipient(privateKey,a.ciphertext);return {algorithm:'ML-KEM-768',ciphertextBytes:a.ciphertext.length,sharedSecretBytes:a.sharedKey.length,match:c.timingSafeEqual(a.sharedKey,b)};}finally{a.sharedKey.fill(0);b?.fill(0);}}
