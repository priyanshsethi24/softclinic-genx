#!/bin/bash
git pull
dotnet publish ./MetabaseApi.csproj --configuration Release --output ../release/MetabaseApi
