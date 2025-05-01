/**
 * Data-Access Layer Guidelines
 *
 * 1. Single responsibility:
 *    - Repositories deal *only* with raw persistence (CRUD, queries, connection management).
 *    - Do *not* implement business rules, domain logic, or HTTP concerns.
 *
 * 2. Connection management:
 *    - Always call `ensureConnection()` (or equivalent) before any DB operation.
 *
 * 3. Not-found vs. errors:
 *    - Finder methods (e.g. `findByX`) return `T | null`.
 *    - Throwing domain-specific "not found" or "duplicate" errors belongs in the service layer.
 *
 * 4. Error mapping:
 *    - Catch low-level DB errors (e.g. MongoError code 11000) and rethrow a typed
 *      `DuplicateKeyError` or similar, if you choose to enforce uniqueness here.
 *
 * 5. Method naming & signatures:
 *    - Use clear, consistent names: `findBy…`, `create`, `updateById`, `deleteBy…`.
 *    - Return domain model instances (or raw data DTOs), not HTTP responses.
 *    - Document inputs, outputs, and thrown exceptions with JSDoc.
 *
 * 6. Index file:
 *    - Export *all* repository modules here to provide a single entry point:
 *        export * from './user-repository';
 *        // …
 *
 * 7. Adding new repositories:
 *    - Create `src/infrastructure/mongodb/data-access/<entity>-repository.ts`.
 *    - Implement `ensureConnection()`, pure persistence methods, and error mapping.
 *    - Update this `index.ts` so it exports your new repository.
 *
 * 8. Testing:
 *    - Write unit & integration tests covering:
 *       • successful operations
 *       • not-found (`null`) cases
 *       • DB errors (e.g. duplicate key)
 *
 * Layered architecture reminder:
 *   • Data-Access Layer → raw persistence
 *   • Service Layer     → domain/business logic & error semantics
 *   • API/Controller    → HTTP, validation, and status codes
 */

export * from './user-repository';
export * from './community-repository';
export * from './event-repository';
export * from './contact-repository';
export * from './ticket-sale-repository';
// Export other repositories as you create them 
