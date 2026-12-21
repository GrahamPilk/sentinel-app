# Security policy

## Report a vulnerability

Please report security problems privately, not in a public issue:

1. Open this repository's **Security** tab.
2. Click **Report a vulnerability** and describe what you found, how to reproduce it and what it
   could affect.

We aim to answer within 3 working days and to fix confirmed problems before saying anything in
public. We'll credit you in the fix if you'd like.

## Scope

This repository and the Sentinel products built from it: Sentinel Code and Nyx, the Sentinel
App, Talos Lift, Peppers, sentinelcode.dev and the Sentinel account service they share.

Please don't access other people's data, run denial-of-service tests, or send spam or social
engineering to users while you test.

## Secrets

Never commit a key, token or password, even to a branch. A gitleaks check and GitHub's push
protection look for them. If one slips through, rotating it is the fix: deleting the commit does
not un-leak it.
