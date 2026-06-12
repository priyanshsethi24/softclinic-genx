#!/bin/bash

./build-modules.sh &&
ng build &&
./build/check-no-dev-leaks.sh
