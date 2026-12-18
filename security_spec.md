# Security Specification & Payload-First TDD (Enterprise Multi-Vendor Marketplace)

## 1. Data Invariants Across All 13 Collections + Private Subcollections
1. **Users (`/users/{userId}`)**: Strictly private to `request.auth.uid == userId || isAdmin()`. Verified via `+91` Firebase Phone Auth or Google Email. Role locked to `'customer'`; deletion blocked (`allow delete: if false`).
2. **Customers (`/customers/{customerId}`)**: Stores unique `customerCode`, name, mobile, account mode, status (`Active | Suspended`), total orders, and spend. Readable ONLY by `request.auth.uid == customerId || isAdmin()`. Users can create/update their own profile metadata while `status` transitions (`Active | Suspended`) are strictly `isAdmin()`-only. Deletion blocked (`allow delete: if false`).
3. **Sellers (`/sellers/{sellerUid}`) & Private Bank Subcollection (`/sellers/{sellerUid}/private/bankDetails`)**:
   - Document ID strictly equals verified Firebase Auth UID.
   - Creation enforces `uid == request.auth.uid`, `status == 'Pending Approval'`, and `commissionPct == 5`.
   - Full bank details (`accountHolder`, `bankAccount`, `ifsc`, `upiId`) are isolated in `/sellers/{sellerUid}/private/bankDetails` and readable/writable ONLY by `request.auth.uid == sellerUid || isAdmin()`.
   - Only `isAdmin()` can approve, reject, suspend, reactivate sellers, or alter `commissionPct`.
4. **Products (`/products/{productId}`)**:
   - **Public Read Isolation**: Only `approvalStatus == 'Approved'` is publicly readable. `Pending`, `Rejected`, and `Suspended` items are readable ONLY by `isAdmin()` or the owning `sellerUid`.
   - **Seller Creation & Edits**: Requires `isApprovedSeller()`, forces `approvalStatus == 'Pending'` (sellers can never self-approve), and tracks bounded `approvalHistory` (`<= 25` strings).
   - **Admin Control**: Only `isAdmin()` can directly publish (`Approved`), moderate (`Approved | Rejected | Suspended | Pending`), or delete products.
5. **Categories (`/categories/{categoryId}`)**: Publicly readable catalog categories; created/updated/deleted strictly by `isAdmin()`.
6. **Orders (`/orders/{orderId}`)**: Strictly isolated to buyer (`userId == request.auth.uid`), involved seller (`sellerUid == request.auth.uid || request.auth.uid in sellerIds`), or `isAdmin()`. Sellers can only update fulfillment fields (`orderStatus`, `courierName`, `trackingNumber`, `updatedAt`). Deletion permanently blocked (`allow delete: if false`).
7. **Payments (`/payments/{paymentId}`)**: Stores transaction records (`Paid | Pending COD | Refunded`), linked `orderId`, and `userId` (no card/CVV/PIN credentials). Readable by buyer, seller, or `isAdmin()`. Status updates/refunds restricted to `isAdmin()`. Deletion blocked.
8. **Commissions (`/commissions/{commissionId}`)**: Tracks platform fee and seller net share per order. Readable only by owning `sellerUid` or `isAdmin()`. Updates/settlements strictly `isAdmin()`-only. Deletion blocked.
9. **Seller Payouts (`/seller_payouts/{payoutId}`)**: Readable only by owning `sellerUid` or `isAdmin()`; writable only by `isAdmin()`. Deletion blocked.
10. **Addresses (`/addresses/{addressId}`)**: Strict PII isolation — readable and writable ONLY by owning `userId == request.auth.uid || isAdmin()`.
11. **Notifications (`/notifications/{notifId}`)**: Strict user isolation — readable ONLY by `userId == request.auth.uid || isAdmin()`. Deletion blocked.
12. **Admin Settings (`/admin_settings/{settingId}`)**: Non-secret platform configuration (commission %, GST %, COD threshold, notices). Public `get` for checkout/fee calculations; `list` and `write` strictly `isAdmin()`. Deletion blocked.
13. **Audit Logs (`/audit_logs/{logId}`)**: Immutable administrative activity trail. Readable and creatable strictly by `isAdmin()` with `createdAt == request.time`. `allow update, delete: if false;` ensures tamper-proof compliance.
14. **Courier Partners (`/courier_partners/{partnerId}`)**: Integrated courier partners (Shiprocket, Shadowfax, Delhivery, BlueDart, DTDC, Manual). Readable by signed-in users; writable strictly by `isAdmin()`.
15. **Shipping Rates (`/shipping_rates/{rateId}`)**: Zone rate cards and weight slabs. Readable by signed-in users; writable strictly by `isAdmin()`.
16. **Courier Requests (`/courier_requests/{requestId}`)**: Seller-submitted booking requests. Creation locked to verified seller with `status == 'Pending Approval'`. Readable by seller and Admin. Updates and approvals strictly restricted to `isAdmin()`.
17. **Shipments (`/shipments/{shipmentId}`)**: Confirmed consignments with AWB. Readable by seller, buyer, or Admin. Writable strictly by `isAdmin()`. Deletion blocked (`allow delete: if false`).
18. **Shipment Tracking (`/shipment_tracking/{trackingId}`)**: Checkpoint tracking logs. Creatable only by `isAdmin()`; immutable (`allow update, delete: if false`).
19. **Pickup Requests (`/pickup_requests/{pickupId}`)**: Pickup manifests. Readable by seller and Admin; writable by `isAdmin()`. Deletion blocked.
20. **Courier Payments (`/courier_payments/{paymentId}`)**: Freight charges and COD remittance. Strictly `isAdmin()`-only for read and write. Deletion blocked.
21. **Returns (`/returns/{returnId}`)**: RTO and customer returns. Readable by seller and Admin; updates strictly `isAdmin()`-only. Deletion blocked.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated or customer `get`/`list` of `/products/{id}` where `approvalStatus` is `'Pending'`, `'Rejected'`, or `'Suspended'`.
2. Seller creating `/products/{id}` with `approvalStatus: 'Approved'` directly.
3. Suspended or Pending seller creating `/products/{id}` even with `approvalStatus: 'Pending'`.
4. Non-admin reading another user's `/customers/{uid}`, `/users/{uid}`, `/addresses/{id}`, or `/notifications/{id}`.
5. Non-admin reading or writing `/sellers/{otherUid}/private/bankDetails`.
6. Seller updating `/sellers/{uid}` to set `status: 'Approved'` or lower `commissionPct`.
7. Customer or seller creating/editing `/admin_settings/global` or `/categories/{id}`.
8. Non-admin attempting to update or delete `/audit_logs/{id}` or delete `/orders/{id}`, `/payments/{id}`, `/commissions/{id}`, `/seller_payouts/{id}`, or `/customers/{id}`.
9. Non-admin issuing refunds on `/payments/{id}` or settling `/commissions/{id}` or `/seller_payouts/{id}`.
10. Seller listing `/orders` or `/commissions` belonging to a competing seller.
11. Unverified email (`email_verified: false`) spoofing Admin email.
12. Non-admin approving a `/courier_requests/{id}`, creating a `/shipments/{id}` consignment, or modifying `/courier_payments/{id}`.
