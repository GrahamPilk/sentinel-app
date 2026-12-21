# 0003. Delete account uses the shared delete function

Date: 2026-12-12. Status: accepted.

## Context

App Store rules require deleting the account from inside the app. Sentinel_main already has an edge function that deletes a whole Sentinel Account: `lift-delete-account` with `scope: "account"`, deployed from the Talos repo. It removes the user's storage files and the auth user (every product's rows cascade), and refuses with `active_subscription` while a paid plan is active, so nobody keeps paying for a deleted account.

## Decision

The You tab calls `lift-delete-account` with `{ confirm: "DELETE", scope: "account" }` after a destructive confirm, and explains `active_subscription` in plain words.

## Consequences

The function's name says Lift but it serves every product. When Sentinel-Code adds an account-level delete function, switch to it here and in Talos.
