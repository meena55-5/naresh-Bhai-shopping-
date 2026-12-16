# Security Specification & Payload-First TDD

## 1. Data Invariants
1. **Products (`/products/{productId}`)**: Publicly readable catalog items. Creating or updating requires a verified authenticated user whose UID matches `sellerUid` (or an Admin). `sku` matches `^[A-Za-z0-9\-]+$`, prices and stock are non-negative numbers, `moq >= 1`, and `createdAt`/`updatedAt` match `request.time`.
2. **Orders (`/orders/{orderId}`)**: Strictly private PII. Only the owner (`userId == request.auth.uid`) or Admin can `get` or `list`. Creation enforces `userId == request.auth.uid`, `orderStatus == 'Order Placed'`, and server timestamps. Terminal states (`Delivered`, `Cancelled`) are locked except for Admin corrections or owner return requests on `Delivered` orders.
3. **Business Applications (`/businessApplications/{appId}`)**: Strictly private KYC PII (GSTIN, PAN, bank account, mobile, email). Only owner (`ownerUid == request.auth.uid`) or Admin can read. Creation forces `status == 'Pending Review'` so applicants cannot self-approve. Only Admin can transition `status` to `Approved` or `Rejected`.
4. **Support Tickets (`/supportTickets/{ticketId}`)**: Private user complaints/enquiries. Only owner (`userId == request.auth.uid`) or Admin can read. Creation forces `status == 'Open'`. Only Admin can update status.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/orders/{orderId}`.
2. Cross-user `get` of `/orders/{orderId}` where `resource.data.userId != request.auth.uid`.
3. Cross-user `list` query on `/orders` without `where('userId', '==', uid)` by non-admin.
4. Self-approval of `/businessApplications/{appId}` on create with `status: 'Approved'`.
5. Non-admin update of `/businessApplications/{appId}` changing `status` to `'Approved'`.
6. Shadow field injection on `/products/{productId}` (e.g., adding `isFeaturedAdminOverride: true`).
7. Spoofed `sellerUid` on `/products/{productId}` create (`sellerUid != request.auth.uid`).
8. Backdated `createdAt` timestamp not equal to `request.time`.
9. Unverified email (`email_verified: false`) attempting admin read/write.
10. Oversized `10KB` string in `documentId` path variable (`isValidId` check).
11. Modifying immutable `ownerUid` or `createdAt` during an `update`.
12. Modifying a `Cancelled` order back to `Order Placed` as a regular user.
