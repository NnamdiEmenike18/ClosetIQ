# ClosetIQ Security Specification

## Data Invariants
1. A clothing item must belong to a user and have a valid image URL.
2. An outfit must reference item IDs that exist (checked by existence in same user's closet).
3. Access to wardrobe and outfits is strictly restricted to the owner.
4. User profiles can only be created/modified by the authenticated user matching the UID.

## The "Dirty Dozen" Payloads (Examples to Block)
1. Creating a clothing item for another user's `userId`.
2. Updating an item's `imageUrl` to a malicious site without owner permission.
3. Injecting a 10MB string into the `brand` field.
4. Setting `isAdmin: true` on a user document (if we used an admin field).
5. Listing all users' outfits without a specific UID filter.
6. Deleting another user's wardrobe item by guessing the ID.
7. Creating an item with a future `createdAt` timestamp.
8. Updating an item and changing its `category` to an invalid value (e.g. "car").
9. Spoofing identity by providing a different `ownerId` in the body.
10. Rapidly writing thousands of items (rate limiting handled by Firebase but rules should be strict).
11. Reading private user data using an unverified email.
12. Accessing data without being logged in.

## Test Runner Plan
I will create `firestore.rules.test.ts` to verify these constraints.
