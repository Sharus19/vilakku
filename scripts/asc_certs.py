"""Revokes the Apple Development certificate that this build machine created.

Each GitHub build machine is new, so automatic signing makes a certificate on every upload, and Apple
caps how many an account may have. This only touches certificates in this machine's own keychain.
Same approach as kan-reader. Needs ASC_KEY_ID, ASC_ISSUER_ID and the key file at ASC_KEY_PATH.
"""
import json, os, subprocess, time, urllib.request
import jwt  # pyjwt

API = "https://api.appstoreconnect.apple.com/v1"


def call(method, path):
    now = int(time.time())
    tok = jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": now, "exp": now + 600, "aud": "appstoreconnect-v1"},
                     open(os.environ["ASC_KEY_PATH"]).read(), algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})
    with urllib.request.urlopen(urllib.request.Request(API + path, method=method, headers={"Authorization": "Bearer " + tok})) as r:
        body = r.read()
        return json.loads(body) if body else {}


def norm(serial):
    return serial.upper().lstrip("0")


def own_serials():
    pems = subprocess.run(["security", "find-certificate", "-a", "-c", "Apple Development", "-p"], capture_output=True, text=True).stdout
    out = set()
    for block in pems.split("-----END CERTIFICATE-----"):
        if "BEGIN CERTIFICATE" in block:
            s = subprocess.run(["openssl", "x509", "-noout", "-serial"], input=block.strip() + "\n-----END CERTIFICATE-----\n", capture_output=True, text=True).stdout
            if "=" in s:
                out.add(norm(s.strip().split("=", 1)[1]))
    return out


mine, n = own_serials(), 0
for kind in ["DEVELOPMENT", "IOS_DEVELOPMENT"]:
    for c in call("GET", f"/certificates?filter[certificateType]={kind}&limit=200").get("data", []):
        if norm(c["attributes"].get("serialNumber", "")) in mine:
            call("DELETE", f"/certificates/{c['id']}")
            n += 1
print(f"{n} certificate(s) revoked")
