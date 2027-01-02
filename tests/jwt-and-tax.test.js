const R="../",J=require(R+"jwt-debugger/jwt.js"),X=require(R+"ctc-calculator/tax.js"),A=require("assert"),C=require("crypto");
(async()=>{const now=1.8e9,pl={sub:"asha",roles:["ROLE_ADMIN"],iat:now,exp:now+3600,n:"राम"};for(const a of["HS256","HS384","HS512"]){const s="x".repeat(64),t=await J.sign(pl,s,a);const[h,p,g]=t.split(".");A.equal(C.createHmac("sha"+a.slice(2),s).update(h+"."+p).digest("base64url"),g);const d=J.decode("Bearer "+t);A.deepEqual(d.payload,pl);A(await J.verify(d,s));A(!(await J.verify(d,s+"1")));A.deepEqual(J.check(d,now).findings.map(f=>f.severity),["high"]);}
// RFC 7515 A.1 vector with base64url key
const rt="eyJ0eXAiOiJKV1QiLA0KICJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJqb2UiLA0KICJleHAiOjEzMDA4MTkzODAsDQogImh0dHA6Ly9leGFtcGxlLmNvbS9pc19yb290Ijp0cnVlfQ.dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
A(await J.verify(J.decode(rt),"AyM1SysPpbyDfgZld3umj1qzKObwVMkoqQ-EstJQLr_T-1qS0gZH75aKtMN3Yj0iPS4hcgUuTwjAzZr1Z9CAow",true));
A.deepEqual(J.authorities({scope:"read write"}),["SCOPE_read","SCOPE_write"]);
for(const b of["a.b","a.b.c","1.2.3.4.5"])A.throws(()=>J.decode(b));
A.equal(J.check({header:{alg:"none"},payload:{password:"x",exp:1.8e12,roles:["ADMIN"]}},now).findings.length,4);
// tax hand checks
const eq=(a,b)=>A(Math.abs(a-b)<.5,a+" vs "+b);eq(X.newTax(12e5),0);eq(X.newTax(1210000),10400);eq(X.newTax(15e5),105000*1.04);eq(X.newTax(24e5),300000*1.04);eq(X.newTax(30e5),480000*1.04);eq(X.oldTax(5e5),0);eq(X.oldTax(10e5),112500*1.04);eq(X.oldTax(15e5),262500*1.04);
const r=X.calc({ctc:15e5,variable:0,basicPct:50,pf:"full",pfInCtc:true,gratuityInCtc:true,pt:2500,hraPct:40,rent:240000,metro:true,other80c:0,d80d:25000});
// by hand: basic 750000 pf 90000 grat 36057.69 gross 1373942.31 ; new taxable 1298942.31 tax=60000+14841.35=74841.35*1.04=77835
eq(r.gross,1373942.31);eq(r.newR.tax,77835);eq(r.newR.monthly,(1373942.31-90000-2500-77835)/12);
// old: hraFree=min(300000,165000,375000)=165000 ; taxable=1373942.31-50000-2500-165000-90000-25000=1041442.31 -> 112500+12432.69=124932.69*1.04
eq(r.oldR.tax,129930);
const v=X.calc({ctc:20e5,variable:2e5,basicPct:50,pf:"cap",pfInCtc:true,gratuityInCtc:false,pt:0,hraPct:40,rent:0,metro:false,other80c:0,d80d:0});eq(v.gross,1778400);eq(v.newR.variableAfterTax,2e5-(X.newTax(1903400)-X.newTax(1703400)));console.log("jwt and tax ok")})();
