#!/bin/bash

# Function to check if Docker is running
check_docker() {
    if ! docker info > /dev/null 2>&1; then
        echo "Docker is not running. Please start Docker and try again."
        exit 1
    fi
}

# Function to check if required environment files exist
check_env_files() {
    if [ ! -f .env.development ]; then
        echo "Creating .env.development file..."
        cp .env.example .env.development
    fi
}

# Function to start the development environment
start_dev() {
    echo "Starting development environment..."
    docker-compose -f docker-compose.dev.yml up --build
}

# Function to stop the development environment
stop_dev() {
    echo "Stopping development environment..."
    docker-compose -f docker-compose.dev.yml down
}

# Main script
case "$1" in
    "start")
        check_docker
        check_env_files
        start_dev
        ;;
    "stop")
        stop_dev
        ;;
    "restart")
        stop_dev
        check_docker
        check_env_files
        start_dev
        ;;
    *)
        echo "Usage: $0 {start|stop|restart}"
        exit 1
        ;;
esac