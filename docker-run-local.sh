#!/bin/bash

# Function to display help message
show_help() {
  echo "Usage: ./docker-run-local.sh [OPTIONS]"
  echo ""
  echo "Options:"
  echo "  -b, --build    Force rebuild of the Docker images"
  echo "  -d, --detach   Run containers in detached mode"
  echo "  -h, --help     Show this help message"
  echo "  -s, --stop     Stop and remove containers"
  echo ""
  echo "Examples:"
  echo "  ./docker-run-local.sh              # Start containers in foreground"
  echo "  ./docker-run-local.sh -d           # Start containers in background"
  echo "  ./docker-run-local.sh -b           # Rebuild and start containers"
  echo "  ./docker-run-local.sh -s           # Stop and remove containers"
}

# Default values
BUILD=false
DETACH=false
STOP=false

# Parse command line arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    -b|--build)
      BUILD=true
      shift
      ;;
    -d|--detach)
      DETACH=true
      shift
      ;;
    -h|--help)
      show_help
      exit 0
      ;;
    -s|--stop)
      STOP=true
      shift
      ;;
    *)
      echo "Unknown option: $1"
      show_help
      exit 1
      ;;
  esac
done

# Stop and remove containers if requested
if [ "$STOP" = true ]; then
  echo "Stopping and removing containers..."
  docker-compose down
  exit 0
fi

# Build images if requested
if [ "$BUILD" = true ]; then
  echo "Building Docker images..."
  docker-compose build
fi

# Run containers
echo "Starting containers..."
if [ "$DETACH" = true ]; then
  docker-compose up -d
  echo "Containers started in detached mode."
  echo "To view logs, run: docker-compose logs -f"
  echo "To stop containers, run: ./docker-run-local.sh -s"
else
  docker-compose up
fi 