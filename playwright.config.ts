import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./e2e',fullyParallel:false,workers:1,retries:0,timeout:60000,
 expect:{timeout:10000},reporter:[['list'],['html',{open:'never'}],['json',{outputFile:'test-results/results.json'}]],
 use:{baseURL:'http://127.0.0.1:4201',timezoneId:'Pacific/Auckland',viewport:{width:1440,height:900},trace:'retain-on-failure',screenshot:'only-on-failure'},
 webServer:[
  {command:'powershell -NoProfile -ExecutionPolicy Bypass -File ../scripts/start-api.ps1 -TestDatabase -Port 8081',url:'http://127.0.0.1:8081/v3/api-docs',timeout:120000,reuseExistingServer:false},
  {command:'npm start -- --port 4201 --proxy-config proxy.e2e.json',url:'http://127.0.0.1:4201',timeout:120000,reuseExistingServer:false}
 ]
});
