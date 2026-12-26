#!/bin/bash

set -euo pipefail

if [[ -f ".env" ]]; then
  echo ".env already exists; skipping copy"
else
  cp .env.example .env
fi

bun install