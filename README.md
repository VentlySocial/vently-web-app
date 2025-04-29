This is a [Next.js](https://nextjs.org) project.

# Vently Web  (Admin Dashboard)

This project loosely follows Clean Architecture principles to create a maintainable, testable, and scalable web application.

## Clean Architecture Overview

Clean Architecture is a software design philosophy that separates the concerns of an application into distinct layers, with dependencies pointing inward. This approach allows for better testability, maintainability, and flexibility. We are following many of the principals without the complexity of dependency injection.

## Project Structure

The project is organized into the following structure:

### 1. Core Layer (`src/core/`)

The innermost layer containing business logic and rules. This layer has no dependencies on external frameworks or libraries.

#### Entities (`src/core/entities/`)
- Contains business entities and interfaces
- Defines the core business objects and their relationships
- Example: `user.ts` - Defines the User entity

#### Use Cases (`src/core/usecases/`)
- Implements application-specific business rules
- Orchestrates the flow of data to and from entities
- Example: `auth/IsAuthenticatedUseCase.ts` - Checks if a user is authenticated

#### Repositories (`src/core/repositories/`)
- Defines interfaces for data access
- Allows the core to remain independent of external data sources
- Example: `AuthRepository.ts` - Defines methods for authentication operations

### 2. Components (`src/components/`)

The components directory stores components that are used on more than just a single page. Components which are used only on a single page should be located without that page's directory.

#### WIP  (`src/components/wip/`)
- Work in progress (temporary, we will remove this eventually)

#### UI  (`src/components/ui/`)
- Components which are ready to be used

They are further organized based upon their complexity.

#### Atoms  (`src/components/ui/atoms`)
- Basic building blocks (buttons, inputs)
#### Molecules  (`src/components/ui/molecules`)
- Combinations of atoms (form fields, cards)
#### Organisms  (`src/components/ui/organisms`)
- Complex UI sections (forms, navigation)

### 3. Libraries (`src/lib/`)

The lib folder contains code for utlizing third party libraries, such as database frameworks.

### 4. App (`src/app/`)

#### App (`src/app/`)
- Next.js App Router structure
- Contains page components and routing
- Includes layout components and providers

## Development Guidelines

1. Keep the core layer free of external dependencies
2. Keep UI components focused on presentation, not business logic
3. Use contexts for global state management
4. One component / export per file
5. Files should be named as themeProvider.tsx, not themeprovider.tsx and not theme-provider.tsx
7. Use meaningful variable and function names that clearly express their purpose
8. Keep components small and focused on a single responsibility
9. Fix all lint issues
10. Use client components only when absolutely required
11. Segment each file by logic adding in comments to describe and segment the logic flow
12. Keep data fetching at the parent component level keeping one source of truth, passing down the data to child components

## Docker Development Environment

This project includes Docker configurations for local development with MongoDB.

### Local Development with Docker and MongoDB

To start the development environment with MongoDB:

```bash
# Start containers in foreground
./docker-run-local.sh

# Start containers in background
./docker-run-local.sh -d

# Rebuild and start containers
./docker-run-local.sh -b

# Stop containers
./docker-run-local.sh -s
```

This setup includes:

1. **Next.js Application**: Running on http://localhost:3000
2. **MongoDB**: Running on mongodb://localhost:27017
   - Username: admin
   - Password: password
   - Database: vently
3. **MongoDB Express**: Web-based MongoDB admin interface at http://localhost:8081

### Environment Variables

The Docker Compose setup uses the following environment variables:

- `MONGODB_URI`: Connection string for MongoDB (default: mongodb://mongodb:27017/vently)
- `NEXTAUTH_URL`: URL for NextAuth.js (default: http://localhost:3000)
- `NEXTAUTH_SECRET`: Secret key for NextAuth.js (default: your-secret-key-here)

You can modify these in the `docker-compose.yml` file or create a `.env` file in the project root.


