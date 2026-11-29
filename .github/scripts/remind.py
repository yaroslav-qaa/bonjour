"""Send one push to every subscription in PUSH_SUBSCRIPTION.

The phone's service worker words the notification itself from today's progress,
so the payload only says that it is a daily reminder.
PUSH_SUBSCRIPTION holds one subscription (JSON object) or several (JSON array).
"""
import json
import os
import sys

from pywebpush import WebPushException, webpush

key = os.environ.get("VAPID_PRIVATE_KEY", "").strip()
raw = os.environ.get("PUSH_SUBSCRIPTION", "").strip()
if not key or not raw:
    print("Secrets VAPID_PRIVATE_KEY / PUSH_SUBSCRIPTION are not set yet; nothing to send.")
    sys.exit(0)

subs = json.loads(raw)
if isinstance(subs, dict):
    subs = [subs]

failed = 0
for sub in subs:
    try:
        webpush(
            subscription_info=sub,
            data=json.dumps({"kind": "daily"}),
            vapid_private_key=key,
            vapid_claims={"sub": "https://yaroslav-qaa.github.io"},
            ttl=4 * 3600,
        )
        print("sent")
    except WebPushException as e:
        failed += 1
        status = e.response.status_code if e.response is not None else "?"
        print(f"failed: HTTP {status}. If 404/410, turn reminders off and on in the app and save the new code.")

sys.exit(1 if failed == len(subs) else 0)
