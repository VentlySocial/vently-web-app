This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Vently Web App

Next.js web application for Vently with Material UI and Tailwind CSS integration.

### Features

- Next.js 15 with App Router
- Material UI integration with Tailwind CSS
- Docker configurations for different environments
- AWS deployment support (ECR, Fargate)

### Getting Started

First, set up your environment:

```bash
# Copy the example env file
cp .env.example .env
# Edit the .env file with your values
nano .env
```

#### Development Options

1. **Local Development (without Docker)**

```bash
npm install
npm run dev
```

2. **Docker Development Environment**

```bash
# Start development environment with hot reloading
./docker-run.sh dev

# If you need to rebuild the container
./docker-run.sh --build dev
```

#### Production Testing

```bash
# Test the production build locally
./docker-run.sh local

# Simulate the exact production environment
./docker-run.sh prod
```

### Docker Environments

This project includes multiple Docker configurations for different environments:

- **Development** (`Dockerfile.dev`): Includes hot reloading and development tools
- **Local** (`Dockerfile.local`): Production build with development tools for testing
- **Production** (`Dockerfile`): Optimized for security and performance in production

You can run these environments using the provided `docker-run.sh` script:

```bash
./docker-run.sh [OPTIONS] ENVIRONMENT

# OPTIONS:
#   -b, --build    Force rebuild of the Docker image
#   -e, --env      Specify an env file to use (default: .env)
#   -h, --help     Show this help message

# ENVIRONMENT: dev, local, or prod
```

### AWS Deployment

To deploy to AWS ECS/Fargate:

1. Set up your AWS credentials and configuration
2. Update the AWS configuration in `aws-deploy-config.json` if needed
3. Run the deployment script:

```bash
./deploy-to-aws.sh
```

For CodeArtifact setup:

```bash
# Authenticate with AWS CodeArtifact
./aws-codeartifact-login.sh
```

### Environment Variables

Key environment variables:

- `AWS_ACCESS_KEY_ID` - AWS access key for deployments and CodeArtifact
- `AWS_SECRET_ACCESS_KEY` - AWS secret key
- `AWS_DEFAULT_REGION` - AWS region (default: us-west-2)
- `NEXT_PUBLIC_API_URL` - URL for the backend API

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
