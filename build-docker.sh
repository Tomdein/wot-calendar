#!/usr/bin/env bash
if [ $# -eq 0 ]
  then
    tag='latest'
  else
    tag=$1
fi

# Build base Docker image
./config/build-docker.sh $tag

# Build Docker images for all components
./backend/build-docker.sh $tag
./frontend/build-docker.sh $tag
./discord-bot/build-docker.sh $tag
./scheduler/build-docker.sh $tag
