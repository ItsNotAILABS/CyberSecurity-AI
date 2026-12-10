"""Public verification SDK. Never send secrets."""
import json
from urllib.request import Request, urlopen
from urllib.parse import urlencode
class MedinaCrypto:
    def __init__(self, base="https://medina-crypto-intelligence.vercel.app"):
        self.base=base.rstrip("/")
    def _call(self,path,body=None):
        data=None if body is None else json.dumps(body).encode()
        with urlopen(Request(self.base+path,data=data,headers={"Content-Type":"application/json"}),timeout=15) as r:
            return json.load(r)
    def health(self): return self._call("/api/health")
    def risk(self,n=64,t=(5**0.5-1)/2,m=32,q=1):
        return self._call("/api/risk?"+urlencode(dict(n=n,t=t,m=m,q=q)))
    def verify(self,proof): return self._call("/api/verify",proof)
    def policy(self,purpose): return self._call("/api/policy?"+urlencode(dict(purpose=purpose)))
