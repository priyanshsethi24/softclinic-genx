#!/bin/bash
#npm i ngx-doc-viewer@2.0.4 &&
#npm i apexcharts@3.23.1 &&
rm -rf dist && 
rm -rf package-lock.json && 
rm -rf node_modules && 
npm i --force && 
ng build pck-calendarview-app &&
ng build common-module-service-app &&
ng build common-service-app &&
ng build patient-service-app &&
ng build accounting-billing-service-app &&
ng build insurance-service-app && 
ng build ipdservice-app && 
ng build pharmacy-service-app &&
ng build queue-management-app &&
ng build cpoe-service-app &&
ng build hr-service-app &&
ng build inventory-service-app &&
ng build asset-management-app &&
ng build lab-service-app &&
ng build softcath-nic-app &&
ng build user-service-app &&
ng build notification-service-app &&
ng build utility-service-app &&
ng build dashboard-app &&
ng build labintegration-app &&
ng build maintenance-management-service-app &&
ng build complaint-service-app &&
ng build overall-dashboard-app
ng build reportviewer-app
