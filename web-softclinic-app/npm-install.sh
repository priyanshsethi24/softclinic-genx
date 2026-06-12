#!/bin/bash

cd node_modules &&
echo 'cd node_modules' &&

rm -rf pck-* &&
echo 'Removed pck-*' &&
cd .. &&

echo 'Installing latest packages' &&
npm i &&
echo 'Packages installed'

echo ''

read -p "Are you sure to exit? " -n 1 -r